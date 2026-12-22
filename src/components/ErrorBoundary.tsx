import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  }

  public static getDerivedStateFromError(error: Error): State {
    let message = error?.message || 'Ocurrió un error inesperado en la aplicación.'
    try {
      const parsed = JSON.parse(message)
      if (parsed?.error) message = String(parsed.error)
    } catch {
      // keep raw message
    }
    return { hasError: true, message }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary]:', error, errorInfo)
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' })
    window.location.href = '/'
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-lg p-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
            <div className="space-y-1">
              <h1 className="text-lg font-bold text-slate-900">Algo salió mal</h1>
              <p className="text-xs text-slate-600 leading-relaxed break-words">{this.state.message}</p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>Volver al inicio</span>
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
