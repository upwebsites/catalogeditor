import { useState, useEffect } from 'react'
import { CatalogProvider } from './store/catalogStore'
import AppRouter from './AppRouter'
import Login from './pages/Login'

const AUTH_KEY = 'catalog_editor_auth'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => {
    try {
      return localStorage.getItem(AUTH_KEY) === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_KEY, String(loggedIn))
    } catch {}
  }, [loggedIn])

  const handleLogin = () => setLoggedIn(true)

  const handleLogout = () => {
    setLoggedIn(false)
    try { localStorage.removeItem(AUTH_KEY) } catch {}
  }

  if (!loggedIn) {
    return (
      <CatalogProvider>
        <Login onLogin={handleLogin} />
      </CatalogProvider>
    )
  }

  return (
    <CatalogProvider>
      <AppRouter onLogout={handleLogout} />
    </CatalogProvider>
  )
}
