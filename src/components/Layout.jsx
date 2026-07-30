import { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import RightPanel from './RightPanel'
import AdminBar from './AdminBar'

const THEME_KEY = 'catalog_editor_theme'

function getInitialTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || 'light'
  } catch {
    return 'light'
  }
}

export default function Layout({ onLogout }) {
  const location = useLocation()
  const navigate = useNavigate()
  const isCatalogView = location.pathname.startsWith('/catalogo/')
  const isPreventivoView = location.pathname === '/preventivi'
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {}
  }, [theme])

  const mainBg = '#f1f1f1'

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AdminBar
        onLogout={onLogout}
        theme={theme}
        onThemeChange={setTheme}
        showClose={isCatalogView || isPreventivoView}
        onClose={() => navigate('/')}
      />
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <Sidebar theme={theme} />
        <main style={{ flex: 1, overflow: 'auto', background: mainBg }}>
          <Outlet />
        </main>
        {isCatalogView && <RightPanel theme={theme} />}
      </div>
    </div>
  )
}
