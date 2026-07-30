import { useState } from 'react'
import { useCatalog } from '../store/catalogStore'

export default function EsportaPreventivi() {
  const { state } = useCatalog()
  const preventivi = state.preventivi || []
  const [selected, setSelected] = useState({})
  const [exported, setExported] = useState(false)

  const toggleSelect = (id) => {
    setSelected(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const selectAll = () => {
    const allSelected = preventivi.every(p => selected[p.id])
    if (allSelected) {
      setSelected({})
    } else {
      const next = {}
      preventivi.forEach(p => { next[p.id] = true })
      setSelected(next)
    }
  }

  const selectedCount = Object.values(selected).filter(Boolean).length

  const handleExport = () => {
    const toExport = preventivi.filter(p => selected[p.id])
    if (toExport.length === 0) return

    if (toExport.length === 1) {
      // Single export
      const blob = new Blob([JSON.stringify(toExport[0], null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${toExport[0].number || 'preventivo'}.json`
      a.click()
      URL.revokeObjectURL(url)
    } else {
      // Multi export
      const blob = new Blob([JSON.stringify(toExport, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'preventivi_export.json'
      a.click()
      URL.revokeObjectURL(url)
    }

    setExported(true)
    setTimeout(() => setExported(false), 2000)
  }

  const formatCurrency = (val) => {
    return (val || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Esporta Preventivi
        </h1>
      </div>

      <div style={{ padding: 12 }}>
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Seleziona i preventivi da esportare</span>
            {preventivi.length > 0 && (
              <button
                className="wp-button-link"
                onClick={selectAll}
                style={{ fontSize: 11 }}
              >
                {preventivi.every(p => selected[p.id]) ? 'Deseleziona tutti' : 'Seleziona tutti'}
              </button>
            )}
          </div>
          <div className="wp-metabox-body" style={{ padding: 0 }}>
            {preventivi.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 12 }}>
                Nessun preventivo disponibile. Crea prima un preventivo.
              </div>
            ) : (
              <table className="wp-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>
                      <input
                        type="checkbox"
                        className="wp-checkbox"
                        checked={preventivi.length > 0 && preventivi.every(p => selected[p.id])}
                        onChange={selectAll}
                      />
                    </th>
                    <th style={{ width: '25%' }}>Numero</th>
                    <th style={{ width: '15%' }}>Data</th>
                    <th style={{ width: '15%' }}>Categoria</th>
                    <th style={{ width: '20%' }}>Cliente</th>
                    <th style={{ width: '10%' }}>Righe</th>
                    <th style={{ width: '15%' }}>Totale</th>
                  </tr>
                </thead>
                <tbody>
                  {preventivi.map((p, idx) => (
                    <tr
                      key={p.id}
                      onClick={() => toggleSelect(p.id)}
                      style={{ cursor: 'pointer' }}
                      className={`${idx % 2 === 1 ? 'alternate' : ''} ${selected[p.id] ? 'selected' : ''}`}
                    >
                      <td>
                        <input
                          type="checkbox"
                          className="wp-checkbox"
                          checked={!!selected[p.id]}
                          onChange={() => toggleSelect(p.id)}
                          onClick={e => e.stopPropagation()}
                        />
                      </td>
                      <td style={{ fontWeight: 600, color: '#333' }}>{p.number}</td>
                      <td style={{ fontSize: 11, color: '#555' }}>{p.date || '--'}</td>
                      <td>
                        {p.category ? (
                          <span className="wp-badge" style={{ fontSize: 10 }}>{p.category}</span>
                        ) : '--'}
                      </td>
                      <td style={{ fontSize: 12 }}>{p.client?.company || p.client?.name || '--'}</td>
                      <td style={{ fontSize: 12 }}>{(p.items || []).length}</td>
                      <td style={{ fontWeight: 600, color: '#21759b' }}>€ {formatCurrency(p.grandTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {preventivi.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <button
              className="wp-button wp-button-primary"
              disabled={selectedCount === 0}
              onClick={handleExport}
              style={{ opacity: selectedCount === 0 ? 0.5 : 1 }}
            >
              {exported ? 'Esportato!' : `Esporta ${selectedCount} preventiv${selectedCount === 1 ? 'o' : 'i'}`}
            </button>
            {selectedCount > 0 && (
              <span style={{ fontSize: 12, color: '#555' }}>
                {selectedCount} {selectedCount === 1 ? 'preventivo selezionato' : 'preventivi selezionati'}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
