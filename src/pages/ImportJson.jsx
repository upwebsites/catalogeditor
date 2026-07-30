import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'

function parseJsonFile(json, fileName, fileLastModified) {
  const name = fileName.replace(/\.json$/i, '')
  let data = []
  let format = 'array'
  let createdAt = fileLastModified ? new Date(fileLastModified).toISOString() : new Date().toISOString()
  let versionNumber = '1.0.0'
  let versionDescription = ''
  let referenceDate = ''

  // Check for internal editor metadata
  if (json && typeof json === 'object' && json._editorMeta) {
    const meta = json._editorMeta
    if (meta.createdAt) createdAt = meta.createdAt
    if (meta.versionNumber) versionNumber = meta.versionNumber
    if (meta.versionDescription !== undefined) versionDescription = meta.versionDescription
    if (meta.referenceDate !== undefined) referenceDate = meta.referenceDate
  }

  const source = json && typeof json === 'object' && json._editorMeta ? json.data || json : json

  if (Array.isArray(source)) {
    data = source
    format = 'array'
  } else if (typeof source === 'object' && source !== null) {
    const keys = Object.keys(source)
    const arrayKey = keys.find(k => Array.isArray(source[k]))
    if (arrayKey) {
      data = source[arrayKey]
      format = arrayKey
    } else {
      data = [source]
      format = 'object'
    }
  }

  return { name, format, data, createdAt, versionNumber, versionDescription, referenceDate }
}

export default function ImportJson() {
  const { state, dispatch } = useCatalog()
  const navigate = useNavigate()
  const fileInputRef = useRef()
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [importing, setImporting] = useState(false)

  const importFile = useCallback((file) => {
    setError('')
    setImporting(true)

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const json = JSON.parse(evt.target.result)
        const { name, format, data, createdAt, versionNumber, versionDescription, referenceDate } = parseJsonFile(json, file.name, file.lastModified)

        if (data.length === 0) {
          setError('Il file non contiene dati validi')
          setImporting(false)
          return
        }

        dispatch({ type: 'ADD_CATALOG', payload: { name, format, data, createdAt, versionNumber, versionDescription, referenceDate } })
        navigate(`/catalogo/${encodeURIComponent(name)}`)
      } catch (err) {
        setError('File JSON non valido: ' + err.message)
        setImporting(false)
      }
    }
    reader.readAsText(file)
  }, [dispatch, navigate])

  const handleFiles = (files) => {
    const jsonFiles = Array.from(files).filter(f => f.name.endsWith('.json'))
    if (jsonFiles.length === 0) {
      setError('Seleziona un file .json')
      return
    }
    if (jsonFiles.length === 1) {
      importFile(jsonFiles[0])
    } else {
      // Multi import
      setImporting(true)
      let imported = 0
      jsonFiles.forEach(file => {
        const reader = new FileReader()
        reader.onload = (evt) => {
          try {
            const json = JSON.parse(evt.target.result)
            const { name, format, data, createdAt, versionNumber, versionDescription, referenceDate } = parseJsonFile(json, file.name, file.lastModified)
            if (data.length > 0) {
              dispatch({ type: 'ADD_CATALOG', payload: { name, format, data, createdAt, versionNumber, versionDescription, referenceDate } })
            }
          } catch {}
          imported++
          if (imported === jsonFiles.length) {
            setImporting(false)
            navigate('/')
          }
        }
        reader.readAsText(file)
      })
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleInputChange = (e) => {
    handleFiles(e.target.files)
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Importa JSON
        </h1>
      </div>

      <div style={{ padding: 12 }}>
        {error && (
          <div className="wp-notice wp-notice-error" style={{ marginBottom: 12, maxWidth: 500 }}>
            <p style={{ fontSize: 12, color: '#9b2c2c' }}>{error}</p>
          </div>
        )}

        <div className="wp-metabox" style={{ maxWidth: 500 }}>
          <div className="wp-metabox-header">
            <span>Carica File</span>
          </div>
          <div className="wp-metabox-body">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? '#21759b' : '#c0c0c0'}`,
                borderRadius: 4,
                padding: '40px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                background: isDragging ? '#eaf2fa' : '#f9f9f9',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ fontSize: 13, color: '#333', fontWeight: 600 }}>
                {importing ? 'Importazione...' : 'Trascina il file qui oppure clicca per selezionare'}
              </div>
              <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                Supporta file .json - singolo o multipli
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              multiple
              onChange={handleInputChange}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {Object.keys(state.catalogs).length > 0 && (
          <div className="wp-metabox" style={{ maxWidth: 500, marginTop: 12 }}>
            <div className="wp-metabox-header">
              <span>Cataloghi Caricati</span>
              <span className="wp-badge">{Object.keys(state.catalogs).length}</span>
            </div>
            <div className="wp-metabox-body" style={{ padding: 0 }}>
              {Object.entries(state.catalogs).map(([name, cat], idx) => (
                <div
                  key={name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderBottom: '1px solid #f0f0f0',
                    background: idx % 2 === 1 ? '#f9f9f9' : '#fff',
                  }}
                >
                  <span style={{ fontSize: 12, color: '#333' }}>{name}</span>
                  <span className="wp-badge" style={{ fontSize: 10 }}>{cat.data.length} prodotti</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
