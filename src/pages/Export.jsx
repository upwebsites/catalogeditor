import { useState } from 'react'
import { useCatalog } from '../store/catalogStore'

export default function Export() {
  const { state } = useCatalog()
  const catalogNames = Object.keys(state.catalogs)
  const [selected, setSelected] = useState({})
  const [exported, setExported] = useState(false)

  const toggleSelect = (name) => {
    setSelected(prev => ({ ...prev, [name]: !prev[name] }))
  }

  const selectAll = () => {
    const allSelected = catalogNames.every(n => selected[n])
    if (allSelected) {
      setSelected({})
    } else {
      const next = {}
      catalogNames.forEach(n => { next[n] = true })
      setSelected(next)
    }
  }

  const selectedCount = Object.values(selected).filter(Boolean).length

  const handleExport = () => {
    const toExport = catalogNames.filter(n => selected[n])
    if (toExport.length === 0) return

    toExport.forEach(name => {
      const cat = state.catalogs[name]
      // Remove _id field from exported data
      const cleanData = cat.data.map(({ _id, ...rest }) => rest)
      const exportData = {
        _editorMeta: {
          createdAt: cat.createdAt,
          versionNumber: cat.versionNumber,
          versionDescription: cat.versionDescription,
          referenceDate: cat.referenceDate,
        },
        data: cleanData,
      }
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${name}.json`
      a.click()
      URL.revokeObjectURL(url)
    })

    setExported(true)
    setTimeout(() => setExported(false), 2000)
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>Esporta JSON</h1>
      </div>

      <div style={{ padding: 12 }}>
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Seleziona i cataloghi da esportare</span>
            {catalogNames.length > 0 && (
              <button
                className="wp-button-link"
                onClick={selectAll}
                style={{ fontSize: 11 }}
              >
                {catalogNames.every(n => selected[n]) ? 'Deseleziona tutti' : 'Seleziona tutti'}
              </button>
            )}
          </div>
          <div className="wp-metabox-body" style={{ padding: 0 }}>
            {catalogNames.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 12 }}>
                Nessun catalogo disponibile. Importa prima un file JSON.
              </div>
            ) : (
              <table className="wp-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        className="wp-checkbox"
                        checked={catalogNames.length > 0 && catalogNames.every(n => selected[n])}
                        onChange={selectAll}
                      />
                    </th>
                    <th style={{ width: '30%' }}>Nome</th>
                    <th style={{ width: '10%' }}>Prodotti</th>
                    <th style={{ width: '10%' }}>Formato</th>
                    <th style={{ width: '15%' }}>Creazione</th>
                    <th style={{ width: '10%' }}>Versione</th>
                    <th style={{ width: '15%' }}>Azienda</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogNames.map((name, idx) => {
                    const cat = state.catalogs[name]
                    return (
                      <tr
                        key={name}
                        onClick={() => toggleSelect(name)}
                        style={{ cursor: 'pointer' }}
                        className={selected[name] ? 'selected' : ''}
                      >
                        <td>
                          <input
                            type="checkbox"
                            className="wp-checkbox"
                            checked={!!selected[name]}
                            onChange={() => toggleSelect(name)}
                            onClick={e => e.stopPropagation()}
                          />
                        </td>
                        <td style={{ fontWeight: 600, color: '#333' }}>{name}</td>
                        <td style={{ color: '#555' }}>{cat.data.length}</td>
                        <td>
                          <span className="wp-badge wp-badge-primary" style={{ fontSize: 10 }}>{cat.format}</span>
                        </td>
                        <td style={{ color: '#555', fontSize: 11 }}>
                          {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString('it-IT') : '--'}
                        </td>
                        <td style={{ color: '#555', fontSize: 11 }}>
                          {cat.versionNumber || '1.0.0'}
                        </td>
                        <td style={{ color: '#555' }}>{cat.azienda || '--'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {catalogNames.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <button
              className="wp-button wp-button-primary"
              disabled={selectedCount === 0}
              onClick={handleExport}
              style={{ opacity: selectedCount === 0 ? 0.5 : 1 }}
            >
              {exported ? 'Esportato!' : `Esporta ${selectedCount} cataloghi`}
            </button>
            {selectedCount > 0 && (
              <span style={{ fontSize: 12, color: '#555' }}>
                {selectedCount} {selectedCount === 1 ? 'catalogo selezionato' : 'cataloghi selezionati'}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
