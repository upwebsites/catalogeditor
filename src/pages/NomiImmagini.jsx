import { useState, useMemo, useCallback } from 'react'
import { useCatalog } from '../store/catalogStore'
import SearchableSelect from '../components/SearchableSelect'

function findField(data, candidates) {
  if (!data || data.length === 0) return null
  const row = data[0]
  // First try exact matches
  for (const key of candidates) {
    if (row[key] !== undefined) return key
  }
  // Then try partial matches (field name contains candidate)
  for (const key of Object.keys(row)) {
    const lower = key.toLowerCase()
    for (const c of candidates) {
      if (lower.includes(c) || c.includes(lower)) return key
    }
  }
  // Finally, return first text-like field
  for (const key of Object.keys(row)) {
    const val = row[key]
    if (val !== null && val !== undefined && typeof val === 'string' && val.trim().length > 0) {
      return key
    }
  }
  return Object.keys(row)[0] || null
}

function generateImageName(product, method, nameField, descField) {
  const words = []
  if (product[nameField]) {
    words.push(...String(product[nameField]).split(/\s+/))
  }
  if (method === 'with_description' && descField && product[descField]) {
    words.push(...String(product[descField]).split(/\s+/))
  }
  return words
    .filter(w => w.length > 0)
    .map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(w => w.length > 0)
    .join('_')
}

function getProductLabel(product, nameField, idx) {
  if (nameField && product[nameField]) {
    const val = String(product[nameField])
    return val.length > 50 ? val.substring(0, 50) + '...' : val
  }
  // Try to find any text field
  for (const key of Object.keys(product)) {
    const val = product[key]
    if (val !== null && val !== undefined && typeof val === 'string' && val.trim().length > 0) {
      const trimmed = val.trim()
      return trimmed.length > 50 ? trimmed.substring(0, 50) + '...' : trimmed
    }
  }
  return `Prodotto ${idx + 1}`
}

