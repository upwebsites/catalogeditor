import { useCatalog } from '../store/catalogStore'
import { useNavigate } from 'react-router-dom'
import DatePicker from './DatePicker'
import SearchableSelect from './SearchableSelect'

export default function RightPanel({ theme }) {
  const { state, dispatch } = useCatalog()
  const navigate = useNavigate()
  const active = state.activeCatalog ? state.catalogs[state.activeCatalog] : null
  const totalProducts = active ? active.data.length : 0

  const handleSaveDraft = () => {
    if (!active) return

    // Remove _id field from saved data
    const cleanData = active.data.map(({ _id, ...rest }) => rest)

    // Save catalog data to localStorage
    const catalogData = {
      _editorMeta: {
        createdAt: active.createdAt,
        versionNumber: active.versionNumber,
        versionDescription: active.versionDescription,
        referenceDate: active.referenceDate,
      },
      data: cleanData,
      name: active.name,
      format: active.format,
      azienda: active.azienda,
      lastSaved: new Date().toISOString()
    }

    // Store in localStorage
    localStorage.setItem(`catalog_${state.activeCatalog}`, JSON.stringify(catalogData))

    // Show success feedback
    alert('Modifiche salvate localmente con successo!')
  }

  const handleDownloadDraft = () => {
    if (!active) return
    // Remove _id field from downloaded data
    const cleanData = active.data.map(({ _id, ...rest }) => rest)
    const exportData = {
      _editorMeta: {
        createdAt: active.createdAt,
        versionNumber: active.versionNumber,
        versionDescription: active.versionDescription,
        referenceDate: active.referenceDate,
      },
      data: cleanData,
    }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${active.name}_draft.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExportPreview = () => {
    if (!active) return
    // Remove _id field from preview data
    const cleanData = active.data.map(({ _id, ...rest }) => rest)
    const preview = {
      catalog: active.name,
      format: active.format,
      azienda: active.azienda,
      products: cleanData
    }
    const blob = new Blob([JSON.stringify(preview, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${active.name}_preview.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const asideBg = '#f1f1f1'
  const asideBorder = '#ccc'

  return (
    <aside style={{
      width: 260,
      minWidth: 260,
      background: asideBg,
      borderLeft: `1px solid ${asideBorder}`,
      overflowY: 'auto',
      flexShrink: 0,
      padding: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
    }}>
      {/* File */}
      <div className="wp-metabox">
        <div className="wp-metabox-header">
          <span>File</span>
        </div>
        <div className="wp-metabox-body">

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button className="wp-button wp-button-primary" style={{ justifyContent: 'center' }} onClick={handleSaveDraft}>
              Salva Bozza
            </button>
            <button
              className="wp-button"
              style={{ justifyContent: 'center' }}
              onClick={handleDownloadDraft}
            >
              Download
            </button>
            <button
              className="wp-button"
              style={{ justifyContent: 'center' }}
              onClick={() => navigate(`/preview?catalog=${encodeURIComponent(state.activeCatalog || '')}`)}
            >
              Preview
            </button>
          </div>

        </div>
      </div>

      {/* Format */}
      <div className="wp-metabox">
        <div className="wp-metabox-header">
          <span>Formato</span>
        </div>
        <div className="wp-metabox-body">
          <div style={{ marginBottom: 8 }}>
            <span className="wp-badge wp-badge-primary">
              Parser: {active ? active.format.toUpperCase() : 'ARRAY'}
            </span>
          </div>
          <div style={{ fontSize: 12, color: '#333', marginBottom: 8 }}>
            <strong>Prodotti:</strong> {totalProducts}
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Versione:</label>
            <input
              type="text"
              className="wp-input"
              placeholder="1.0.0"
              value={active?.versionNumber || ''}
              onChange={(e) => {
                if (state.activeCatalog) {
                  dispatch({
                    type: 'SET_VERSION',
                    payload: {
                      catalogName: state.activeCatalog,
                      versionNumber: e.target.value,
                      versionDescription: active?.versionDescription || '',
                    }
                  })
                }
              }}
              style={{ marginBottom: 6 }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Descrizione versione:</label>
            <textarea
              className="wp-input"
              placeholder="Descrizione della versione..."
              rows={2}
              value={active?.versionDescription || ''}
              onChange={(e) => {
                if (state.activeCatalog) {
                  dispatch({
                    type: 'SET_VERSION',
                    payload: {
                      catalogName: state.activeCatalog,
                      versionNumber: active?.versionNumber || '1.0.0',
                      versionDescription: e.target.value,
                    }
                  })
                }
              }}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Data di riferimento:</label>
            <DatePicker
              value={active?.referenceDate || ''}
              onChange={(dateStr) => {
                if (state.activeCatalog) {
                  dispatch({
                    type: 'SET_REFERENCE_DATE',
                    payload: { catalogName: state.activeCatalog, referenceDate: dateStr }
                  })
                }
              }}
            />
          </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Azienda:</label>
              <SearchableSelect
                value={active?.azienda || ''}
                onChange={(val) => {
                  if (state.activeCatalog) {
                    dispatch({ type: 'SET_AZIENDA', payload: { catalogName: state.activeCatalog, azienda: val } })
                  }
                }}
                placeholder="-- Nessuna --"
                options={state.aziende.map(a => ({ value: a, label: a }))}
              />
            </div>
            <div style={{ marginTop: 8 }}>
              <button
                className="wp-button wp-button-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  if (state.activeCatalog && active) {
                    // Save catalog information locally
                    const catalogInfo = {
                      name: active.name,
                      format: active.format,
                      versionNumber: active.versionNumber,
                      versionDescription: active.versionDescription,
                      referenceDate: active.referenceDate,
                      azienda: active.azienda,
                      productsCount: active.data.length,
                      lastUpdated: new Date().toISOString()
                    }

                    // Store in localStorage for persistence
                    localStorage.setItem(`catalogInfo_${state.activeCatalog}`, JSON.stringify(catalogInfo))

                    // Show success feedback
                    alert('Informazioni salvate localmente con successo!')
                  }
                }}
              >
                Salva informazioni
              </button>
            </div>
        </div>
      </div>
    </aside>
  )
}
