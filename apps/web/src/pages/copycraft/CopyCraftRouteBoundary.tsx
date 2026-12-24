import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props { children: ReactNode; fallback?: ReactNode }
interface State { failed: boolean }

/** Route boundary for the lazy CopyCraft chunk: a failed chunk load or a render error shows a plain message. */
export default class CopyCraftRouteBoundary extends Component<Props, State> {
  state: State = { failed: false }
  static getDerivedStateFromError(): State { return { failed: true } }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CopyCraft route error', error.message, info.componentStack)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return this.props.fallback ?? (
      <div role="alert" className="p-6 text-center">
        <p className="mb-3">CopyCraft could not load.</p>
        <button type="button" className="rounded bg-gray-800 px-4 py-2 text-white" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    )
  }
}
