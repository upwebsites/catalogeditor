import { useState, useEffect, useMemo } from 'react'
import { useCatalog } from '../store/catalogStore'
import SearchableSelect from '../components/SearchableSelect'
import { downloadPreventivoPdf } from './PreventiviPdf'

const IVA_RATES = [
  { label: '22%', value: 22 },
  { label: '10%', value: 10 },
  { label: '5%', value: 5 },
  { label: '4%', value: 4 },
  { label: '0%', value: 0 },
]

const PAYMENT_TERMS = [
  'Bonifico bancario a 30 giorni',
  'Bonifico bancario a 60 giorni',
  'Contanti alla consegna',
  'Ricevuta bancaria a 30 giorni',
  'Carta di credito',
  'PayPal',
  'Altro',
]

function createEmptyPreventivo() {
  const now = new Date()
  const id = `prev_${now.getTime()}`
  const num = String(Math.floor(Math.random() * 9000) + 1000)
  return {
    id,
    number: `PREV-${num}`,
    date: now.toISOString().split('T')[0],
    validUntil: '',
    client: { name: '', company: '', vatNumber: '', address: '', city: '', phone: '', email: '' },
    items: [{ description: '', quantity: 1, unitPrice: 0, discount: 0, markup: 0, ivaRate: 22 }],
    notes: '',
    paymentTerms: PAYMENT_TERMS[0],
    paymentNotes: '',
    subtotal: 0,
    totalDiscount: 0,
    totalMarkup: 0,
    totalIva: 0,
    grandTotal: 0,
    category: '',
    createdAt: now.toISOString(),
  }
}

function calcItemTotal(item) {
  const qty = parseFloat(item.quantity) || 0
  const price = parseFloat(item.unitPrice) || 0
  const disc = parseFloat(item.discount) || 0
  const mark = parseFloat(item.markup) || 0
  const iva = parseFloat(item.ivaRate) || 0
  let total = qty * price
  total *= (1 - disc / 100)
  total *= (1 + mark / 100)
  total *= (1 + iva / 100)
  return total
}

function calcTotals(items) {
  let subtotal = 0
  let totalDiscount = 0
  let totalMarkup = 0
  let totalIva = 0

  items.forEach(item => {
    const qty = parseFloat(item.quantity) || 0
    const price = parseFloat(item.unitPrice) || 0
    const disc = parseFloat(item.discount) || 0
    const mark = parseFloat(item.markup) || 0
    const iva = parseFloat(item.ivaRate) || 0

    const lineSubtotal = qty * price
    const afterDisc = lineSubtotal * (1 - disc / 100)
    const afterMark = afterDisc * (1 + mark / 100)
    const ivaAmount = afterMark * (iva / 100)

    subtotal += lineSubtotal
    totalDiscount += lineSubtotal - afterDisc
    totalMarkup += afterMark - afterDisc
    totalIva += ivaAmount
  })

  const grandTotal = subtotal - totalDiscount + totalMarkup + totalIva
  return { subtotal, totalDiscount, totalMarkup, totalIva, grandTotal }
}

