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
    }

    const en = {
      'action.label': 'File explorer',
      'action.open': 'Open file explorer',
      'hint.noSession': 'Open a session first',
      'error.open': 'Could not open the file explorer: {message}',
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
      return String(error)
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
      },
    }
  },
})
