import { useState, useCallback, useEffect, useRef } from 'react'
import { useCatalog } from '../store/catalogStore'

function EditModal({ row, columns, onSave, onClose }) {
  const [formData, setFormData] = useState({ ...row })
  const modalRef = useRef(null)

  useEffect(() => {
    const firstInput = modalRef.current?.querySelector('input')
    if (firstInput) firstInput.focus()
  }, [])

  const handleChange = (col, value) => {
    setFormData(prev => ({ ...prev, [col]: value }))
  }

  const handleSave = () => {
    onSave(formData)
    onClose()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
    if (e.key === 'Enter' && !e.shiftKey && e.target.tagName !== 'BUTTON') {
      e.preventDefault()
      handleSave()
    }
  }

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.4)',
          zIndex: 100,
        }}
      />
      <div
        ref={modalRef}
        onKeyDown={handleKeyDown}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: '#fff',
          border: '1px solid #ccc',
          borderRadius: 6,
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
          zIndex: 101,
          width: 480,
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
          borderRadius: '6px 6px 0 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Modifica Riga</span>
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
        <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {columns.map(col => (
              <div key={col}>
                <label style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#555',
                  marginBottom: 4,
                  textTransform: 'uppercase',
                }}>
                  {col}
                </label>
                <input
                  type="text"
                  value={formData[col] ?? ''}
                  onChange={e => handleChange(col, e.target.value)}
                  className="wp-input"
                  style={{ width: '100%' }}
                />
              </div>
            ))}
          </div>
        </div>
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
        }}>
          <button className="wp-button" onClick={onClose}>
            Annulla
          </button>
          <button className="wp-button wp-button-primary" onClick={handleSave}>
            Salva
          </button>
        </div>
      </div>
    </>
  )
}

export default function CatalogTable({ catalogName, data, startIndex = 0 }) {
  const { dispatch } = useCatalog()
  const [selected, setSelected] = useState(new Set())
  const [editingRow, setEditingRow] = useState(null)

  const columns = data.length > 0 ? Object.keys(data[0]).filter(col => col !== '_id') : []

  const toggleSelectAll = () => {
    if (selected.size === data.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(data.map((_, i) => i)))
    }
  }

  const toggleSelect = (idx) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const handleDelete = (idx) => {
    if (confirm('Eliminare questa riga?')) {
      const productId = data[idx]?._id
      if (productId) {
        dispatch({ type: 'DELETE_ROW', payload: { catalogName, productId } })
        setSelected(prev => { const n = new Set(prev); n.delete(idx); return n })
      }
    }
  }

  const handleDeleteSelected = () => {
    if (selected.size === 0) return
    if (confirm(`Eliminare ${selected.size} righe selezionate?`)) {
      const productIds = [...selected].map(idx => data[idx]?._id).filter(Boolean)
      if (productIds.length > 0) {
        dispatch({ type: 'DELETE_ROWS', payload: { catalogName, productIds } })
        setSelected(new Set())
      }
    }
  }

  const handleSaveRow = (newData) => {
    if (editingRow === null) return
    const productId = data[editingRow]?._id
    if (!productId) return
    const updates = {}
    columns.forEach(col => {
      if (newData[col] !== data[editingRow][col]) {
        updates[col] = newData[col]
      }
    })
    if (Object.keys(updates).length > 0) {
      dispatch({
        type: 'UPDATE_ROW_FULL',
        payload: {
          catalogName,
          productId,
          newData: updates,
        }
      })
    }
    setEditingRow(null)
  }

  const formatPrice = (val) => {
    if (!val) return '--'
    const num = parseFloat(String(val).replace(/[^0-9.,]/g, '').replace(',', '.'))
    if (isNaN(num)) return val
    return '\u20AC ' + num.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="wp-notice wp-notice-success mb-3 py-2 flex items-center gap-3">
          <span className="text-[12px] text-[#333]">{selected.size} elementi selezionati</span>
          <button onClick={handleDeleteSelected} className="wp-button wp-button-delete">
            Sposta nel cestino
          </button>
        </div>
      )}

      <div style={{ overflowX: 'auto', border: '1px solid #dfdfdf', borderRadius: 4 }}>
      <table className="wp-table" style={{ minWidth: 600 }}>
        <thead>
          <tr>
            <th className="w-8">
              <input
                type="checkbox"
                checked={selected.size === data.length && data.length > 0}
                onChange={toggleSelectAll}
                className="wp-checkbox"
              />
            </th>
            <th className="w-10">Id</th>
            {columns.map(col => (
              <th key={col}>{col}</th>
            ))}
            <th className="w-20"></th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIdx) => (
            <tr
              key={row._id || rowIdx}
              className={`${rowIdx % 2 === 1 ? 'alternate' : ''} ${selected.has(rowIdx) ? 'selected' : ''}`}
              onDoubleClick={() => setEditingRow(rowIdx)}
              style={{ cursor: 'pointer' }}
            >
              <td className="text-center">
                <input
                  type="checkbox"
                  checked={selected.has(rowIdx)}
                  onChange={() => toggleSelect(rowIdx)}
                  className="wp-checkbox"
                />
              </td>
              <td className="text-[#555] text-[11px]">{rowIdx + 1}</td>
              {columns.map(col => (
                <td key={col}>
                  {col.toLowerCase().includes('price') || col.toLowerCase().includes('prezzo') ? (
                    <span className="text-[#21759b] font-semibold">{formatPrice(row[col])}</span>
                  ) : col.toLowerCase().includes('sector') || col.toLowerCase().includes('catalogo') ? (
                    <span className="wp-badge wp-badge-primary text-[10px]">
                      {row[col] || '--'}
                    </span>
                  ) : (
                    <span>{typeof row[col] === 'object' ? JSON.stringify(row[col]) : (row[col] || <span className="text-[#aaa]">--</span>)}</span>
                  )}
                </td>
              ))}
              <td>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(rowIdx) }}
                  className="wp-button-link text-[11px] text-[#9b2c2c] hover:text-[#9b2c2c]"
                >
                  Elimina
                </button>
              </td>
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length + 3} className="text-center py-6 text-[#555]">
                Nessun dato disponibile
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>

      {editingRow !== null && (
        <EditModal
          row={data[editingRow]}
          columns={columns}
          onSave={handleSaveRow}
          onClose={() => setEditingRow(null)}
        />
      )}
    </div>
  )
}
