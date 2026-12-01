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
      'copy.label': '复制',
      'copy.tooltip': '复制原始文本',
      'copy.busy': '复制中…',
      'copy.copied': '已复制到剪贴板',
      'copy.failed': '复制失败：{message}',
      'copy.notText': '这个文件不是可复制的文本',
      'copy.unavailable': '浏览器不允许访问剪贴板',
      'file.tooLarge': '文件超过内置单文件上限（约 32 MiB）',
      'file.empty': '文件是空的',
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
      'copy.label': 'Copy',
      'copy.tooltip': 'Copy the original text',
      'copy.busy': 'Copying…',
      'copy.copied': 'Copied to clipboard',
      'copy.failed': 'Copy failed: {message}',
      'copy.notText': 'This file is not copyable text',
      'copy.unavailable': 'The browser did not allow clipboard access',
      'file.tooLarge': 'The file exceeds the built-in single-file limit (about 32 MiB)',
      'file.empty': 'The file is empty',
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
      [data-dsh-doc-actions] {
        display: inline-flex;
        align-items: center;
        flex: none;
        gap: 4px;
      }

      [data-dsh-download],
      [data-dsh-copy] {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        gap: 4px;
        height: 24px;
        margin: 0;
        padding: 0 7px;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: 6px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 11px;
        line-height: 16px;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color 120ms ease, border-color 120ms ease;
      }

      [data-dsh-download]:focus-visible,
      [data-dsh-copy]:focus-visible {
        outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
        outline-offset: 2px;
      }

      [data-dsh-download]:disabled,
      [data-dsh-copy]:disabled {
        opacity: 0.55;
        cursor: default;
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
        [data-dsh-download]:hover:not(:disabled),
        [data-dsh-copy]:hover:not(:disabled) {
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

    const TEXT_EXTENSIONS = new Set(`
      md markdown mdx txt text rst adoc org tex log
      json jsonc json5 yaml yml toml ini cfg conf env properties csv tsv xml
      html htm xhtml css scss sass less styl
      js mjs cjs jsx ts mts cts tsx vue svelte astro
      py pyw pyi rb rake php phtml go rs java kt kts scala sc swift m mm
      c h cc cpp cxx hh hpp hxx cs fs fsx vb lua r jl pl pm t
      sh bash zsh fish ps1 psm1 bat cmd awk sed
      sql graphql gql proto thrift dockerfile makefile cmake gradle groovy mk mak
      dart ex exs erl hrl clj cljs cljc edn hs lhs ml mli nim zig v sv vhd vhdl asm s sol
      tf tfvars hcl nomad nix patch diff bib srt vtt ics ical lock ipynb svg
      mod sum map
      gitignore gitattributes gitmodules editorconfig npmrc nvmrc yarnrc
      prettierrc eslintrc babelrc browserslistrc stylelintrc markdownlintrc tool-versions
      dockerignore npmignore prettierignore eslintignore stylelintignore htaccess htpasswd
    `.trim().split(/\s+/))

    const TEXT_FILENAMES = new Set([
      'dockerfile', 'makefile', 'gnumakefile', 'gemfile', 'rakefile', 'procfile', 'justfile',
      'brewfile', 'vagrantfile', 'caddyfile', 'pipfile', 'license', 'readme', 'changelog',
      'authors', 'notice', 'copying', 'contributing',
    ])

    const TEXT_PREFIXES = ['license', 'readme', 'changelog', 'authors', 'notice', 'copying']

    /** Whether the file name looks like readable text, never inspecting content. */
    function isTextFile(filePath) {
      const name = fileNameOf(filePath).toLowerCase()
      if (TEXT_FILENAMES.has(name)) return true
      const dot = name.lastIndexOf('.')
      if (dot < 0) {
        return TEXT_PREFIXES.some(prefix => name.startsWith(prefix))
      }
      if (name.startsWith('dockerfile.') || name.startsWith('makefile.') || name.startsWith('.env.')) return true
      return TEXT_EXTENSIONS.has(name.slice(dot + 1))
    }

    async function copyTextToClipboard(text) {
      const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard
      if (clipboard !== undefined && typeof clipboard.writeText === 'function') {
        try {
          await clipboard.writeText(text)
          return true
        } catch {
          // Non-secure contexts and denied permissions fall through to the legacy path.
        }
      }
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.top = '-1000px'
      area.style.opacity = '0'
      document.body.append(area)
      try {
        area.focus()
        area.select()
        if (typeof area.setSelectionRange === 'function') area.setSelectionRange(0, area.value.length)
        return typeof document.execCommand === 'function' && document.execCommand('copy')
      } catch {
        return false
      } finally {
        area.remove()
      }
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

    function CopyIcon({ size }) {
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
        h('rect', {
          x: 5.25,
          y: 5.25,
          width: 8,
          height: 8.5,
          rx: 1.25,
          stroke: 'currentColor',
          strokeWidth: 1.3,
        }),
        h('path', {
          d: 'M3.75 10.25H3.5c-.69 0-1.25-.56-1.25-1.25V3.5c0-.69.56-1.25 1.25-1.25h5.5c.69 0 1.25.56 1.25 1.25v.25',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
        }),
      )
    }

    function DocumentActions({ variant, absolutePath, sessionId, t, save, readBytes, notify }) {
      const [busy, setBusy] = useState(false)
      const [copying, setCopying] = useState(false)
      if (typeof absolutePath !== 'string' || absolutePath === '') return null
      const name = fileNameOf(absolutePath)
      const canCopy = variant !== 'empty' && isTextFile(absolutePath)
      const label = busy
        ? t('download.busy')
        : variant === 'empty' ? t('download.empty') : t('download.label')
      const copyLabel = copying ? t('copy.busy') : t('copy.label')

      const readOriginal = async (signal) => {
        if (typeof sessionId !== 'string' || sessionId === '') throw new Error(t('hint.noSession'))
        const answer = await readBytes(sessionId, absolutePath, {}, signal)
        if (answer === null || typeof answer !== 'object' || answer.ok !== true) {
          const failure = answer === null || typeof answer !== 'object' ? undefined : answer.error
          const code = failure !== null && typeof failure === 'object' ? failure.code : undefined
          if (code === 'workspace-file/too-large' || code === 'FS_TOO_LARGE') {
            throw new Error(t('file.tooLarge'))
          }
          throw new Error(messageOf(failure))
        }
        const data = answer.value === undefined ? undefined : answer.value.data
        if (data === undefined) throw new Error(t('file.empty'))
        return new Uint8Array(data)
      }

      const onCopy = async () => {
        if (copying || !canCopy) return
        setCopying(true)
        try {
          const bytes = await readOriginal(new AbortController().signal)
          let text
          try {
            text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
          } catch {
            throw new Error(t('copy.notText'))
          }
          if (text.includes('\u0000')) throw new Error(t('copy.notText'))
          const copied = await copyTextToClipboard(text)
          if (!copied) throw new Error(t('copy.unavailable'))
          if (typeof notify === 'function') notify(t('copy.copied'), true)
        } catch (error) {
          console.error('dsh-explorer: copy failed', error)
          if (typeof notify === 'function') notify(t('copy.failed', { message: messageOf(error) }), false)
        } finally {
          setCopying(false)
        }
      }

      const onDownload = async () => {
        if (busy) return
        setBusy(true)
        try {
          const result = await save({
            url: absolutePath,
            name,
            read: async (signal) => new Blob([await readOriginal(signal)]),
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

      const copyButton = canCopy
        ? h(
            'button',
            {
              type: 'button',
              'data-dsh-copy': '',
              disabled: copying,
              'aria-busy': copying || undefined,
              title: `${t('copy.tooltip')} (${name})`,
              onClick: onCopy,
            },
            h(CopyIcon, { size: 13 }),
            h('span', { 'data-dsh-copy-label': '' }, copyLabel),
          )
        : null

      return h(
        'span',
        { 'data-dsh-doc-actions': '' },
        copyButton,
        h(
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
        ),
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
                id: 'dsh-explorer.actions',
                order: 10,
                locale: NS,
                inject: headerFace,
              },
              DocumentActions,
            )),
            'dsh-explorer: preview actions',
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
              DocumentActions,
            )),
            'dsh-explorer: unpreviewable download action',
          )
        })
      },
    }
  },
})
