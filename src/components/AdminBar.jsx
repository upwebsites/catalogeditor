import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function AdminBar({ onLogout, theme, onThemeChange, showClose, onClose }) {
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isOriginal = theme === 'original'

  return (
    <div className={`wp-admin-bar ${isOriginal ? 'wp-admin-bar-original' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <svg viewBox="0 0 841.89 505.33" style={{ width: 20, height: 12, fill: isOriginal ? '#6cb4d4' : '#21759b' }}>
          <path d="M841.89,252.45A250.24,250.24,0,0,1,836.16,306a241.05,241.05,0,0,1-8.82,31.11c-34.78,97.77-128.15,167.82-237.89,167.82a251.51,251.51,0,0,1-168.3-64.28,255.25,255.25,0,0,1-43.68-51,250.9,250.9,0,0,1-25.93-52.52h73A185.38,185.38,0,0,0,766.92,306H74.85c0,.15.08.26.12.41.47,1.54,1,3,1.46,4.55.37,1.17.74,2.31,1.18,3.49.7,2,1.43,4,2.21,5.95s1.57,3.92,2.42,5.87,1.65,3.75,2.53,5.59,1.84,3.78,2.79,5.66c.77,1.5,1.58,3,2.43,4.51.11.26.25.52.36.73a7.1,7.1,0,0,0,.41.7c.59,1.14,1.25,2.21,1.91,3.31.84,1.47,1.72,2.94,2.61,4.37,1.21,1.91,2.45,3.78,3.71,5.66a185.52,185.52,0,0,0,205.72,73.9A181.31,181.31,0,0,0,336.59,418v72.9a242.8,242.8,0,0,1-31.88,9A252.82,252.82,0,0,1,99,453.32,248.75,248.75,0,0,1,67.1,424.27,251.57,251.57,0,0,1,0,252.85c0-6.43.25-12.78.7-19.1a252.6,252.6,0,0,1,304-227.91,244.33,244.33,0,0,1,31.88,9V87.67A181.31,181.31,0,0,0,304.71,75,185.52,185.52,0,0,0,99,148.9c-.7,1-1.36,2-2,3.09l-2,3.08c-1.32,2.1-2.57,4.23-3.78,6.36s-2.39,4.33-3.53,6.5v0c-1.14,2.2-2.24,4.41-3.27,6.65-.51,1.14-1,2.23-1.54,3.37s-1,2.28-1.47,3.46c-1,2.23-1.84,4.51-2.68,6.79s-1.65,4.52-2.39,6.83c0,0,0,0,0,.07s0,.08,0,.12c-.07.21-.15.44-.22.66-.33,1.06-.66,2.13-1,3.23s-.63,2.17-.92,3.23c0,.12-.07.19-.11.3s-.08.29-.11.43c-.37,1.37-.73,2.73-1.11,4.12,0,.18-.1.4-.14.59-.11.37-.18.77-.29,1.18,0,.14-.08.25-.12.4-.4,1.65-.76,3.37-1.13,5.07-.22.95-.41,1.87-.59,2.83,0,0,0,.1,0,.15-.3,1.54-.59,3.11-.86,4.7-.33,1.83-.58,3.7-.84,5.54,0,.11,0,.22-.07.36-.22,1.77-.44,3.54-.63,5.3H841.85Z" />
          <path d="M836.61,202.28H767.9a185.43,185.43,0,0,0-356.94,0H342a250.36,250.36,0,0,1,35.52-87A252.38,252.38,0,0,1,589.42,0c122.15,0,224.05,86.74,247.4,202a.22.22,0,0,1-.21.27" />
        </svg>
        <div style={{ fontWeight: 700, fontSize: 13, color: isOriginal ? '#ddd' : '#333' }}>
          Catalog Editor
        </div>
      </div>
      <div style={{ flex: 1 }} />

      {/* Theme Dropdown */}
      <div ref={dropdownRef} style={{ position: 'relative', marginRight: 16 }}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          style={{
            background: 'none',
            border: 'none',
            color: isOriginal ? '#6cb4d4' : '#21759b',
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: 'inherit',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          Tema
          <span style={{ fontSize: 8 }}>&#9660;</span>
        </button>
        {dropdownOpen && (
          <div style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: 4,
            background: '#fff',
            border: '1px solid #ccc',
            borderRadius: 4,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            minWidth: 120,
            zIndex: 1001,
          }}>
            <button
              onClick={() => { onThemeChange('light'); setDropdownOpen(false) }}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '8px 12px',
                fontSize: 11,
                background: theme === 'light' ? '#eaf2fa' : 'transparent',
                color: '#333',
                border: 'none',
                borderBottom: '1px solid #eee',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {theme === 'light' && <span style={{ marginRight: 6 }}>&#10003;</span>}
              Chiaro
            </button>
            <button
              onClick={() => { onThemeChange('original'); setDropdownOpen(false) }}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '8px 12px',
                fontSize: 11,
                background: theme === 'original' ? '#eaf2fa' : 'transparent',
                color: '#333',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                borderRadius: '0 0 4px 4px',
              }}
            >
              {theme === 'original' && <span style={{ marginRight: 6 }}>&#10003;</span>}
              Originale
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11, color: isOriginal ? '#999' : '#555' }}>
        {showClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#cc3333',
              cursor: 'pointer',
              fontSize: 11,
              fontFamily: 'inherit',
              fontWeight: 600,
              padding: 0,
            }}
          >
            Chiudi
          </button>
        )}
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            color: isOriginal ? '#6cb4d4' : '#21759b',
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: 'inherit',
            padding: 0,
          }}
        >
          Indietro
        </button>
        <Link to="/" style={{ color: isOriginal ? '#6cb4d4' : '#21759b', textDecoration: 'none' }}>Dashboard</Link>
        <Link to="/importa" style={{ color: isOriginal ? '#6cb4d4' : '#21759b', textDecoration: 'none' }}>Importa</Link>
        <span style={{ color: isOriginal ? '#666' : '#888' }}>v1.0.0</span>
        <span style={{ color: isOriginal ? '#555' : '#ccc' }}>|</span>
        <button
          onClick={onLogout}
          style={{
            background: 'none',
            border: 'none',
            color: '#cc6666',
            cursor: 'pointer',
            fontSize: 11,
            fontFamily: 'inherit',
            padding: 0,
          }}
        >
          Esci
        </button>
      </div>
    </div>
  )
}