export default function NomiImmagini() {
  const { state, dispatch } = useCatalog()
  const catalogNames = Object.keys(state.catalogs || {})
  const [selectedCatalog, setSelectedCatalog] = useState('')
  const [selectedProductIdx, setSelectedProductIdx] = useState('')
  const [method, setMethod] = useState('with_description')
  const [copied, setCopied] = useState(false)
  const [showValidation, setShowValidation] = useState(false)
  const [mismatches, setMismatches] = useState([])

  const catalog = selectedCatalog ? state.catalogs[selectedCatalog] : null
  const products = catalog ? catalog.data : []
  const selectedProduct = selectedProductIdx !== '' ? products[parseInt(selectedProductIdx)] : null

  const nameField = useMemo(() => findField(products, ['name', 'nome', 'prodotto', 'product', 'title', 'titolo', 'descrizione', 'description', 'denominazione']), [products])
  const descField = useMemo(() => findField(products, ['description', 'descrizione', 'dettagli', 'details', 'info', 'abstract', 'summary']), [products])
  const imageField = useMemo(() => findField(products, ['image', 'immagine', 'img', 'foto', 'photo', 'thumbnail', 'cover', 'image_url', 'immagine_url', 'img_url']), [products])

  const generatedName = useMemo(() => {
    if (!selectedProduct || !nameField) return ''
    return generateImageName(selectedProduct, method, nameField, descField)
  }, [selectedProduct, method, nameField, descField])

  const handleCopy = useCallback(() => {
    if (!generatedName) return
    navigator.clipboard.writeText(generatedName)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [generatedName])

  const handleApply = useCallback(() => {
    if (!selectedProduct || !imageField || !generatedName) return
    if (!confirm(`Applicare il nome "${generatedName}" al campo immagine del prodotto?`)) return

    const rowIdx = parseInt(selectedProductIdx)
    dispatch({
      type: 'UPDATE_ROW',
      payload: {
        catalogName: selectedCatalog,
        rowIndex: rowIdx,
        field: imageField,
        value: generatedName,
      }
    })
  }, [selectedProduct, selectedProductIdx, selectedCatalog, imageField, generatedName, dispatch])

  const handleValidate = useCallback(() => {
    if (!catalog || !nameField || !imageField) return

    const results = []
    catalog.data.forEach((product, idx) => {
      const generated = generateImageName(product, method, nameField, descField)
      const current = product[imageField] || ''
      if (generated && generated !== current) {
        results.push({ index: idx, product, generated, current })
      }
    })
    setMismatches(results)
    setShowValidation(true)
  }, [catalog, method, nameField, descField, imageField])

  const handleApplyCorrections = useCallback(() => {
    if (!catalog || !imageField || mismatches.length === 0) return
    if (!confirm(`Applicare le correzioni a ${mismatches.length} prodotti?`)) return

    mismatches.forEach(m => {
      dispatch({
        type: 'UPDATE_ROW',
        payload: {
          catalogName: selectedCatalog,
          rowIndex: m.index,
          field: imageField,
          value: m.generated,
        }
      })
    })
    setMismatches([])
    setShowValidation(false)
  }, [catalog, selectedCatalog, imageField, mismatches, dispatch])

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Nomi Immagini
        </h1>
      </div>

      <div style={{ padding: 12 }}>
        {/* Selezione */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header"><span>Selezione</span></div>
          <div className="wp-metabox-body">
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Catalogo</label>
                <SearchableSelect
                  value={selectedCatalog}
                  onChange={(val) => { setSelectedCatalog(val); setSelectedProductIdx(''); setShowValidation(false); setMismatches([]) }}
                  placeholder="-- Seleziona catalogo --"
                  options={catalogNames.map(name => ({
                    value: name,
                    label: `${name} (${(state.catalogs[name].data || []).length} prodotti)`,
                  }))}
                />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Prodotto</label>
                <SearchableSelect
                  value={selectedProductIdx}
                  onChange={setSelectedProductIdx}
                  placeholder="-- Seleziona prodotto --"
                  disabled={!selectedCatalog}
                  options={products.map((p, idx) => ({
                    value: String(idx),
                    label: getProductLabel(p, nameField, idx),
                  }))}
                />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Metodo di generazione</label>
                <select
                  className="wp-select"
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="with_description">Con descrizione (titolo + descrizione)</option>
                  <option value="without_description">Senza descrizione (solo titolo)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Risultato */}
        {selectedProduct && (
          <div className="wp-metabox" style={{ marginBottom: 12 }}>
            <div className="wp-metabox-header"><span>Risultato</span></div>
            <div className="wp-metabox-body">
              <div style={{ marginBottom: 8 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Nome generato</label>
                <div style={{
                  background: '#1a1a2e',
                  border: '1px solid #0a0a15',
                  borderRadius: 3,
                  padding: '12px 16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 14,
                  color: '#8ab4d0',
                  userSelect: 'none',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)',
                  wordBreak: 'break-all',
                  minHeight: 44,
                  display: 'flex',
                  alignItems: 'center',
                }}>
                  {generatedName || 'Nessun nome generato'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="wp-button wp-button-primary"
                  onClick={handleCopy}
                  disabled={!generatedName}
                  style={{ opacity: generatedName ? 1 : 0.5 }}
                >
                  {copied ? 'Copiato!' : 'Copia nome'}
                </button>
                <button
                  className="wp-button"
                  onClick={handleApply}
                  disabled={!generatedName || !imageField}
                  style={{ opacity: generatedName && imageField ? 1 : 0.5 }}
                >
                  Applica al prodotto
                </button>
                {!imageField && (
                  <span style={{ fontSize: 11, color: '#999', alignSelf: 'center' }}>
                    Campo immagine non trovato nel catalogo
                  </span>
                )}
              </div>
              {selectedProduct && imageField && (
                <div style={{ marginTop: 8, fontSize: 11, color: '#666' }}>
                  <strong>Valore attuale:</strong>{' '}
                  <code style={{ background: '#f5f5f5', padding: '2px 6px', borderRadius: 3 }}>
                    {selectedProduct[imageField] || '(vuoto)'}
                  </code>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Validazione */}
        {selectedCatalog && catalog && (
          <div className="wp-metabox">
            <div className="wp-metabox-header">
              <span>Controllo corrispondenza</span>
              <button
                className="wp-button wp-button-primary"
                onClick={handleValidate}
                style={{ fontSize: 11, height: 22, padding: '0 10px' }}
              >
                Controlla
              </button>
            </div>
            <div className="wp-metabox-body">
              {!showValidation ? (
                <p style={{ fontSize: 12, color: '#666' }}>
                  Verifica la corrispondenza tra i nomi generati e i campi immagine attuali per tutti i prodotti del catalogo.
                </p>
              ) : mismatches.length === 0 ? (
                <div style={{ padding: 12, background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 4, fontSize: 12, color: '#166534' }}>
                  Tutti i nomi immagine corrispondono ai parametri di generazione.
                </div>
              ) : (
                <div>
                  <div style={{ marginBottom: 8, fontSize: 12, color: '#9b2c2c', fontWeight: 600 }}>
                    {mismatches.length} prodotti con nomi non corrispondenti:
                  </div>
                  <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: 12 }}>
                    <table className="wp-table" style={{ width: '100%' }}>
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}>#</th>
                          <th>Prodotto</th>
                          <th>Attuale</th>
                          <th>Generato</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mismatches.map((m, idx) => (
                          <tr key={idx} className={idx % 2 === 1 ? 'alternate' : ''}>
                            <td style={{ fontSize: 11, color: '#555' }}>{m.index + 1}</td>
                            <td style={{ fontSize: 12 }}>{m.product[nameField] || `Prodotto ${m.index + 1}`}</td>
                            <td>
                              <code style={{ fontSize: 10, background: '#fef2f2', padding: '2px 4px', borderRadius: 2, color: '#991b1b' }}>
                                {m.current || '(vuoto)'}
                              </code>
                            </td>
                            <td>
                              <code style={{ fontSize: 10, background: '#f0fdf4', padding: '2px 4px', borderRadius: 2, color: '#166534' }}>
                                {m.generated}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="wp-button wp-button-delete"
                      onClick={handleApplyCorrections}
                    >
                      Applica correzioni ({mismatches.length})
                    </button>
                    <button
                      className="wp-button"
                      onClick={() => { setShowValidation(false); setMismatches([]) }}
                    >
                      Annulla
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
