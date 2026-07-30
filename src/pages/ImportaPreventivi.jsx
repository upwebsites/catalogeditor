import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'

export default function ImportaPreventivi() {
  const { state, dispatch } = useCatalog()
  const navigate = useNavigate()
  const fileInputRef = useRef()
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [importing, setImporting] = useState(false)
  const [imported, setImported] = useState(0)

  const importFile = (file) => {
    setError('')
    setImporting(true)

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const json = JSON.parse(evt.target.result)

        // Support single preventivo or array
        const preventivi = Array.isArray(json) ? json : [json]
        let count = 0

        preventivi.forEach(p => {
          if (p && (p.number || p.client || p.items)) {
            const preventivo = {
              id: p.id || `prev_import_${Date.now()}_${count}`,
              number: p.number || `PREV-${String(Math.floor(Math.random() * 9000) + 1000)}`,
              date: p.date || new Date().toISOString().split('T')[0],
              validUntil: p.validUntil || '',
              client: p.client || { name: '', company: '', vatNumber: '', address: '', city: '', phone: '', email: '' },
              items: p.items || [{ description: '', quantity: 1, unitPrice: 0, discount: 0, markup: 0, ivaRate: 22 }],
              notes: p.notes || '',
              paymentTerms: p.paymentTerms || 'Bonifico bancario a 30 giorni',
              paymentNotes: p.paymentNotes || '',
              category: p.category || '',
              subtotal: p.subtotal || 0,
              totalDiscount: p.totalDiscount || 0,
              totalMarkup: p.totalMarkup || 0,
              totalIva: p.totalIva || 0,
              grandTotal: p.grandTotal || 0,
              createdAt: p.createdAt || new Date().toISOString(),
            }
            dispatch({ type: 'SAVE_PREVENTIVO', payload: preventivo })
            count++
          }
        })

        setImported(count)
        setImporting(false)
      } catch (err) {
        setError('File JSON non valido: ' + err.message)
        setImporting(false)
      }
    }
    reader.readAsText(file)
  }

  const handleFiles = (files) => {
    const jsonFiles = Array.from(files).filter(f => f.name.endsWith('.json'))
    if (jsonFiles.length === 0) {
      setError('Seleziona un file .json')
      return
    }
    jsonFiles.forEach(f => importFile(f))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Importa Preventivi
        </h1>
      </div>

      <div style={{ padding: 12 }}>
        {error && (
          <div className="wp-notice wp-notice-error" style={{ marginBottom: 12, maxWidth: 500 }}>
            <p style={{ fontSize: 12, color: '#9b2c2c' }}>{error}</p>
          </div>
        )}

        {imported > 0 && (
          <div className="wp-notice wp-notice-success" style={{ marginBottom: 12, maxWidth: 500 }}>
            <p style={{ fontSize: 12, color: '#2d7d46' }}>{imported} preventivo/i importato/i con successo.</p>
          </div>
        )}

        <div className="wp-metabox" style={{ maxWidth: 500 }}>
          <div className="wp-metabox-header">
            <span>Carica File</span>
          </div>
          <div className="wp-metabox-body">
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={(e) => { e.preventDefault(); setIsDragging(false) }}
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
                Supporta file .json con preventivi
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {Object.keys(state.preventivi || {}).length > 0 && (
          <div className="wp-metabox" style={{ maxWidth: 500, marginTop: 12 }}>
            <div className="wp-metabox-header">
              <span>Preventivi Caricati</span>
              <span className="wp-badge">{(state.preventivi || []).length}</span>
            </div>
            <div className="wp-metabox-body" style={{ padding: 0 }}>
              {(state.preventivi || []).slice(0, 10).map((p, idx) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderBottom: '1px solid #f0f0f0',
                    background: idx % 2 === 1 ? '#f9f9f9' : '#fff',
                  }}
                >
                  <div>
                    <span style={{ fontSize: 12, color: '#333', fontWeight: 600 }}>{p.number}</span>
                    <span style={{ fontSize: 11, color: '#666', marginLeft: 8 }}>
                      {p.client?.company || p.client?.name || 'Senza cliente'}
                    </span>
                  </div>
                  <span className="wp-badge" style={{ fontSize: 10 }}>€ {p.grandTotal?.toFixed(2) || '0.00'}</span>
                </div>
              ))}
              {(state.preventivi || []).length > 10 && (
                <div style={{ padding: '8px 12px', fontSize: 11, color: '#888', textAlign: 'center' }}>
                  ...e altri {(state.preventivi || []).length - 10} preventivi
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
