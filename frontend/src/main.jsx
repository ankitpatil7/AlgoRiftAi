import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from "react-redux"
import { store } from './redux/store.js'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className='min-h-screen bg-[#08090d] text-slate-100 flex items-center justify-center p-6'>
          <div className='max-w-md w-full rounded-2xl bg-[#11131c] border border-white/10 p-6 space-y-3'>
            <h1 className='text-lg font-bold text-red-400'>Something went wrong</h1>
            <p className='text-xs text-slate-400 break-words'>
              {this.state.error?.message || 'Unexpected rendering error.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className='px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer border-none'
            >
              Reload
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <Provider store={store}>
      <App />
    </Provider>
  </ErrorBoundary>
)
