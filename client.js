window.__ModuleLoader__.load({
  id: 'dsh-explorer',
  factory(require) {
    const React = require('react')
    const { useEffect, useState } = React
    const h = React.createElement

    const NS = 'dshExplorer'
    const FILES_KIND = 'files'
    const NOTE_ID = 'dsh-explorer-note'

    const zh = {
      'action.label': '资源管理器',
      'action.open': '打开资源管理器',
      'hint.noSession': '请先打开一个会话',
      'error.open': '无法打开资源管理器：{message}',
      'download.label': '下载',
      'download.empty': '下载原文件',
      'download.tooltip': '下载原文件（约 32 MiB 以内）',
      'download.busy': '准备中…',
      'download.started': '已开始下载：{name}',
      'download.failed': '下载失败：{message}',
      'download.tooLarge': '文件超过内置单文件上限，暂时无法这样下载',
    }

    const en = {
      'action.label': 'File explorer',
      'action.open': 'Open file explorer',
      'hint.noSession': 'Open a session first',
      'error.open': 'Could not open the file explorer: {message}',
      'download.label': 'Download',
      'download.empty': 'Download original file',
      'download.tooltip': 'Download the original file (up to about 32 MiB)',
      'download.busy': 'Preparing…',
      'download.started': 'Download started: {name}',
      'download.failed': 'Download failed: {message}',
      'download.tooLarge': 'The file exceeds the built-in single-file limit, so it cannot be downloaded this way',
    }

    const CSS = `
      [data-dsh-explorer-stack] {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 2px;
      }

      [data-dsh-explorer-stack][data-rail] {
        width: 36px;
        align-items: center;
      }

      [data-dsh-explorer-action] {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        height: 42px;
        margin: 0;
        padding: 0 10px 0 8px;
        border: 0;
        border-radius: 12px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 14px;
        line-height: 20px;
        text-align: left;
        cursor: pointer;
        overflow: hidden;
      }

      [data-dsh-explorer-action]:focus-visible {
        outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
        outline-offset: -2px;
      }

      [data-dsh-explorer-action]:active:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
      }

      [data-dsh-explorer-action]:disabled {
        opacity: 0.45;
        cursor: default;
      }

      [data-dsh-explorer-action][data-rail] {
        justify-content: center;
        width: 36px;
        height: 36px;
        padding: 0;
        border-radius: 50%;
      }

      [data-dsh-explorer-icon] {
        display: inline-flex;
        flex: none;
      }

      [data-dsh-explorer-label] {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      [data-dsh-explorer-note] {
        margin: 0;
        padding: 0 8px 0 32px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 16px;
      }

      @media (hover: hover) {
        [data-dsh-explorer-action]:hover:not(:disabled) {
          background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
        }
      }
    `

    const DOWNLOAD_CSS = `
      [data-dsh-download] {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        gap: 4px;
        margin: 0;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: 6px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color 120ms ease, border-color 120ms ease;
      }

      [data-dsh-download]:focus-visible {
        outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
        outline-offset: 2px;
      }

      [data-dsh-download]:disabled {
        opacity: 0.55;
        cursor: default;
      }

      [data-dsh-download][data-variant="header"] {
        height: 24px;
        padding: 0 7px;
        font-size: 11px;
        line-height: 16px;
      }

      [data-dsh-download][data-variant="empty"] {
        gap: 6px;
        height: 36px;
        padding: 6px 16px;
        border-color: var(--dsw-alias-border-l2);
        border-radius: 8px;
        background: var(--dsw-alias-bg-layer-2);
        font-size: 14px;
        line-height: 20px;
      }

      @media (hover: hover) {
        [data-dsh-download]:hover:not(:disabled) {
          background: var(--dsw-alias-bg-layer-2);
          border-color: var(--dsw-alias-border-l2);
        }
      }
    `

    /** The Session the app is showing, using the same marker the sidebar's other footer actions use. */
    function currentSessionId(state) {
      for (const session of Object.values(state.byId)) {
        if ((session.retainedBy?.mainView ?? 0) > 0) return session.id
      }
      return undefined
    }

    function messageOf(error) {
      if (error instanceof Error && error.message !== '') return error.message
      if (typeof error === 'string' && error !== '') return error
      if (error !== null && typeof error === 'object'
        && typeof error.message === 'string' && error.message !== '') return error.message
      return String(error)
    }

    function fileNameOf(filePath) {
      const trimmed = filePath.replace(/[\\/]+$/, '')
      const index = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'))
      return (index >= 0 ? trimmed.slice(index + 1) : trimmed) || 'download'
    }

    function FolderIcon({ size }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 20 20',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
          'data-dsh-explorer-icon': '',
        },
        h('path', {
          d: 'M2.75 6.1c0-.75.6-1.35 1.35-1.35h3.05c.36 0 .7.14.96.4l1.18 1.18h6.01c.75 0 1.35.6 1.35 1.35v6.77c0 .75-.6 1.35-1.35 1.35H4.1c-.75 0-1.35-.6-1.35-1.35V6.1Z',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M2.9 8.05h14.2',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
        }),
      )
    }

    function DownloadIcon({ size }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: 'M8 2.25V10.25M8 10.25L4.75 7M8 10.25L11.25 7M2.75 12.75H13.25',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    function DownloadAction({ variant, absolutePath, sessionId, t, save, readBytes, notify }) {
      const [busy, setBusy] = useState(false)
      if (typeof absolutePath !== 'string' || absolutePath === '') return null
      const name = fileNameOf(absolutePath)
      const label = busy
        ? t('download.busy')
        : variant === 'empty' ? t('download.empty') : t('download.label')

      const onDownload = async () => {
        if (busy) return
        setBusy(true)
        try {
          if (typeof sessionId !== 'string' || sessionId === '') {
            throw new Error(t('hint.noSession'))
          }
          const result = await save({
            url: absolutePath,
            name,
            read: async (signal) => {
              const answer = await readBytes(sessionId, absolutePath, {}, signal)
              if (answer === null || typeof answer !== 'object' || answer.ok !== true) {
                const failure = answer === null || typeof answer !== 'object' ? undefined : answer.error
                const code = failure !== null && typeof failure === 'object' ? failure.code : undefined
                if (code === 'workspace-file/too-large' || code === 'FS_TOO_LARGE') {
                  throw new Error(t('download.tooLarge'))
                }
                throw new Error(messageOf(failure))
              }
              const data = answer.value === undefined ? undefined : answer.value.data
              if (data === undefined) throw new Error(t('download.failed', { message: 'empty file' }))
              return new Blob([new Uint8Array(data)])
            },
          }, 'download')
          if (result === undefined || result.status !== 'cancelled') {
            if (typeof notify === 'function') notify(t('download.started', { name }), true)
          }
        } catch (error) {
          console.error('dsh-explorer: download failed', error)
          if (typeof notify === 'function') notify(t('download.failed', { message: messageOf(error) }), false)
        } finally {
          setBusy(false)
        }
      }

      return h(
        'button',
        {
          type: 'button',
          'data-dsh-download': '',
          'data-variant': variant,
          disabled: busy,
          'aria-busy': busy || undefined,
          title: variant === 'empty' ? `${t('download.empty')}: ${name}` : `${t('download.tooltip')} (${name})`,
          onClick: onDownload,
        },
        h(DownloadIcon, { size: variant === 'empty' ? 15 : 13 }),
        h('span', { 'data-dsh-download-label': '' }, label),
      )
    }

    function ExplorerAction({ wide, useSessions, t, onOpen }) {
      const sessionId = useSessions(currentSessionId)
      const [failure, setFailure] = useState(undefined)
      const disabled = sessionId === undefined
      const note = disabled
        ? t('hint.noSession')
        : failure === undefined
          ? undefined
          : t('error.open', { message: failure })
      const label = t('action.label')

      useEffect(() => {
        setFailure(undefined)
      }, [sessionId])

      const onClick = () => {
        if (disabled) return
        try {
          setFailure(undefined)
          onOpen()
        } catch (error) {
          setFailure(messageOf(error))
        }
      }

      return h(
        React.Fragment,
        null,
        h('style', { key: 'dsh-explorer-style' }, CSS),
        h(
          'div',
          {
            key: 'dsh-explorer-stack',
            'data-dsh-explorer-stack': '',
            'data-rail': wide ? undefined : '',
          },
          h(
            'button',
            {
              type: 'button',
              'data-dsh-explorer-action': '',
              'data-rail': wide ? undefined : '',
              disabled,
              title: note ?? t('action.open'),
              'aria-label': wide ? undefined : label,
              'aria-describedby': wide && note !== undefined ? NOTE_ID : undefined,
              onClick,
            },
            h(FolderIcon, { size: wide ? 16 : 18 }),
            wide ? h('span', { 'data-dsh-explorer-label': '' }, label) : null,
          ),
          wide && note !== undefined
            ? h(
                'p',
                {
                  id: NOTE_ID,
                  'data-dsh-explorer-note': '',
                  role: failure === undefined ? undefined : 'alert',
                },
                note,
              )
            : null,
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'dsh-explorer: dictionaries',
        )
        ctx.effect(
          () => ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register(
            {
              name: 'sidebar.footer.action',
              id: 'dsh-explorer',
              order: 20,
              locale: NS,
            },
            (props) => h(ExplorerAction, {
              ...props,
              onOpen: () => ctx.sidebarRight.openTab(FILES_KIND),
            }),
          )),
          'dsh-explorer: footer action',
        )

        ctx.inject(['fileActions', 'remote', 'remote.workspaceFiles'], (child) => {
          child.effect(() => {
            const style = document.createElement('style')
            style.dataset.dshExplorerDownload = ''
            style.textContent = DOWNLOAD_CSS
            document.head.append(style)
            return () => { style.remove() }
          }, 'dsh-explorer: download styles')

          const save = (source) => child.fileActions.save(source, 'download')
          const readBytes = (sessionId, path, options, signal) => child.remote.workspaceFiles.readBytes(
            sessionId,
            path,
            options,
            signal,
          )
          const notify = (text, success) => {
            const menus = child.get('contextMenus')
            if (menus !== undefined && typeof menus.notify === 'function') menus.notify(text, success)
          }
          const headerFace = () => ({ variant: 'header', save, readBytes, notify })
          const emptyFace = () => ({ variant: 'empty', save, readBytes, notify })

          child.effect(
            () => child.slots.inject('sidebar.right.tab.document.actions', () => child.slots.register(
              {
                name: 'sidebar.right.tab.document.actions',
                id: 'dsh-explorer.download',
                order: 10,
                locale: NS,
                inject: headerFace,
              },
              DownloadAction,
            )),
            'dsh-explorer: preview download action',
          )

          child.effect(
            () => child.slots.inject('sidebar.right.tab.document.unpreviewable', () => child.slots.register(
              {
                name: 'sidebar.right.tab.document.unpreviewable',
                id: 'dsh-explorer.download-empty',
                order: 10,
                locale: NS,
                inject: emptyFace,
              },
              DownloadAction,
            )),
            'dsh-explorer: unpreviewable download action',
          )
        })
      },
    }
  },
})
