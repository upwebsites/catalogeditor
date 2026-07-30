import { useState } from 'react'
import { useCatalog } from '../store/catalogStore'
import { useNavigate } from 'react-router-dom'
import AddProductPopup from './AddProductPopup'

export default function Toolbar({ catalogName }) {
  const { dispatch } = useCatalog()
  const navigate = useNavigate()
  const [showNotes, setShowNotes] = useState(false)
  const [notesContent, setNotesContent] = useState('')
  const [showAddProductPopup, setShowAddProductPopup] = useState(false)

  const handleAddProduct = (productData) => {
    if (productData && !productData._reactName) {
      // Add the product with the provided data (only if it's actual product data, not a React event)
      console.log('Adding product with data:', productData)
      dispatch({
        type: 'ADD_ROW',
        payload: {
          catalogName,
          rowData: productData
        }
      })
      setShowAddProductPopup(false)
    } else {
      // Show the popup to collect product data
      console.log('Opening AddProductPopup for catalog:', catalogName)
      setShowAddProductPopup(true)
    }
  }

  const handleRemoveProduct = () => {
    // This will be handled by the existing delete functionality
    alert('Seleziona i prodotti da rimuovere dalla tabella')
  }

  const handleEditProduct = () => {
    // This will be handled by the existing double-click functionality
    alert('Fai doppio click su un prodotto per modificarlo')
  }

  const [showAddColumn, setShowAddColumn] = useState(false)
  const [newColumnName, setNewColumnName] = useState('')

  const handleAddColumn = () => {
    setShowAddColumn(true)
  }

  const handleConfirmAddColumn = () => {
    if (newColumnName.trim()) {
      dispatch({
        type: 'ADD_COLUMN',
        payload: {
          catalogName,
          columnName: newColumnName.trim()
        }
      })
      setNewColumnName('')
      setShowAddColumn(false)
    }
  }

  const [showColumnRemoval, setShowColumnRemoval] = useState(false)
  const [selectedColumnToRemove, setSelectedColumnToRemove] = useState('')

  const handleRemoveColumn = () => {
    try {
      console.log('Debug: Checking catalog data for:', catalogName)

      // Get catalog data from the correct localStorage key
      const catalogDataRaw = localStorage.getItem('catalog_editor_data')
      console.log('Debug: Raw catalog data from localStorage:', catalogDataRaw)

      let catalogData = {}
      try {
        catalogData = JSON.parse(catalogDataRaw) || {}
      } catch (parseError) {
        console.error('Debug: Error parsing catalog data JSON:', parseError)
        alert(`Errore nel parsing dei dati del catalogo: ${parseError.message}`)
        return
      }

      // Extract catalogs from the correct nested structure
      const catalogs = catalogData.catalogs || {}
      console.log('Debug: Parsed catalogs object:', catalogs)
      console.log('Debug: Available catalog keys:', Object.keys(catalogs))

      // Case-insensitive catalog lookup
      const catalogKey = Object.keys(catalogs).find(key =>
        key.toLowerCase() === catalogName.toLowerCase()
      )
      const catalog = catalogKey ? catalogs[catalogKey] : null
      console.log('Debug: Found catalog:', catalog)
      console.log('Debug: Using catalog key:', catalogKey)

      if (!catalog) {
        console.log('Debug: Catalog not found')
        alert(`Catalog "${catalogName}" non trovato in localStorage. Cataloghi disponibili: ${Object.keys(catalogs).join(', ')}`)
        return
      }

      if (!catalog.data) {
        console.log('Debug: Catalog has no data property')
        alert(`Il catalogo "${catalogName}" non ha dati.`)
        return
      }

      if (!Array.isArray(catalog.data)) {
        console.log('Debug: Catalog data is not an array:', typeof catalog.data)
        alert(`Il catalogo "${catalogName}" ha dati nel formato sbagliato.`)
        return
      }

      if (catalog.data.length === 0) {
        console.log('Debug: Catalog data array is empty')
        alert(`Il catalogo "${catalogName}" è vuoto.`)
        return
      }

      const columns = Object.keys(catalog.data[0])
      console.log('Debug: Available columns:', columns)
      if (columns.length === 0) {
        alert(`Il catalogo "${catalogName}" non ha colonne.`)
        return
      }

      setShowColumnRemoval(true)
    } catch (error) {
      console.error('Errore nel caricamento del catalogo:', error)
      alert(`Errore nel caricamento dei dati del catalogo: ${error.message}`)
    }
  }

  const handleConfirmColumnRemoval = () => {
    if (selectedColumnToRemove) {
      dispatch({
        type: 'REMOVE_COLUMN',
        payload: {
          catalogName,
          columnName: selectedColumnToRemove
        }
      })
      setShowColumnRemoval(false)
      setSelectedColumnToRemove('')
    }
  }

  const [showColumnEdit, setShowColumnEdit] = useState(false)
  const [selectedColumnToEdit, setSelectedColumnToEdit] = useState('')
  const [renameColumnName, setRenameColumnName] = useState('')

  const handleEditColumn = () => {
    try {
      console.log('Debug: Checking catalog data for edit:', catalogName)

      // Get catalog data from the correct localStorage key
      const catalogDataRaw = localStorage.getItem('catalog_editor_data')
      let catalogData = {}
      try {
        catalogData = JSON.parse(catalogDataRaw) || {}
      } catch (parseError) {
        console.error('Debug: Error parsing catalog data JSON for edit:', parseError)
        alert(`Errore nel parsing dei dati del catalogo: ${parseError.message}`)
        return
      }

      // Extract catalogs from the correct nested structure
      const catalogs = catalogData.catalogs || {}

      // Case-insensitive catalog lookup
      const catalogKey = Object.keys(catalogs).find(key =>
        key.toLowerCase() === catalogName.toLowerCase()
      )
      const catalog = catalogKey ? catalogs[catalogKey] : null
      console.log('Debug: Found catalog for edit:', catalog)
      console.log('Debug: Using catalog key for edit:', catalogKey)

      if (!catalog) {
        console.log('Debug: Catalog not found for edit')
        alert(`Catalog "${catalogName}" non trovato in localStorage. Cataloghi disponibili: ${Object.keys(catalogs).join(', ')}`)
        return
      }

      if (!catalog.data) {
        console.log('Debug: Catalog has no data property for edit')
        alert(`Il catalogo "${catalogName}" non ha dati.`)
        return
      }

      if (!Array.isArray(catalog.data)) {
        console.log('Debug: Catalog data is not an array for edit:', typeof catalog.data)
        alert(`Il catalogo "${catalogName}" ha dati nel formato sbagliato.`)
        return
      }

      if (catalog.data.length === 0) {
        console.log('Debug: Catalog data array is empty for edit')
        alert(`Il catalogo "${catalogName}" è vuoto.`)
        return
      }

      const columns = Object.keys(catalog.data[0])
      console.log('Debug: Available columns for edit:', columns)
      if (columns.length === 0) {
        alert(`Il catalogo "${catalogName}" non ha colonne.`)
        return
      }

      setShowColumnEdit(true)
    } catch (error) {
      console.error('Errore nel caricamento del catalogo per modifica:', error)
      alert(`Errore nel caricamento dei dati del catalogo: ${error.message}`)
    }
  }

  const handleConfirmColumnEdit = () => {
    if (selectedColumnToEdit && renameColumnName.trim()) {
      dispatch({
        type: 'RENAME_COLUMN',
        payload: {
          catalogName,
          oldColumnName: selectedColumnToEdit,
          newColumnName: renameColumnName.trim()
        }
      })
      setShowColumnEdit(false)
      setSelectedColumnToEdit('')
      setRenameColumnName('')
    }
  }

  const handleSaveNotes = () => {
    dispatch({
      type: 'UPDATE_NOTES',
      payload: {
        catalogName,
        notes: notesContent
      }
    })
    setShowNotes(false)
  }

  const handleImageGeneration = () => {
    navigate('/nomi-immagini')
  }

  return (
    <div className="wp-toolbar" style={{
      marginBottom: 12
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={handleAddProduct}
            title="Aggiungi nuovo prodotto al catalogo"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #f79646 0%, #f47a20 100%)',
              color: 'white',
              border: '1px solid #c56a1a',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-plus" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Aggiungi Prodotto</span>
          </button>

          <button
            onClick={handleRemoveProduct}
            title="Rimuovi prodotti selezionati dal catalogo"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #d83c38 0%, #b81d1a 100%)',
              color: 'white',
              border: '1px solid #9a1a17',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-trash" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Rimuovi Prodotto</span>
          </button>

          <button
            onClick={handleEditProduct}
            title="Modifica prodotto esistente con doppio click"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #4a90d9 0%, #1a5fb4 100%)',
              color: 'white',
              border: '1px solid #1a4a8f',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-edit" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Modifica Prodotto</span>
          </button>

          <button
            onClick={handleAddColumn}
            title="Aggiungi nuova colonna alla tabella del catalogo"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #a4c237 0%, #8a9a2b 100%)',
              color: 'white',
              border: '1px solid #6b7a22',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-plus-alt" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Aggiungi Colonna</span>
          </button>

          <button
            onClick={handleRemoveColumn}
            title="Rimuovi colonna selezionata dalla tabella"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #f1c232 0%, #d9a41e 100%)',
              color: 'white',
              border: '1px solid #b38618',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-minus" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Rimuovi Colonna</span>
          </button>

          <button
            onClick={handleEditColumn}
            title="Rinomina colonna esistente della tabella"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #6b9fd2 0%, #4a7daa 100%)',
              color: 'white',
              border: '1px solid #3a6a9a',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-admin-generic" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Modifica Colonna</span>
          </button>

          <button
            onClick={() => setShowNotes(true)}
            title="Gestisci note e commenti del catalogo"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #e69138 0%, #d1771b 100%)',
              color: 'white',
              border: '1px solid #b16215',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-admin-post" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Gestisci Note</span>
          </button>

          <button
            onClick={handleImageGeneration}
            title="Genera immagini per i prodotti del catalogo"
            style={{
              width: 48,
              height: 48,
              padding: 0,
              background: 'linear-gradient(180deg, #8c6bb1 0%, #6b4a8b 100%)',
              color: 'white',
              border: '1px solid #5a3a7a',
              borderRadius: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 1px #fff, 0 1px 3px rgba(0,0,0,0.3)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <span className="dashicons dashicons-format-gallery" style={{ fontSize: 20, marginBottom: 2 }}></span>
            <span style={{ fontSize: 10, lineHeight: 1, textShadow: '0 1px 1px rgba(0,0,0,0.5)' }}>Genera Immagini</span>
          </button>
        </div>
      </div>

      {showNotes && (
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
            <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Note del Catalogo</span>
            <button
              onClick={() => setShowNotes(false)}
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
          <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
            <textarea
              value={notesContent}
              onChange={(e) => setNotesContent(e.target.value)}
              style={{
                width: '100%',
                height: 200,
                padding: 8,
                border: '1px solid #ddd',
                borderRadius: 4,
                fontFamily: 'inherit',
                fontSize: 13
              }}
              placeholder="Inserisci note che verranno salvate nel file JSON ma non lette dai parser dei siti web..."
            />
          </div>
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}>
            <button className="wp-button" onClick={() => setShowNotes(false)}>
              Annulla
            </button>
            <button className="wp-button wp-button-primary" onClick={handleSaveNotes}>
              Salva note
            </button>
          </div>
        </div>
      )}

      {showColumnRemoval && (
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
          width: 400,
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
            <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Rimuovi Colonna</span>
            <button
              onClick={() => setShowColumnRemoval(false)}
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
          <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
            <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>
              Seleziona la colonna da rimuovere:
            </p>
            <div style={{ marginBottom: 16, maxHeight: 200, overflowY: 'auto' }}>
              {(() => {
                try {
                  console.log('Debug: Rendering remove column modal for:', catalogName)

                  // Get catalog data from the correct localStorage key
                  const catalogDataRaw = localStorage.getItem('catalog_editor_data')
                  let catalogData = {}
                  try {
                    catalogData = JSON.parse(catalogDataRaw) || {}
                  } catch (parseError) {
                    console.error('Debug: Error parsing catalog data JSON in remove modal:', parseError)
                    return <p style={{ fontSize: 12, color: '#888' }}>Errore nel caricamento dei cataloghi</p>
                  }

                  const catalogs = catalogData.catalogs || {}

                  // Case-insensitive catalog lookup
                  const catalogKey = Object.keys(catalogs).find(key =>
                    key.toLowerCase() === catalogName.toLowerCase()
                  )
                  const catalog = catalogKey ? catalogs[catalogKey] : null
                  console.log('Debug: Found catalog in modal:', catalog)
                  console.log('Debug: Using catalog key in modal:', catalogKey)

                  if (!catalog) {
                    console.log('Debug: Catalog not found in modal')
                    return <p style={{ fontSize: 12, color: '#888' }}>Nessuna colonna disponibile</p>
                  }

                  if (!catalog.data || !Array.isArray(catalog.data) || catalog.data.length === 0) {
                    console.log('Debug: Catalog data issue in modal')
                    return <p style={{ fontSize: 12, color: '#888' }}>Nessuna colonna disponibile</p>
                  }

                  const columns = Object.keys(catalog.data[0])
                  console.log('Debug: Found columns for modal:', columns)
                  if (columns.length === 0) {
                    return <p style={{ fontSize: 12, color: '#888' }}>Nessuna colonna disponibile</p>
                  }

                  return columns.map(column => (
                    <label key={column} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '6px 8px',
                      marginBottom: 4,
                      background: selectedColumnToRemove === column ? '#eaf2fa' : 'transparent',
                      borderRadius: 4,
                      cursor: 'pointer',
                      border: '1px solid #e0e0e0'
                    }}>
                      <input
                        type="radio"
                        name="columnToRemove"
                        value={column}
                        checked={selectedColumnToRemove === column}
                        onChange={() => setSelectedColumnToRemove(column)}
                        style={{ marginRight: 8 }}
                      />
                      <span style={{ fontSize: 12 }}>{column}</span>
                    </label>
                  ))
                } catch (error) {
                  console.error('Errore nel rendering delle colonne:', error)
                  return <p style={{ fontSize: 12, color: '#888' }}>Errore nel caricamento delle colonne</p>
                }
              })()}
            </div>
            <div style={{ padding: 12, background: '#fff8f0', borderRadius: 4, border: '1px solid #ffd78c', marginBottom: 12 }}>
              <p style={{ fontSize: 11, color: '#886600', margin: 0 }}>
                <strong>Attenzione:</strong> Questa operazione non può essere annullata. Tutti i dati nella colonna verranno persi.
              </p>
            </div>
          </div>
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}>
            <button className="wp-button" onClick={() => setShowColumnRemoval(false)}>
              Annulla
            </button>
            <button
              className="wp-button wp-button-delete"
              onClick={handleConfirmColumnRemoval}
              disabled={!selectedColumnToRemove}
            >
              Rimuovi Colonna
            </button>
          </div>
        </div>
      )}

      {showColumnEdit && (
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
          width: 400,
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
            <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Rinomina Colonna</span>
            <button
              onClick={() => setShowColumnEdit(false)}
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
          <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
            <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>
              Seleziona la colonna da rinominare:
            </p>
            <div style={{ marginBottom: 16, maxHeight: 200, overflowY: 'auto' }}>
              {(() => {
                try {
                  console.log('Debug: Rendering edit column modal for:', catalogName)

                  // Get catalog data from the correct localStorage key
                  const catalogDataRaw = localStorage.getItem('catalog_editor_data')
                  let catalogData = {}
                  try {
                    catalogData = JSON.parse(catalogDataRaw) || {}
                  } catch (parseError) {
                    console.error('Debug: Error parsing catalog data JSON in edit modal:', parseError)
                    return <p style={{ fontSize: 12, color: '#888' }}>Errore nel caricamento dei cataloghi</p>
                  }

                  const catalogs = catalogData.catalogs || {}

                  // Case-insensitive catalog lookup
                  const catalogKey = Object.keys(catalogs).find(key =>
                    key.toLowerCase() === catalogName.toLowerCase()
                  )
                  const catalog = catalogKey ? catalogs[catalogKey] : null
                  console.log('Debug: Found catalog in edit modal:', catalog)
                  console.log('Debug: Using catalog key in edit modal:', catalogKey)

                  if (!catalog) {
                    console.log('Debug: Catalog not found in edit modal')
                    return <p style={{ fontSize: 12, color: '#888' }}>Nessuna colonna disponibile</p>
                  }

                  if (!catalog.data || !Array.isArray(catalog.data) || catalog.data.length === 0) {
                    console.log('Debug: Catalog data issue in edit modal')
                    return <p style={{ fontSize: 12, color: '#888' }}>Nessuna colonna disponibile</p>
                  }

                  const columns = Object.keys(catalog.data[0])
                  console.log('Debug: Found columns for edit modal:', columns)
                  if (columns.length === 0) {
                    return <p style={{ fontSize: 12, color: '#888' }}>Nessuna colonna disponibile</p>
                  }

                  return columns.map(column => (
                    <label key={column} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '6px 8px',
                      marginBottom: 4,
                      background: selectedColumnToEdit === column ? '#eaf2fa' : 'transparent',
                      borderRadius: 4,
                      cursor: 'pointer',
                      border: '1px solid #e0e0e0'
                    }}>
                      <input
                        type="radio"
                        name="columnToEdit"
                        value={column}
                        checked={selectedColumnToEdit === column}
                        onChange={() => setSelectedColumnToEdit(column)}
                        style={{ marginRight: 8 }}
                      />
                      <span style={{ fontSize: 12 }}>{column}</span>
                    </label>
                  ))
                } catch (error) {
                  console.error('Errore nel rendering delle colonne per modifica:', error)
                  return <p style={{ fontSize: 12, color: '#888' }}>Errore nel caricamento delle colonne</p>
                }
              })()}
            </div>
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="renameColumnName" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 600 }}>
                Nuovo nome colonna:
              </label>
              <input
                type="text"
                id="renameColumnName"
                value={renameColumnName}
                onChange={(e) => setRenameColumnName(e.target.value)}
                className="wp-input"
                placeholder="Inserisci il nuovo nome"
                style={{ width: '100%' }}
              />
            </div>
            <div style={{ padding: 12, background: '#f0f8ff', borderRadius: 4, border: '1px solid #b3d9ff', marginBottom: 12 }}>
              <p style={{ fontSize: 11, color: '#1a5f7a', margin: 0 }}>
                <strong>Nota:</strong> Tutti i dati nella colonna verranno mantenuti, solo il nome verrà cambiato.
              </p>
            </div>
          </div>
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}>
            <button className="wp-button" onClick={() => setShowColumnEdit(false)}>
              Annulla
            </button>
              <button
                className="wp-button wp-button-primary"
                onClick={handleConfirmColumnEdit}
                disabled={!selectedColumnToEdit || !renameColumnName.trim()}
              >
                Rinomina Colonna
              </button>
          </div>
        </div>
      )}

      {showAddColumn && (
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
          width: 400,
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
            <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Aggiungi Nuova Colonna</span>
            <button
              onClick={() => setShowAddColumn(false)}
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
              ×
            </button>
          </div>
          <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
            <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>
              Inserisci il nome della nuova colonna:
            </p>
            <div style={{ marginBottom: 16 }}>
              <input
                type="text"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                className="wp-input"
                placeholder="Nome della nuova colonna"
                style={{
                  width: '100%',
                  padding: 8,
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  fontFamily: 'inherit',
                  fontSize: 13
                }}
              />
            </div>
            <div style={{ padding: 12, background: '#f0f8ff', borderRadius: 4, border: '1px solid #b3d9ff', marginBottom: 12 }}>
              <p style={{ fontSize: 11, color: '#1a5f7a', margin: 0 }}>
                <strong>Nota:</strong> La nuova colonna verrà aggiunta a tutti i prodotti del catalogo con valori vuoti.
              </p>
            </div>
          </div>
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}>
            <button className="wp-button" onClick={() => setShowAddColumn(false)}>
              Annulla
            </button>
            <button
              className="wp-button wp-button-primary"
              onClick={handleConfirmAddColumn}
              disabled={!newColumnName.trim()}
            >
              Aggiungi Colonna
            </button>
          </div>
        </div>
      )}

      {showAddProductPopup && (
        <AddProductPopup
          catalogName={catalogName}
          onClose={() => setShowAddProductPopup(false)}
          onAddProduct={handleAddProduct}
        />
      )}
    </div>
  )
}