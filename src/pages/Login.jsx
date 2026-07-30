import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { verifyCredentials } from '../utils/auth'

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (verifyCredentials(username, password)) {
      onLogin()
      navigate('/')
    } else {
      setError('Credenziali non valide')
    }
  }

  return (
    <div style={{
      height: '100vh',
      background: '#f1f1f1',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--font-body)',
    }}>
      <div className="wp-metabox" style={{ width: 360 }}>
        <div className="wp-metabox-header" style={{ textAlign: 'center' }}>
          <span>Catalog Editor</span>
        </div>
        <div className="wp-metabox-body" style={{ padding: 24 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>
                Nome utente
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="wp-input"
                autoFocus
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="wp-input"
              />
            </div>

            {error && (
              <div className="wp-notice wp-notice-error" style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 12, color: '#9b2c2c' }}>{error}</p>
              </div>
            )}

            <button type="submit" className="wp-button wp-button-primary" style={{ width: '100%', justifyContent: 'center', height: 32 }}>
              Accedi
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
