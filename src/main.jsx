import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import ErrorBoundary from './components/layout/ErrorBoundary'
import WakeUp from './components/layout/WakeUp'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <WakeUp>
          <AuthProvider>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: { fontSize: '14px' },
                success: { iconTheme: { primary: '#e11d48', secondary: '#fff' } },
              }}
            />
          </AuthProvider>
        </WakeUp>
      </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>
)
