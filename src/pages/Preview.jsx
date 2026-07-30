import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'
import SearchableSelect from '../components/SearchableSelect'

function findImageField(data) {
  if (!data || data.length === 0) return null
  const row = data[0]
  const candidates = ['image', 'immagine', 'img', 'foto', 'photo', 'thumbnail', 'cover', 'image_url', 'immagine_url', 'img_url']
  for (const key of candidates) {
    if (row[key] !== undefined) return key
  }
  return null
}

function findPriceField(data) {
  if (!data || data.length === 0) return null
  const row = data[0]
  const candidates = ['price', 'prezzo', 'Price', 'Prezzo', 'prezzo_finale', 'prezzo_finale_ivato', 'costo', 'importo']
  for (const key of candidates) {
    if (row[key] !== undefined) return key
  }
  return Object.keys(row).find(k => {
    const v = row[k]
    return typeof v === 'string' && /^[\d.,]+$/.test(v.trim())
  })
}

function findNameField(data) {
  if (!data || data.length === 0) return null
  const row = data[0]
  const candidates = ['name', 'nome', 'prodotto', 'product', 'title', 'titolo', 'descrizione', 'description', 'denominazione']
  for (const key of candidates) {
    if (row[key] !== undefined) return key
  }
  return Object.keys(row)[0]
}

function findDescriptionField(data) {
  if (!data || data.length === 0) return null
  const row = data[0]
  const candidates = ['description', 'descrizione', 'dettagli', 'details', 'info', 'abstract', 'summary']
  for (const key of candidates) {
    if (row[key] !== undefined) return key
  }
  return null
}

