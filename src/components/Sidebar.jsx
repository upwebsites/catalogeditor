import { useState, useCallback } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'

const SECTIONS_KEY = 'sidebar_collapsed'

function ImportOverlay({ progress, onComplete }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'linear-gradient(180deg, #2b2b2b 0%, #1e1e1e 100%)',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* Logo */}
      <div style={{ marginBottom: 40 }}>
        <svg viewBox="0 0 841.89 505.33" style={{ width: 60, height: 36, fill: '#6cb4d4' }}>
          <path d="M841.89,252.45A250.24,250.24,0,0,1,836.16,306a241.05,241.05,0,0,1-8.82,31.11c-34.78,97.77-128.15,167.82-237.89,167.82a251.51,251.51,0,0,1-168.3-64.28,255.25,255.25,0,0,1-43.68-51,250.9,250.9,0,0,1-25.93-52.52h73A185.38,185.38,0,0,0,766.92,306H74.85c0,.15.08.26.12.41.47,1.54,1,3,1.46,4.55.37,1.17.74,2.31,1.18,3.49.7,2,1.43,4,2.21,5.95s1.57,3.92,2.42,5.87,1.65,3.75,2.53,5.59,1.84,3.78,2.79,5.66c.77,1.5,1.58,3,2.43,4.51.11.26.25.52.36.73a7.1,7.1,0,0,0,.41.7c.59,1.14,1.25,2.21,1.91,3.31.84,1.47,1.72,2.94,2.61,4.37,1.21,1.91,2.45,3.78,3.71,5.66a185.52,185.52,0,0,0,205.72,73.9A181.31,181.31,0,0,0,336.59,418v72.9a242.8,242.8,0,0,1-31.88,9A252.82,252.82,0,0,1,99,453.32,248.75,248.75,0,0,1,67.1,424.27,251.57,251.57,0,0,1,0,252.85c0-6.43.25-12.78.7-19.1a252.6,252.6,0,0,1,304-227.91,244.33,244.33,0,0,1,31.88,9V87.67A181.31,181.31,0,0,0,304.71,75,185.52,185.52,0,0,0,99,148.9c-.7,1-1.36,2-2,3.09l-2,3.08c-1.32,2.1-2.57,4.23-3.78,6.36s-2.39,4.33-3.53,6.5v0c-1.14,2.2-2.24,4.41-3.27,6.65-.51,1.14-1,2.23-1.54,3.37s-1,2.28-1.47,3.46c-1,2.23-1.84,4.51-2.68,6.79s-1.65,4.52-2.39,6.83c0,0,0,0,0,.07s0,.08,0,.12c-.07.21-.15.44-.22.66-.33,1.06-.66,2.13-1,3.23s-.63,2.17-.92,3.23c0,.12-.07.19-.11.3s-.08.29-.11.43c-.37,1.37-.73,2.73-1.11,4.12,0,.18-.1.4-.14.59-.11.37-.18.77-.29,1.18,0,.14-.08.25-.12.4-.4,1.65-.76,3.37-1.13,5.07-.22.95-.41,1.87-.59,2.83,0,0,0,.1,0,.15-.3,1.54-.59,3.11-.86,4.7-.33,1.83-.58,3.7-.84,5.54,0,.11,0,.22-.07.36-.22,1.77-.44,3.54-.63,5.3H841.85Z" />
          <path d="M836.61,202.28H767.9a185.43,185.43,0,0,0-356.94,0H342a250.36,250.36,0,0,1,35.52-87A252.38,252.38,0,0,1,589.42,0c122.15,0,224.05,86.74,247.4,202a.22.22,0,0,1-.21.27" />
        </svg>
      </div>
      <div style={{
        fontWeight: 700,
        fontSize: 24,
        color: '#ddd',
        marginBottom: 8,
        letterSpacing: 1,
      }}>
        Catalog Editor
      </div>
      <div style={{
        fontSize: 12,
        color: '#888',
        marginBottom: 40,
      }}>
        Importazione configurazione in corso...
      </div>
      {/* Progress bar */}
      <div style={{
        width: 300,
        height: 4,
        background: '#444',
        borderRadius: 2,
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #21759b, #6cb4d4)',
          transition: 'width 0.3s ease',
          borderRadius: 2,
        }} />
      </div>
      <div style={{
        marginTop: 12,
        fontSize: 11,
        color: '#666',
      }}>
        {Math.round(progress)}%
      </div>
    </div>
  )
}