function formatCurrency(val) {
  return val.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// ============ LIST VIEW ============
function PreventiviList({ onSelect, onNew }) {
  const { state, dispatch } = useCatalog()
  const preventivi = state.preventivi || []

  const handleDelete = (e, id) => {
    e.stopPropagation()
    if (confirm('Eliminare questo preventivo?')) {
      dispatch({ type: 'DELETE_PREVENTIVO', payload: id })
    }
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Preventivi
        </h1>
        <button className="wp-button wp-button-primary" onClick={onNew}>
          + Nuovo Preventivo
        </button>
      </div>

      <div style={{ padding: 12 }}>
        {preventivi.length === 0 ? (
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>Nessun preventivo creato.</p>
              <button className="wp-button wp-button-primary" onClick={onNew}>
                Crea il primo preventivo
              </button>
            </div>
          </div>
        ) : (
          <div className="wp-metabox">
            <div className="wp-metabox-header">
              <span>Tutti i Preventivi</span>
              <span className="wp-badge">{preventivi.length}</span>
            </div>
            <div className="wp-metabox-body" style={{ padding: 0 }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="wp-table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}>#</th>
                      <th>Numero</th>
                      <th>Data</th>
                      <th>Categoria</th>
                      <th>Cliente</th>
                      <th>Righe</th>
                      <th>Totale</th>
                      <th style={{ width: 120 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {preventivi.map((p, idx) => (
                      <tr key={p.id} className={idx % 2 === 1 ? 'alternate' : ''} style={{ cursor: 'pointer' }} onClick={() => onSelect(p.id)}>
                        <td style={{ color: '#555', fontSize: 11 }}>{idx + 1}</td>
                        <td>
                          <span style={{ fontWeight: 600, color: '#21759b', cursor: 'pointer' }}>{p.number}</span>
                        </td>
                        <td style={{ fontSize: 11, color: '#555' }}>{p.date || '--'}</td>
                        <td>
                          {p.category ? (
                            <span className="wp-badge" style={{ fontSize: 10 }}>{p.category}</span>
                          ) : '--'}
                        </td>
                        <td style={{ fontSize: 12 }}>{p.client?.company || p.client?.name || '--'}</td>
                        <td style={{ fontSize: 12 }}>{(p.items || []).length}</td>
                        <td style={{ fontWeight: 600, color: '#21759b' }}>€ {formatCurrency(p.grandTotal || 0)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button onClick={(e) => { e.stopPropagation(); onSelect(p.id) }} className="wp-button-link" style={{ fontSize: 11, color: '#21759b' }}>
                              Modifica
                            </button>
                            <button onClick={(e) => handleDelete(e, p.id)} className="wp-button-link" style={{ fontSize: 11, color: '#9b2c2c' }}>
                              Elimina
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============ EDITOR VIEW ============
function PreventivoEditor({ preventivoId, onBack }) {
  const { state, dispatch } = useCatalog()
  const catalogNames = Object.keys(state.catalogs || {})

  const preventivi = state.preventivi || []
  const current = preventivi.find(p => p.id === preventivoId)
  const [form, setForm] = useState(() => current || createEmptyPreventivo())
  const [showCatalogPicker, setShowCatalogPicker] = useState(false)
  const [pickerCatalog, setPickerCatalog] = useState('')
  const [pickerSearch, setPickerSearch] = useState('')
  const [selectedClienteIdx, setSelectedClienteIdx] = useState('')

  useEffect(() => {
    if (current) setForm(current)
  }, [preventivoId])

  useEffect(() => {
    const totals = calcTotals(form.items)
    setForm(prev => ({ ...prev, ...totals }))
  }, [form.items])

  const updateClient = (field, value) => {
    setForm(prev => ({ ...prev, client: { ...prev.client, [field]: value } }))
  }

  const updateItem = (idx, field, value) => {
    setForm(prev => {
      const newItems = [...prev.items]
      newItems[idx] = { ...newItems[idx], [field]: value }
      return { ...prev, items: newItems }
    })
  }

  const addItem = () => {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0, discount: 0, markup: 0, ivaRate: 22 }],
    }))
  }

  const removeItem = (idx) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }))
  }

  const addFromCatalog = (productName, price) => {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, {
        description: productName,
        quantity: 1,
        unitPrice: price,
        discount: 0,
        markup: 0,
        ivaRate: 22,
      }],
    }))
    setShowCatalogPicker(false)
    setPickerCatalog('')
    setPickerSearch('')
  }

  const handleSave = () => {
    dispatch({ type: 'SAVE_PREVENTIVO', payload: form })
  }

  const handleExportPdf = () => {
    downloadPreventivoPdf(form)
  }

  const pickerCatalogData = pickerCatalog ? state.catalogs[pickerCatalog] : null
  const pickerProducts = pickerCatalogData ? pickerCatalogData.data : []
  const pickerPriceField = useMemo(() => {
    if (!pickerCatalogData || pickerProducts.length === 0) return null
    const row = pickerProducts[0]
    const candidates = ['price', 'prezzo', 'Price', 'Prezzo', 'prezzo_finale']
    for (const key of candidates) {
      if (row[key] !== undefined) return key
    }
    return Object.keys(row).find(k => {
      const v = row[k]
      return typeof v === 'string' && /^[\d.,]+$/.test(v.trim())
    })
  }, [pickerCatalogData, pickerProducts])

  const filteredPickerProducts = useMemo(() => {
    if (!pickerSearch) return pickerProducts
    const q = pickerSearch.toLowerCase()
    return pickerProducts.filter(p =>
      Object.values(p).some(v =>
        v !== null && v !== undefined && String(v).toLowerCase().includes(q)
      )
    )
  }, [pickerProducts, pickerSearch])

  const inputStyle = { width: '100%' }

  // Right panel: other preventivi
  const otherPreventivi = preventivi.filter(p => p.id !== preventivoId)

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Main Content - Scrollable */}
      <div style={{ flex: 1, overflow: 'auto', padding: 12, minWidth: 0 }}>
        <div style={{ padding: '0 0 8px', borderBottom: '1px solid #dfdfdf', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2, margin: 0, flexShrink: 0 }}>
            Preventivo
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, justifyContent: 'flex-end' }}>
            <span style={{ fontSize: 14, color: '#21759b', fontWeight: 600 }}>{form.number}</span>
            <span style={{ fontSize: 12, color: '#555' }}>Data: <strong style={{ color: '#333' }}>{form.date || '--'}</strong></span>
            <span style={{ color: '#ccc' }}>|</span>
            <span style={{ fontSize: 12, color: '#555' }}>Totale: <strong style={{ color: '#21759b' }}>€ {formatCurrency(form.grandTotal || 0)}</strong></span>
            <span style={{ color: '#ccc' }}>|</span>
            <span style={{ fontSize: 12, color: '#555' }}>{(form.items || []).length} righe</span>
          </div>
        </div>

        {/* Header fields */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
          <div className="wp-metabox" style={{ flex: '1 1 180px', minWidth: 0, maxWidth: 250 }}>
            <div className="wp-metabox-header"><span>Numero</span></div>
            <div className="wp-metabox-body">
              <input className="wp-input" value={form.number} onChange={e => setForm(prev => ({ ...prev, number: e.target.value }))} style={{ width: '100%' }} placeholder="PREV-0001" />
            </div>
          </div>
          <div className="wp-metabox" style={{ flex: '1 1 150px', minWidth: 0, maxWidth: 200 }}>
            <div className="wp-metabox-header"><span>Data</span></div>
            <div className="wp-metabox-body">
              <input type="date" className="wp-input" value={form.date} onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))} style={{ width: '100%' }} />
            </div>
          </div>
          <div className="wp-metabox" style={{ flex: '1 1 150px', minWidth: 0, maxWidth: 200 }}>
            <div className="wp-metabox-header"><span>Valido fino a</span></div>
            <div className="wp-metabox-body">
              <input type="date" className="wp-input" value={form.validUntil} onChange={e => setForm(prev => ({ ...prev, validUntil: e.target.value }))} style={{ width: '100%' }} />
            </div>
          </div>
          <div className="wp-metabox" style={{ flex: '1 1 180px', minWidth: 0, maxWidth: 280 }}>
            <div className="wp-metabox-header"><span>Categoria</span></div>
            <div className="wp-metabox-body">
              <input className="wp-input" value={form.category || ''} onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))} style={{ width: '100%' }} placeholder="es. Arredamento, Informatica..." />
            </div>
          </div>
        </div>

        <div className="wp-screen-meta" style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555', flexWrap: 'wrap' }}>
            <span>Data: <strong style={{ color: '#333' }}>{form.date}</strong></span>
            <span style={{ color: '#ccc' }}>|</span>
            <span>Totale: <strong style={{ color: '#21759b' }}>€ {formatCurrency(form.grandTotal || 0)}</strong></span>
            <span style={{ color: '#ccc' }}>|</span>
            <span>{(form.items || []).length} righe</span>
            {form.client?.name && (
              <>
                <span style={{ color: '#ccc' }}>|</span>
                <span>Cliente: <strong style={{ color: '#333' }}>{form.client.name}</strong></span>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {/* Left: Client + Items */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Client info */}
            <div className="wp-metabox">
              <div className="wp-metabox-header"><span>Dati Cliente</span></div>
              <div className="wp-metabox-body">
                {(state.clienti || []).length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Seleziona Cliente Salvato</label>
                    <SearchableSelect
                      value={selectedClienteIdx}
                      onChange={(val) => {
                        setSelectedClienteIdx(val)
                        const cliente = state.clienti[parseInt(val)]
                        if (cliente) {
                          setForm(prev => ({
                            ...prev,
                            client: {
                              name: cliente.name || '',
                              company: cliente.company || '',
                              vatNumber: cliente.vatNumber || '',
                              address: cliente.address || '',
                              city: cliente.city || '',
                              phone: cliente.phone || '',
                              email: cliente.email || '',
                            }
                          }))
                        }
                      }}
                      placeholder="-- Seleziona cliente esistente --"
                      options={state.clienti.map((c, idx) => ({
                        value: String(idx),
                        label: `${c.name}${c.company ? ' - ' + c.company : ''}`,
                      }))}
                    />
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Nome</label>
                    <input className="wp-input" value={form.client.name} onChange={e => updateClient('name', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Ragione Sociale</label>
                    <input className="wp-input" value={form.client.company} onChange={e => updateClient('company', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>P.IVA</label>
                    <input className="wp-input" value={form.client.vatNumber} onChange={e => updateClient('vatNumber', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Indirizzo</label>
                    <input className="wp-input" value={form.client.address} onChange={e => updateClient('address', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Città</label>
                    <input className="wp-input" value={form.client.city} onChange={e => updateClient('city', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Telefono</label>
                    <input className="wp-input" value={form.client.phone} onChange={e => updateClient('phone', e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Email</label>
                    <input className="wp-input" value={form.client.email} onChange={e => updateClient('email', e.target.value)} style={inputStyle} />
                  </div>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="wp-metabox">
              <div className="wp-metabox-header">
                <span>Righe Preventivo</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="wp-button" style={{ fontSize: 11, height: 22, padding: '0 8px' }} onClick={() => setShowCatalogPicker(true)}>+ Da Catalogo</button>
                  <button className="wp-button wp-button-primary" style={{ fontSize: 11, height: 22, padding: '0 8px' }} onClick={addItem}>+ Riga</button>
                </div>
              </div>
              <div className="wp-metabox-body" style={{ padding: 0, overflowX: 'auto' }}>
                <table className="wp-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 30 }}>#</th>
                      <th style={{ minWidth: 160 }}>Descrizione</th>
                      <th style={{ width: 55 }}>Q.tà</th>
                      <th style={{ width: 80 }}>Prezzo</th>
                      <th style={{ width: 55 }}>Sconto %</th>
                      <th style={{ width: 55 }}>Magg. %</th>
                      <th style={{ width: 65 }}>IVA %</th>
                      <th style={{ width: 90 }}>Totale</th>
                      <th style={{ width: 30 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.items.map((item, idx) => (
                      <tr key={idx} className={idx % 2 === 1 ? 'alternate' : ''}>
                        <td style={{ fontSize: 11, color: '#555', textAlign: 'center' }}>{idx + 1}</td>
                        <td><input className="wp-input" value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} placeholder="Descrizione..." style={{ fontSize: 11 }} /></td>
                        <td><input type="number" className="wp-input" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} min="0" style={{ fontSize: 11, textAlign: 'right' }} /></td>
                        <td><input type="number" className="wp-input" value={item.unitPrice} onChange={e => updateItem(idx, 'unitPrice', e.target.value)} min="0" step="0.01" style={{ fontSize: 11, textAlign: 'right' }} /></td>
                        <td><input type="number" className="wp-input" value={item.discount} onChange={e => updateItem(idx, 'discount', e.target.value)} min="0" max="100" style={{ fontSize: 11, textAlign: 'right' }} /></td>
                        <td><input type="number" className="wp-input" value={item.markup} onChange={e => updateItem(idx, 'markup', e.target.value)} min="0" style={{ fontSize: 11, textAlign: 'right' }} /></td>
                        <td><SearchableSelect value={item.ivaRate} onChange={(val) => updateItem(idx, 'ivaRate', Number(val))} options={IVA_RATES.map(r => ({ value: String(r.value), label: r.label }))} placeholder="IVA" /></td>
                        <td style={{ fontSize: 11, fontWeight: 600, color: '#21759b', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>€ {formatCurrency(calcItemTotal(item))}</td>
                        <td>{form.items.length > 1 && <button onClick={() => removeItem(idx)} style={{ background: 'none', border: 'none', color: '#9b2c2c', cursor: 'pointer', fontSize: 11, padding: '2px 4px' }}>x</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Notes + Payment */}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div className="wp-metabox" style={{ flex: 1, minWidth: 200 }}>
                <div className="wp-metabox-header"><span>Note</span></div>
                <div className="wp-metabox-body">
                  <textarea className="wp-input" value={form.notes} onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))} placeholder="Note..." rows={3} style={{ resize: 'vertical', width: '100%' }} />
                </div>
              </div>
              <div className="wp-metabox" style={{ flex: 1, minWidth: 200 }}>
                <div className="wp-metabox-header"><span>Pagamento</span></div>
                <div className="wp-metabox-body">
                  <div style={{ marginBottom: 8 }}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Condizioni</label>
                    <SearchableSelect value={form.paymentTerms} onChange={(val) => setForm(prev => ({ ...prev, paymentTerms: val }))} placeholder="Seleziona..." options={PAYMENT_TERMS.map(t => ({ value: t, label: t }))} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note pagamento</label>
                    <input className="wp-input" value={form.paymentNotes} onChange={e => setForm(prev => ({ ...prev, paymentNotes: e.target.value }))} placeholder="Note..." style={{ width: '100%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Fixed */}
      <div style={{
        width: 280,
        minWidth: 280,
        flexShrink: 0,
        background: '#f1f1f1',
        borderLeft: '1px solid #ccc',
        overflowY: 'auto',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        {/* Publish */}
        <div className="wp-metabox">
          <div className="wp-metabox-header"><span>Pubblica</span></div>
          <div className="wp-metabox-body">
            <p style={{ fontSize: 12, color: '#555', marginBottom: 8 }}>{(form.items || []).length} righe.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button className="wp-button wp-button-primary" style={{ justifyContent: 'center' }} onClick={handleSave}>Salva Preventivo</button>
              <button className="wp-button" style={{ justifyContent: 'center' }} onClick={handleExportPdf}>Esporta PDF</button>
            </div>
            <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid #f0f0f0', fontSize: 11, color: '#555' }}>
              <div style={{ marginBottom: 2 }}>Stato: <span style={{ color: '#333' }}>Bozza</span></div>
              <div>Data: <span style={{ color: '#333' }}>{form.date || '--'}</span></div>
            </div>
          </div>
        </div>

        {/* Totals */}
        <div className="wp-metabox">
          <div className="wp-metabox-header"><span>Riepilogo</span></div>
          <div className="wp-metabox-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 12 }}>
              <span style={{ color: '#555' }}>Subtotale</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>€ {formatCurrency(form.subtotal || 0)}</span>
            </div>
            {(form.totalDiscount || 0) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 12 }}>
                <span style={{ color: '#9b2c2c' }}>Sconti</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#9b2c2c' }}>-€ {formatCurrency(form.totalDiscount)}</span>
              </div>
            )}
            {(form.totalMarkup || 0) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 12 }}>
                <span style={{ color: '#555' }}>Maggiorazioni</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>+€ {formatCurrency(form.totalMarkup)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 12 }}>
              <span style={{ color: '#555' }}>IVA</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>€ {formatCurrency(form.totalIva || 0)}</span>
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between', padding: '8px 10px', marginTop: 4,
              background: 'linear-gradient(180deg, #009ecc 0%, #006e93 100%)',
              border: '1px solid #004d66', borderRadius: 3, fontSize: 14, fontWeight: 700,
              color: '#fff', textShadow: '0 -1px 0 rgba(0,0,0,0.25)',
              boxShadow: '0 1px 1px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}>
              <span>TOTALE</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>€ {formatCurrency(form.grandTotal || 0)}</span>
            </div>
          </div>
        </div>

        {/* Other Preventivi */}
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Preventivi</span>
            <span className="wp-badge">{otherPreventivi.length}</span>
          </div>
          <div className="wp-metabox-body" style={{ padding: 0 }}>
            {otherPreventivi.length === 0 ? (
              <div style={{ padding: 12, fontSize: 10, color: '#888', fontStyle: 'italic' }}>Nessun altro preventivo</div>
            ) : (
              otherPreventivi.map((p, idx) => (
                <div
                  key={p.id}
                  style={{
                    padding: '6px 10px',
                    borderBottom: '1px solid #f0f0f0',
                    fontSize: 11,
                    cursor: 'pointer',
                    background: idx % 2 === 1 ? '#f9f9f9' : '#fff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontWeight: 600, color: '#333' }}>{p.number}</span>
                    {p.category && <span className="wp-badge" style={{ fontSize: 9 }}>{p.category}</span>}
                  </div>
                  <div style={{ color: '#666' }}>{p.client?.company || p.client?.name || 'Senza cliente'}</div>
                  <div style={{ color: '#21759b', fontWeight: 600 }}>€ {formatCurrency(p.grandTotal || 0)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Catalog Product Picker Modal */}
      {showCatalogPicker && (
        <>
          <div onClick={() => setShowCatalogPicker(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            background: '#fff', border: '1px solid #ccc', borderRadius: 6,
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 101,
            width: 500, maxHeight: '70vh', display: 'flex', flexDirection: 'column',
          }}>
            <div style={{
              padding: '12px 16px', borderBottom: '1px solid #e0e0e0',
              background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
              borderRadius: '6px 6px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>Aggiungi da Catalogo</span>
              <button onClick={() => setShowCatalogPicker(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#888', padding: 0, lineHeight: 1 }}>x</button>
            </div>
            <div style={{ padding: 12 }}>
              <div style={{ marginBottom: 10 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Catalogo</label>
                <SearchableSelect value={pickerCatalog} onChange={(val) => { setPickerCatalog(val); setPickerSearch('') }} placeholder="-- Seleziona catalogo --" options={catalogNames.map(name => ({ value: name, label: name }))} />
              </div>
              {pickerCatalogData && (
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Cerca prodotto</label>
                  <input className="wp-input" value={pickerSearch} onChange={e => setPickerSearch(e.target.value)} placeholder="Cerca..." style={{ width: '100%', marginBottom: 8 }} />
                  <div style={{ maxHeight: 250, overflowY: 'auto', border: '1px solid #e0e0e0', borderRadius: 3 }}>
                    {filteredPickerProducts.map((p, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          const name = p[Object.keys(p)[0]] || `Prodotto ${idx + 1}`
                          const price = pickerPriceField ? parseFloat(String(p[pickerPriceField]).replace(/[^0-9.,]/g, '').replace(',', '.')) || 0 : 0
                          addFromCatalog(name, price)
                        }}
                        style={{
                          padding: '6px 10px', fontSize: 11, cursor: 'pointer',
                          background: idx % 2 === 1 ? '#f9f9f9' : '#fff',
                          borderBottom: '1px solid #f0f0f0',
                        }}
                      >
                        <div style={{ fontWeight: 600, color: '#333' }}>{p[Object.keys(p)[0]] || `Prodotto ${idx + 1}`}</div>
                        {pickerPriceField && <div style={{ color: '#21759b' }}>€ {formatCurrency(parseFloat(String(p[pickerPriceField]).replace(/[^0-9.,]/g, '').replace(',', '.')) || 0)}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ============ MAIN COMPONENT ============
export default function Preventivi() {
  const { state, dispatch } = useCatalog()
  const [view, setView] = useState('list')
  const [selectedId, setSelectedId] = useState(null)

  const handleSelect = (id) => {
    setSelectedId(id)
    dispatch({ type: 'SET_ACTIVE_PREVENTIVO', payload: id })
    setView('editor')
  }

  const handleNew = () => {
    const fresh = createEmptyPreventivo()
    dispatch({ type: 'SAVE_PREVENTIVO', payload: fresh })
    setSelectedId(fresh.id)
    setView('editor')
  }

  const handleBack = () => {
    setView('list')
    setSelectedId(null)
    dispatch({ type: 'SET_ACTIVE_PREVENTIVO', payload: null })
  }

  if (view === 'editor' && selectedId) {
    return <PreventivoEditor preventivoId={selectedId} onBack={handleBack} />
  }

  return <PreventiviList onSelect={handleSelect} onNew={handleNew} />
}