function formatPrice(val) {
  if (!val) return '--'
  const num = parseFloat(String(val).replace(/[^0-9.,]/g, '').replace(',', '.'))
  if (isNaN(num)) return val
  return '\u20AC ' + num.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function Preview() {
  const { state } = useCatalog()
  const [searchParams] = useSearchParams()
  const catalogNames = Object.keys(state.catalogs || {})
  const [selectedCatalog, setSelectedCatalog] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [viewMode, setViewMode] = useState('grid')
  const [excludeColumns, setExcludeColumns] = useState([])

  // Read catalog from URL params
  useEffect(() => {
    const catalogParam = searchParams.get('catalog')
    if (catalogParam && state.catalogs[catalogParam]) {
      setSelectedCatalog(catalogParam)
    }
  }, [searchParams, state.catalogs])

  const catalog = selectedCatalog ? state.catalogs[selectedCatalog] : null
  const data = catalog ? catalog.data : []

  // Get all column names (exclude _id)
  const allColumns = useMemo(() => {
    if (!data.length) return []
    return Object.keys(data[0]).filter(k => k !== '_id')
  }, [data])

  const imageField = useMemo(() => findImageField(data), [data])
  const priceField = useMemo(() => findPriceField(data), [data])
  const nameField = useMemo(() => findNameField(data), [data])
  const descField = useMemo(() => findDescriptionField(data), [data])

  const toggleExcludeColumn = (col) => {
    setExcludeColumns(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    )
  }

  const filteredData = useMemo(() => {
    let result = [...data]

    // Exclude products with missing data in selected columns
    if (excludeColumns.length > 0) {
      result = result.filter(row =>
        excludeColumns.every(col => {
          const val = row[col]
          return val !== null && val !== undefined && String(val).trim() !== ''
        })
      )
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter(row =>
        Object.values(row).some(val =>
          val !== null && val !== undefined && String(val).toLowerCase().includes(q)
        )
      )
    }

    if (sortBy === 'name' && nameField) {
      result.sort((a, b) => (a[nameField] || '').localeCompare(b[nameField] || ''))
    } else if (sortBy === 'price' && priceField) {
      result.sort((a, b) => {
        const pa = parseFloat(String(a[priceField] || '0').replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
        const pb = parseFloat(String(b[priceField] || '0').replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
        return pa - pb
      })
    } else if (sortBy === 'price-desc' && priceField) {
      result.sort((a, b) => {
        const pa = parseFloat(String(a[priceField] || '0').replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
        const pb = parseFloat(String(b[priceField] || '0').replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
        return pb - pa
      })
    }

    return result
  }, [data, searchQuery, sortBy, nameField, priceField, excludeColumns])

  const catalogOptions = catalogNames.map(name => ({
    value: name,
    label: `${name} (${state.catalogs[name].data.length} prodotti)`,
  }))

  // Get extra columns for list view (exclude _id)
  const extraColumns = useMemo(() => {
    if (!data.length || !nameField) return []
    const exclude = [nameField, descField, priceField, imageField, '_id'].filter(Boolean)
    return Object.keys(data[0]).filter(k => !exclude.includes(k)).slice(0, 3)
  }, [data, nameField, descField, priceField, imageField])

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Preview Catalogo
        </h1>
      </div>

      <div style={{ padding: 12 }}>
        {/* Controls */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header"><span>Seleziona Catalogo</span></div>
          <div className="wp-metabox-body">
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Catalogo</label>
                <SearchableSelect
                  value={selectedCatalog}
                  onChange={setSelectedCatalog}
                  placeholder="-- Seleziona catalogo --"
                  options={catalogOptions}
                />
              </div>
              <div style={{ flex: 1, minWidth: 150 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Cerca</label>
                <input
                  className="wp-input"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Cerca prodotti..."
                  disabled={!selectedCatalog}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ minWidth: 120 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Ordina per</label>
                <select
                  className="wp-select"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  disabled={!selectedCatalog}
                >
                  <option value="name">Nome A-Z</option>
                  <option value="price">Prezzo crescente</option>
                  <option value="price-desc">Prezzo decrescente</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  className={`wp-button ${viewMode === 'grid' ? 'wp-button-primary' : ''}`}
                  onClick={() => setViewMode('grid')}
                  style={{ fontSize: 11, height: 30 }}
                >
                  Griglia
                </button>
                <button
                  className={`wp-button ${viewMode === 'list' ? 'wp-button-primary' : ''}`}
                  onClick={() => setViewMode('list')}
                  style={{ fontSize: 11, height: 30 }}
                >
                  Lista
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        {selectedCatalog && (
          <div className="wp-screen-meta" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555', flexWrap: 'wrap' }}>
              <span>Catalogo: <strong style={{ color: '#333' }}>{selectedCatalog}</strong></span>
              <span style={{ color: '#ccc' }}>|</span>
              <span>{filteredData.length} prodotti</span>
              {excludeColumns.length > 0 && (
                <>
                  <span style={{ color: '#ccc' }}>|</span>
                  <span style={{ color: '#9b2c2c' }}>Esclusi {data.length - filteredData.length} prodotti incompleti</span>
                </>
              )}
              {searchQuery && (
                <>
                  <span style={{ color: '#ccc' }}>|</span>
                  <span style={{ color: '#21759b' }}>Risultati per &quot;{searchQuery}&quot;</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Filters */}
        {selectedCatalog && allColumns.length > 0 && (
          <div className="wp-metabox" style={{ marginBottom: 12 }}>
            <div className="wp-metabox-header">
              <span>Filtri - Escludi prodotti incompleti</span>
              {excludeColumns.length > 0 && (
                <button
                  className="wp-button-link"
                  onClick={() => setExcludeColumns([])}
                  style={{ fontSize: 11, color: '#9b2c2c' }}
                >
                  Resetta filtri
                </button>
              )}
            </div>
            <div className="wp-metabox-body">
              <p style={{ fontSize: 11, color: '#666', marginBottom: 8 }}>
                Seleziona le colonne da cui escludere i prodotti con dati mancanti:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {allColumns.map(col => (
                  <label
                    key={col}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '4px 8px',
                      fontSize: 11,
                      border: `1px solid ${excludeColumns.includes(col) ? '#9b2c2c' : '#ccc'}`,
                      borderRadius: 3,
                      cursor: 'pointer',
                      background: excludeColumns.includes(col) ? '#fef2f2' : '#fff',
                      color: excludeColumns.includes(col) ? '#9b2c2c' : '#333',
                    }}
                  >
                    <input
                      type="checkbox"
                      className="wp-checkbox"
                      checked={excludeColumns.includes(col)}
                      onChange={() => toggleExcludeColumn(col)}
                      style={{ margin: 0 }}
                    />
                    {col}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Products */}
        {!selectedCatalog ? (
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 60 }}>
              <i className="dashicons dashicons-portfolio" style={{ fontSize: 48, color: '#ccc', marginBottom: 12, display: 'block' }} />
              <p style={{ fontSize: 13, color: '#888' }}>Seleziona un catalogo per visualizzare i prodotti</p>
            </div>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ fontSize: 12, color: '#888' }}>Nessun prodotto trovato</p>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 16,
          }}>
            {filteredData.map((product, idx) => (
              <div
                key={idx}
                style={{
                  background: '#fff',
                  border: '1px solid #dfdfdf',
                  borderRadius: 4,
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
              >
                {/* Image */}
                <div style={{
                  height: 180,
                  background: '#f5f5f5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottom: '1px solid #eee',
                  overflow: 'hidden',
                }}>
                  {imageField && product[imageField] ? (
                    <img
                      src={product[imageField]}
                      alt={product[nameField] || ''}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                    />
                  ) : null}
                  <div style={{
                    display: imageField && product[imageField] ? 'none' : 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ccc',
                  }}>
                    <i className="dashicons dashicons-format-image" style={{ fontSize: 48 }} />
                  </div>
                </div>

                {/* Info */}
                <div style={{ padding: 12 }}>
                  <div style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#333',
                    marginBottom: 4,
                    lineHeight: 1.3,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {product[nameField] || `Prodotto ${idx + 1}`}
                  </div>
                  {descField && product[descField] && (
                    <div style={{
                      fontSize: 11,
                      color: '#666',
                      marginBottom: 8,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.4,
                    }}>
                      {product[descField]}
                    </div>
                  )}
                  <div style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#21759b',
                  }}>
                    {formatPrice(product[priceField])}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ padding: 0 }}>
              <table className="wp-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>#</th>
                    {imageField && <th style={{ width: 60 }}>Img</th>}
                    <th>Nome</th>
                    {descField && <th>Descrizione</th>}
                    {priceField && <th style={{ width: 100 }}>Prezzo</th>}
                    {extraColumns.map(key => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((product, idx) => (
                    <tr key={idx} className={idx % 2 === 1 ? 'alternate' : ''}>
                      <td style={{ fontSize: 11, color: '#555' }}>{idx + 1}</td>
                      {imageField && (
                        <td>
                          {product[imageField] ? (
                            <img src={product[imageField]} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 2 }} />
                          ) : (
                            <i className="dashicons dashicons-format-image" style={{ color: '#ccc', fontSize: 24 }} />
                          )}
                        </td>
                      )}
                      <td style={{ fontWeight: 600 }}>{product[nameField] || `Prodotto ${idx + 1}`}</td>
                      {descField && (
                        <td style={{ fontSize: 11, color: '#666', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {product[descField] || '--'}
                        </td>
                      )}
                      {priceField && (
                        <td style={{ fontWeight: 600, color: '#21759b' }}>{formatPrice(product[priceField])}</td>
                      )}
                      {extraColumns.map(key => (
                        <td key={key} style={{ fontSize: 11, color: '#555', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {product[key] || '--'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
