import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="panel p-5"
          style={{ borderColor: 'rgba(239, 68, 68, 0.35)' }}
        >
          <h2 className="text-sm font-semibold mb-2" style={{ color: 'var(--color-status-error)' }}>
            Something went wrong while rendering this view
          </h2>
          <pre
            className="text-xs whitespace-pre-wrap overflow-x-auto p-3 rounded"
            style={{
              fontFamily: 'var(--font-mono)',
              background: 'var(--color-bg-secondary)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {this.state.error?.message || 'Unexpected render error'}
          </pre>
        </div>
      )
    }

    return this.props.children
  }
}
