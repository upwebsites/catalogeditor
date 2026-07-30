import { useState } from 'react'
import { useCatalog } from '../store/catalogStore'
import { jsPDF } from 'jspdf'
import SearchableSelect from '../components/SearchableSelect'

const EXCLUDE_FROM_CHECK = []

function FileNameModal({ onConfirm, onCancel }) {
  const [fileName, setFileName] = useState('')

  return (
    <>
      <div onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        background: '#fff', border: '1px solid #ccc', borderRadius: 6,
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 101, width: 380,
      }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0', background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)', borderRadius: '6px 6px 0 0', fontWeight: 700, fontSize: 13, color: '#333' }}>
          Nome del file
        </div>
        <div style={{ padding: 16 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Nome file PDF</label>
          <input
            type="text"
            value={fileName}
            onChange={e => setFileName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && fileName.trim()) onConfirm(fileName.trim()) }}
            placeholder="es. catalogo_informatica"
            className="wp-input"
            autoFocus
            style={{ width: '100%' }}
          />
          <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>.pdf sara aggiunto automaticamente</div>
        </div>
        <div style={{ padding: '12px 16px', borderTop: '1px solid #e0e0e0', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="wp-button" onClick={onCancel}>Annulla</button>
          <button className="wp-button wp-button-primary" disabled={!fileName.trim()} onClick={() => onConfirm(fileName.trim())} style={{ opacity: fileName.trim() ? 1 : 0.5 }}>Genera</button>
        </div>
      </div>
    </>
  )
}

function MissingDataModal({ missingCount, totalRows, incompleteColumns, onProceed, onGoBack, onRemoveMissing, onRemoveColumns }) {
  return (
    <>
      <div onClick={onGoBack} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }} />
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        background: '#fff', border: '1px solid #ccc', borderRadius: 6,
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 101, width: 420,
      }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0', background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)', borderRadius: '6px 6px 0 0', fontWeight: 700, fontSize: 13, color: '#333' }}>
          Dati incompleti rilevati
        </div>
        <div style={{ padding: 16 }}>
          <p style={{ fontSize: 12, color: '#333', marginBottom: 8 }}>
            {missingCount} {missingCount === 1 ? 'riga ha' : 'righe hanno'} almeno un campo vuoto o mancante su {totalRows} righe selezionate.
          </p>
          {incompleteColumns.length > 0 && (
            <p style={{ fontSize: 11, color: '#888', marginBottom: 8 }}>
              Colonne con dati mancanti: {incompleteColumns.join(', ')}
            </p>
          )}
          <p style={{ fontSize: 12, color: '#555' }}>Cosa vuoi fare?</p>
        </div>
        <div style={{ padding: '12px 16px', borderTop: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button className="wp-button wp-button-primary" style={{ justifyContent: 'center' }} onClick={onProceed}>
            Procedi comunque
          </button>
          <button className="wp-button" style={{ justifyContent: 'center' }} onClick={onRemoveMissing}>
            Rimuovi righe incomplete e stampa ({totalRows - missingCount} rimaste)
          </button>
          {incompleteColumns.length > 0 && (
            <button className="wp-button" style={{ justifyContent: 'center' }} onClick={onRemoveColumns}>
              Rimuovi colonne incomplete e stampa
            </button>
          )}
          <button className="wp-button" style={{ justifyContent: 'center' }} onClick={onGoBack}>
            Torna indietro
          </button>
        </div>
      </div>
    </>
  )
}

