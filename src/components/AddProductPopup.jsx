import { useState, useEffect } from 'react'

export default function AddProductPopup({ catalogName, onClose, onAddProduct }) {
  const [productData, setProductData] = useState({})
  const [columns, setColumns] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  console.log('AddProductPopup rendered for catalog:', catalogName)

  useEffect(() => {
    const loadCatalogStructure = () => {
      try {
        // Get catalog data from localStorage
        const catalogDataRaw = localStorage.getItem('catalog_editor_data')
        if (!catalogDataRaw) {
          setError('Nessun catalogo trovato')
          setIsLoading(false)
          return
        }

        let catalogData = {}
        try {
          catalogData = JSON.parse(catalogDataRaw) || {}
        } catch (parseError) {
          console.error('Errore nel parsing dei dati del catalogo:', parseError)
          setError('Errore nel caricamento dei dati del catalogo')
          setIsLoading(false)
          return
        }

        const catalogs = catalogData.catalogs || {}

        // Case-insensitive catalog lookup
        const catalogKey = Object.keys(catalogs).find(key =>
          key.toLowerCase() === catalogName.toLowerCase()
        )
        const catalog = catalogKey ? catalogs[catalogKey] : null

        if (!catalog || !catalog.data || !Array.isArray(catalog.data) || catalog.data.length === 0) {
          setError('Il catalogo è vuoto o non ha una struttura valida')
          setIsLoading(false)
          return
        }

        // Get columns from the first row
        const catalogColumns = Object.keys(catalog.data[0])
        setColumns(catalogColumns)

        // Initialize product data with empty values for each column
        const initialProductData = {}
        catalogColumns.forEach(col => {
          initialProductData[col] = ''
        })
        setProductData(initialProductData)

        setIsLoading(false)
      } catch (error) {
        console.error('Errore nel caricamento della struttura del catalogo:', error)
        setError('Errore nel caricamento della struttura del catalogo')
        setIsLoading(false)
      }
    }

    loadCatalogStructure()
  }, [catalogName])

  const handleInputChange = (columnName, value) => {
    setProductData(prev => ({
      ...prev,
      [columnName]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onAddProduct(productData)
  }

  if (isLoading) {
    return (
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
        width: 500,
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
          borderRadius: '6px 6px 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Aggiungi Prodotto</span>
        </div>
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="dashicons dashicons-update" style={{ animation: 'spin 1s linear infinite', fontSize: 24, marginRight: 8 }}></div>
          <span>Caricamento in corso...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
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
        width: 500,
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
          borderRadius: '6px 6px 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Aggiungi Prodotto</span>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 18,
              color: '#888',
              padding: 0,
              lineHeight: 1,
            }}
          >
            x
          </button>
        </div>
        <div style={{ padding: 24, textAlign: 'center' }}>
          <div className="dashicons dashicons-warning" style={{ fontSize: 32, color: '#d83c38', marginBottom: 12 }}></div>
          <p style={{ color: '#555', marginBottom: 16 }}>{error}</p>
          <button className="wp-button wp-button-primary" onClick={onClose}>
            Chiudi
          </button>
        </div>
      </div>
    )
  }

  return (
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
      width: 600,
      maxWidth: '90vw',
      maxHeight: '80vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid #e0e0e0',
        background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
        borderRadius: '6px 6px 0 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Aggiungi Nuovo Prodotto</span>
        <button
          onClick={onClose}
          title="Chiudi"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 18,
            color: '#888',
            padding: 0,
            lineHeight: 1,
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          x
        </button>
      </div>

      <div style={{
        padding: 16,
        overflowY: 'auto',
        flex: 1,
        minHeight: 200
      }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{
            padding: 12,
            background: '#fff8f0',
            borderRadius: 4,
            border: '1px solid #ffd78c',
            marginBottom: 16
          }}>
            <p style={{ fontSize: 11, color: '#886600', margin: 0 }}>
              <strong>Istruzioni:</strong> Compila i campi sottostanti con le informazioni del nuovo prodotto.
              Tutti i campi corrispondono alle colonne del tuo catalogo.
            </p>
          </div>

          {columns.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', padding: 24 }}>
              Nessuna colonna disponibile per questo catalogo.
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
              {columns.map((column, index) => (
                <div key={column} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label htmlFor={`field-${column}`} style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#555',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {column}
                  </label>
                  <input
                    type="text"
                    id={`field-${column}`}
                    value={productData[column] || ''}
                    onChange={(e) => handleInputChange(column, e.target.value)}
                    className="wp-input"
                    style={{ width: '100%' }}
                    placeholder={`Inserisci ${column.toLowerCase()}`}
                  />
                </div>
              ))}
            </div>
          )}

          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            marginTop: 'auto',
            paddingTop: 16
          }}>
            <button
              type="button"
              className="wp-button"
              onClick={onClose}
              style={{ minWidth: 80 }}
            >
              Annulla
            </button>
            <button
              type="submit"
              className="wp-button wp-button-primary"
              disabled={columns.length > 0 && columns.every(col => !productData[col]?.trim())}
              style={{ minWidth: 120 }}
            >
              Aggiungi Prodotto
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}