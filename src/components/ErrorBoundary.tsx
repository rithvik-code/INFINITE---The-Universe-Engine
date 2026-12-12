import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  failed: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('INFINITE section error:', error, info)
  }

  render() {
    if (this.state.failed) {
      return (
        this.props.fallback ?? (
          <div className="error-fallback">
            <span className="mono">MODULE OFFLINE</span>
            <h3>This instrument could not start.</h3>
            <p>The rest of INFINITE is still available. Reload the module or try another section.</p>
            <button className="btn" onClick={() => this.setState({ failed: false })}>
              Retry module
            </button>
          </div>
        )
      )
    }
    return this.props.children
  }
}