export default function GeneraPdf() {
  const { state } = useCatalog()
  const catalogNames = Object.keys(state.catalogs)
  const [selectedCatalog, setSelectedCatalog] = useState(null)
  const [selectedRows, setSelectedRows] = useState(new Set())
  const [selectedColumns, setSelectedColumns] = useState(new Set())
  const [generating, setGenerating] = useState(false)
  const [showFileNameModal, setShowFileNameModal] = useState(false)
  const [showMissingModal, setShowMissingModal] = useState(false)
  const [missingRows, setMissingRows] = useState(new Set())

  const catalog = selectedCatalog ? state.catalogs[selectedCatalog] : null
  const allColumns = catalog && catalog.data.length > 0
    ? Object.keys(catalog.data[0]).filter(c => c.toLowerCase() !== 'id' && c !== '_id')
    : []

  const pdfColumns = allColumns.filter(c => selectedColumns.has(c))

  const toggleSelectAll = () => {
    if (!catalog) return
    if (selectedRows.size === catalog.data.length) {
      setSelectedRows(new Set())
    } else {
      setSelectedRows(new Set(catalog.data.map((_, i) => i)))
    }
  }

  const toggleSelect = (idx) => {
    setSelectedRows(prev => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const toggleColumn = (col) => {
    setSelectedColumns(prev => {
      const next = new Set(prev)
      if (next.has(col)) next.delete(col)
      else next.add(col)
      return next
    })
  }

  const toggleAllColumns = () => {
    if (selectedColumns.size === allColumns.length) {
      setSelectedColumns(new Set())
    } else {
      setSelectedColumns(new Set(allColumns))
    }
  }

  const findMissingRows = () => {
    if (!catalog) return new Set()
    const missing = new Set()
    selectedRows.forEach(idx => {
      const row = catalog.data[idx]
      if (!row) return
      const hasMissing = pdfColumns.some(col => {
        if (EXCLUDE_FROM_CHECK.includes(col.toLowerCase())) return false
        const val = row[col]
        return val === null || val === undefined || String(val).trim() === ''
      })
      if (hasMissing) missing.add(idx)
    })
    return missing
  }

  const findIncompleteColumns = () => {
    if (!catalog) return []
    const incomplete = new Set()
    selectedRows.forEach(idx => {
      const row = catalog.data[idx]
      if (!row) return
      pdfColumns.forEach(col => {
        if (EXCLUDE_FROM_CHECK.includes(col.toLowerCase())) return
        const val = row[col]
        if (val === null || val === undefined || String(val).trim() === '') {
          incomplete.add(col)
        }
      })
    })
    return [...incomplete]
  }

  const handleGenerateClick = () => {
    if (!catalog || selectedRows.size === 0 || pdfColumns.length === 0) return
    const missing = findMissingRows()
    if (missing.size > 0) {
      setMissingRows(missing)
      setShowMissingModal(true)
    } else {
      setShowFileNameModal(true)
    }
  }

  const generatePdf = (fileName) => {
    if (!catalog || selectedRows.size === 0 || pdfColumns.length === 0) return
    setGenerating(true)
    setShowFileNameModal(false)

    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    let y = 20

    doc.setFillColor(33, 117, 155)
    doc.rect(0, 0, pageWidth, 35, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text(selectedCatalog, 20, y + 3)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`${selectedRows.size} prodotti`, 20, y + 10)

    y = 48

    doc.setFillColor(240, 240, 240)
    doc.rect(15, y, pageWidth - 30, 8, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(80, 80, 80)

    const colWidths = {}
    const totalCols = pdfColumns.length
    const usableWidth = pageWidth - 40
    pdfColumns.forEach(col => {
      if (col.toLowerCase().includes('prezzo') || col.toLowerCase().includes('price')) {
        colWidths[col] = 25
      } else {
        colWidths[col] = Math.floor(usableWidth / totalCols)
      }
    })

    let xPos = 17
    pdfColumns.forEach(col => {
      doc.text(col, xPos, y + 5.5)
      xPos += colWidths[col]
    })

    y += 10
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(50, 50, 50)

    const selectedData = catalog.data.filter((_, i) => selectedRows.has(i))

    selectedData.forEach((row, i) => {
      if (y > 275) {
        doc.addPage()
        y = 20
      }

      if (i % 2 === 0) {
        doc.setFillColor(248, 248, 248)
        doc.rect(15, y - 3, pageWidth - 30, 7, 'F')
      }

      xPos = 17
      pdfColumns.forEach(col => {
        const val = row[col] != null ? String(row[col]) : '--'
        const maxChars = Math.floor(colWidths[col] / 1.8)
        const truncated = val.length > maxChars ? val.slice(0, maxChars - 2) + '..' : val
        doc.text(truncated, xPos, y + 2)
        xPos += colWidths[col]
      })

      y += 7
    })

    doc.setFontSize(7)
    doc.setTextColor(150, 150, 150)
    doc.text('Generato da Catalog Editor', 15, doc.internal.pageSize.getHeight() - 10)

    doc.save(`${fileName}.pdf`)
    setGenerating(false)
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>Genera PDF</h1>
      </div>

      <div style={{ padding: 12 }}>
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Seleziona un catalogo</span>
          </div>
          <div className="wp-metabox-body">
            {catalogNames.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#888', fontSize: 12 }}>
                Nessun catalogo disponibile.
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Catalogo</label>
                <div style={{ maxWidth: 400 }}>
                  <SearchableSelect
                    value={selectedCatalog || ''}
                    onChange={(val) => { setSelectedCatalog(val || null); setSelectedRows(new Set()); setSelectedColumns(new Set()) }}
                    placeholder="-- Seleziona --"
                    options={catalogNames.map(name => ({
                      value: name,
                      label: `${name} (${state.catalogs[name].data.length} prodotti)`,
                    }))}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {catalog && allColumns.length > 0 && (
          <div className="wp-metabox">
            <div className="wp-metabox-header">
              <span>Colonne da stampare</span>
              <button className="wp-button-link" onClick={toggleAllColumns} style={{ fontSize: 11 }}>
                {selectedColumns.size === allColumns.length ? 'Deseleziona tutte' : 'Seleziona tutte'}
              </button>
            </div>
            <div className="wp-metabox-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {allColumns.map(col => (
                  <label key={col} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer', padding: '4px 8px', background: selectedColumns.has(col) ? '#d4e8f7' : '#f5f5f5', border: '1px solid ' + (selectedColumns.has(col) ? '#21759b' : '#ddd'), borderRadius: 4 }}>
                    <input
                      type="checkbox"
                      checked={selectedColumns.has(col)}
                      onChange={() => toggleColumn(col)}
                      className="wp-checkbox"
                    />
                    {col}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {catalog && (
          <div className="wp-metabox">
            <div className="wp-metabox-header">
              <span>{catalog.data.length} prodotti</span>
              {catalog.data.length > 0 && (
                <button
                  className="wp-button-link"
                  onClick={toggleSelectAll}
                  style={{ fontSize: 11 }}
                >
                  {selectedRows.size === catalog.data.length ? 'Deseleziona tutti' : 'Seleziona tutti'}
                </button>
              )}
            </div>
            <div className="wp-metabox-body" style={{ padding: 0, overflow: 'hidden' }}>
              {catalog.data.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#888', fontSize: 12 }}>
                  Nessun prodotto in questo catalogo.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="wp-table">
                    <thead>
                      <tr>
                        <th style={{ width: 40 }}>
                          <input
                            type="checkbox"
                            checked={selectedRows.size === catalog.data.length && catalog.data.length > 0}
                            onChange={toggleSelectAll}
                            className="wp-checkbox"
                          />
                        </th>
                        {allColumns.map(col => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {catalog.data.map((row, idx) => (
                        <tr
                          key={idx}
                          className={`${idx % 2 === 1 ? 'alternate' : ''} ${selectedRows.has(idx) ? 'selected' : ''}`}
                          onClick={() => toggleSelect(idx)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td className="text-center">
                            <input
                              type="checkbox"
                              checked={selectedRows.has(idx)}
                              onChange={() => toggleSelect(idx)}
                              onClick={e => e.stopPropagation()}
                              className="wp-checkbox"
                            />
                          </td>
                          {allColumns.map(col => (
                            <td key={col}>
                              {col.toLowerCase().includes('prezzo') || col.toLowerCase().includes('price') ? (
                                <span style={{ color: '#21759b', fontWeight: 600 }}>
                                  {row[col] || '--'}
                                </span>
                              ) : (
                                <span>{row[col] || '--'}</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {catalog && selectedRows.size > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <button
              className="wp-button wp-button-primary"
              onClick={handleGenerateClick}
              disabled={generating || pdfColumns.length === 0}
              style={{ opacity: pdfColumns.length === 0 ? 0.5 : 1 }}
            >
              {generating ? 'Generazione...' : `Genera PDF (${selectedRows.size} prodotti, ${pdfColumns.length} colonne)`}
            </button>
            <span style={{ fontSize: 12, color: '#555' }}>
              {selectedRows.size} {selectedRows.size === 1 ? 'prodotto selezionato' : 'prodotti selezionati'}
              {pdfColumns.length === 0 && ' - Seleziona almeno una colonna'}
            </span>
          </div>
        )}
      </div>

      {showFileNameModal && (
        <FileNameModal
          onConfirm={(name) => generatePdf(name)}
          onCancel={() => setShowFileNameModal(false)}
        />
      )}

      {showMissingModal && (
        <MissingDataModal
          missingCount={missingRows.size}
          totalRows={selectedRows.size}
          incompleteColumns={findIncompleteColumns()}
          onProceed={() => { setShowMissingModal(false); setShowFileNameModal(true) }}
          onGoBack={() => setShowMissingModal(false)}
          onRemoveMissing={() => {
            const newSelected = new Set(selectedRows)
            missingRows.forEach(idx => newSelected.delete(idx))
            setSelectedRows(newSelected)
            setShowMissingModal(false)
            setShowFileNameModal(true)
          }}
          onRemoveColumns={() => {
            const incomplete = findIncompleteColumns()
            const newColumns = new Set(selectedColumns)
            incomplete.forEach(col => newColumns.delete(col))
            setSelectedColumns(newColumns)
            setShowMissingModal(false)
            setShowFileNameModal(true)
          }}
        />
      )}
    </div>
  )
}