function getInitialCollapsed() {
  try {
    const saved = localStorage.getItem(SECTIONS_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return { navigazione: false, gestione: false, cataloghi: false, sistema: false }
}

function SectionToggle({ label, collapsed, onToggle, children }) {
  return (
    <div className={`wp-menu-section ${collapsed ? 'collapsed' : ''}`}>
      <button className="wp-menu-title wp-menu-title-toggle" onClick={onToggle}>
        <span>{label}</span>
        <i className={`dashicons dashicons-arrow-${collapsed ? 'right' : 'down'} wp-chevron`} />
      </button>
      {!collapsed && children}
    </div>
  )
}

export default function Sidebar({ theme }) {
  const { state, dispatch } = useCatalog()
  const navigate = useNavigate()
  const catalogNames = Object.keys(state.catalogs)
  const [collapsed, setCollapsed] = useState(getInitialCollapsed)
  const [showAllCatalogs, setShowAllCatalogs] = useState(false)

  const toggleSection = useCallback((key) => {
    setCollapsed(prev => {
      const next = { ...prev, [key]: !prev[key] }
      localStorage.setItem(SECTIONS_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const handleReset = () => {
    if (confirm('Sei sicuro di voler resettare tutti i dati?')) {
      dispatch({ type: 'RESET_ALL' })
      navigate('/')
    }
  }

  const [importing, setImporting] = useState(false)
  const [importProgress, setImportProgress] = useState(0)

  const handleImportConfig = () => {
    if (!confirm('Attenzione: l\'importazione sovrascriverà tutti i dati attuali. Continuare?')) {
      return
    }
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (evt) => {
        try {
          const config = JSON.parse(evt.target.result)
          setImporting(true)
          setImportProgress(0)

          // Simulate loading with progress
          let progress = 0
          const interval = setInterval(() => {
            progress += 2
            setImportProgress(progress)
            if (progress >= 100) {
              clearInterval(interval)
              // Apply the config
              if (config.catalogs) dispatch({ type: 'SET_CATALOGS', payload: config.catalogs })
              if (config.aziende) {
                config.aziende.forEach(a => dispatch({ type: 'ADD_AZIENDA', payload: a }))
              }
              if (config.clienti) {
                config.clienti.forEach(c => dispatch({ type: 'ADD_CLIENTE', payload: c }))
              }
              if (config.preventivi) {
                config.preventivi.forEach(p => dispatch({ type: 'SAVE_PREVENTIVO', payload: p }))
              }
              setTimeout(() => {
                setImporting(false)
                alert('Configurazione importata con successo!')
              }, 500)
            }
          }, 600) // 30 seconds total
        } catch (err) {
          setImporting(false)
          alert('File non valido: ' + err.message)
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const recentNames = state.recentCatalogs.filter(n => state.catalogs[n])

  return (
    <>
    <nav className={`wp-sidebar ${theme === 'original' ? 'wp-sidebar-original' : ''}`}>
      {/* Navigazione */}
      <SectionToggle label="Navigazione" collapsed={collapsed.navigazione} onToggle={() => toggleSection('navigazione')}>
        <NavLink to="/" end className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-admin-home wp-icon" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/cataloghi" end className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-portfolio wp-icon" />
          <span>Cataloghi</span>
        </NavLink>
        <NavLink to="/aziende" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-businessman wp-icon" />
          <span>Aziende</span>
        </NavLink>
        <NavLink to="/preview" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-visibility wp-icon" />
          <span>Preview</span>
        </NavLink>
        <NavLink to="/genera-pdf" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-pdf wp-icon" />
          <span>Genera PDF</span>
        </NavLink>
        <NavLink to="/nomi-immagini" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-format-image wp-icon" />
          <span>Nomi Immagini</span>
        </NavLink>
        <NavLink to="/calcolatrice" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-calculator wp-icon" />
          <span>Calcolatrice</span>
        </NavLink>
        <NavLink to="/preventivi" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-money-alt wp-icon" />
          <span>Preventivi</span>
        </NavLink>
      </SectionToggle>

      {/* Gestione */}
      <SectionToggle label="Gestione" collapsed={collapsed.gestione} onToggle={() => toggleSection('gestione')}>
        <NavLink to="/importa" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-upload wp-icon" />
          <span>Importa JSON</span>
        </NavLink>
        <NavLink to="/esporta" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-download wp-icon" />
          <span>Esporta JSON</span>
        </NavLink>
        <NavLink to="/importa-preventivi" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-upload wp-icon" />
          <span>Importa Preventivi</span>
        </NavLink>
        <NavLink to="/esporta-preventivi" className={({ isActive }) => `wp-menu-item ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-download wp-icon" />
          <span>Esporta Preventivi</span>
        </NavLink>
      </SectionToggle>

      {/* Cataloghi */}
      <SectionToggle label="Cataloghi" collapsed={collapsed.cataloghi} onToggle={() => toggleSection('cataloghi')}>
        <div>
          {recentNames.map(name => (
            <NavLink
              key={name}
              to={`/catalogo/${encodeURIComponent(name)}`}
              onClick={() => dispatch({ type: 'SET_ACTIVE', payload: name })}
              className={({ isActive }) =>
                `wp-menu-item wp-submenu-item ${isActive ? 'active' : ''}`
              }
            >
              <i className="dashicons dashicons-portfolio wp-icon" />
              <span>{name}</span>
            </NavLink>
          ))}
          {catalogNames.length === 0 && (
            <div style={{ padding: '4px 12px', fontSize: 10, color: '#666', fontStyle: 'italic' }}>Nessun catalogo</div>
          )}
          {catalogNames.length > 0 && (
            <button
              onClick={() => setShowAllCatalogs(true)}
              className="wp-menu-item wp-submenu-item"
              style={{ fontSize: 10, color: '#21759b', fontStyle: 'italic', cursor: 'pointer' }}
            >
              <i className="dashicons dashicons-list-view wp-icon" />
              <span>Visualizza tutto</span>
            </button>
          )}
        </div>
      </SectionToggle>

      {/* Sistema */}
      <SectionToggle label="Sistema" collapsed={collapsed.sistema} onToggle={() => toggleSection('sistema')}>
        <button className="wp-menu-item" onClick={() => {
          const config = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            catalogs: state.catalogs,
            aziende: state.aziende,
            clienti: state.clienti,
            preventivi: state.preventivi,
            recentCatalogs: state.recentCatalogs,
          }
          const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `catalog_editor_config_${new Date().toISOString().split('T')[0]}.json`
          a.click()
          URL.revokeObjectURL(url)
        }}>
          <i className="dashicons dashicons-download wp-icon" />
          <span>Esporta Configurazione</span>
        </button>
        <button className="wp-menu-item" onClick={handleImportConfig}>
          <i className="dashicons dashicons-upload wp-icon" />
          <span>Importa Configurazione</span>
        </button>
        <button className="wp-menu-item" onClick={handleReset}>
          <i className="dashicons dashicons-trash wp-icon" />
          <span>Resetta Tutto</span>
        </button>
      </SectionToggle>

      {/* Links secondari */}
      <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.06)', padding: '8px 0' }}>
        <NavLink to="/json-parsing" className={({ isActive }) => `wp-menu-item wp-menu-item-secondary ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-editor-code wp-icon" />
          <span>JSON Parsing</span>
        </NavLink>
        <NavLink to="/aiuto" className={({ isActive }) => `wp-menu-item wp-menu-item-secondary ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-editor-help wp-icon" />
          <span>Aiuto</span>
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => `wp-menu-item wp-menu-item-secondary ${isActive ? 'active' : ''}`}>
          <i className="dashicons dashicons-info wp-icon" />
          <span>About</span>
        </NavLink>
      </div>

      {/* Modal tutti i cataloghi */}
      {showAllCatalogs && (
        <>
          <div
            onClick={() => setShowAllCatalogs(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: '#fff',
            border: '1px solid #ccc',
            borderRadius: 6,
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            zIndex: 101,
            width: 350,
            maxHeight: '70vh',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              padding: '10px 14px',
              borderBottom: '1px solid #e0e0e0',
              background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
              borderRadius: '6px 6px 0 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Tutti i Cataloghi</span>
              <button
                onClick={() => setShowAllCatalogs(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#888', padding: 0, lineHeight: 1 }}
              >
                x
              </button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1, padding: 0 }}>
              {catalogNames.map((name, idx) => {
                const cat = state.catalogs[name]
                const isActive = name === state.activeCatalog
                return (
                  <NavLink
                    key={name}
                    to={`/catalogo/${encodeURIComponent(name)}`}
                    onClick={() => {
                      dispatch({ type: 'SET_ACTIVE', payload: name })
                      setShowAllCatalogs(false)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 14px',
                      borderBottom: '1px solid #f0f0f0',
                      fontSize: 12,
                      background: isActive ? '#d4e8f7' : idx % 2 === 1 ? '#f9f9f9' : '#fff',
                      borderLeft: isActive ? '3px solid #21759b' : '3px solid transparent',
                      borderRight: 'none',
                      borderTop: 'none',
                      cursor: 'pointer',
                      textDecoration: 'none',
                      color: '#333',
                    }}
                  >
                    <i className="dashicons dashicons-portfolio wp-icon" style={{ marginRight: 6, fontSize: 14, opacity: 0.6 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: '#333', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
                      <div style={{ fontSize: 11, color: '#666' }}>{cat.data.length} prodotti &middot; {cat.format}</div>
                    </div>
                  </NavLink>
                )
              })}
            </div>
          </div>
        </>
      )}
    </nav>
    {importing && <ImportOverlay progress={importProgress} />}
    </>
  )
}
