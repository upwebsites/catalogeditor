import { useState } from 'react'
import { useCatalog } from '../store/catalogStore'
import SearchableSelect from '../components/SearchableSelect'

const EMPTY_CLIENTE = {
  name: '',
  company: '',
  vatNumber: '',
  address: '',
  city: '',
  phone: '',
  email: '',
  notes: '',
}

export default function Aziende() {
  const { state, dispatch } = useCatalog()
  const [newAzienda, setNewAzienda] = useState('')
  const [showClienteForm, setShowClienteForm] = useState(false)
  const [editingIdx, setEditingIdx] = useState(null)
  const [clienteForm, setClienteForm] = useState({ ...EMPTY_CLIENTE })
  const [activeTab, setActiveTab] = useState('cataloghi')

  const handleAddAzienda = () => {
    if (!newAzienda.trim()) return
    dispatch({ type: 'ADD_AZIENDA', payload: newAzienda.trim() })
    setNewAzienda('')
  }

  const handleRemoveAzienda = (idx) => {
    dispatch({ type: 'REMOVE_AZIENDA', payload: idx })
  }

  const handleSaveCliente = () => {
    if (!clienteForm.name.trim() && !clienteForm.company.trim()) return
    if (editingIdx !== null) {
      dispatch({ type: 'UPDATE_CLIENTE', payload: { index: editingIdx, cliente: clienteForm } })
    } else {
      dispatch({ type: 'ADD_CLIENTE', payload: clienteForm })
    }
    setClienteForm({ ...EMPTY_CLIENTE })
    setEditingIdx(null)
    setShowClienteForm(false)
  }

  const handleEditCliente = (idx) => {
    setClienteForm({ ...state.clienti[idx] })
    setEditingIdx(idx)
    setShowClienteForm(true)
  }

  const handleDeleteCliente = (idx) => {
    if (confirm('Eliminare questo cliente?')) {
      dispatch({ type: 'DELETE_CLIENTE', payload: idx })
    }
  }

  const handleCancelCliente = () => {
    setClienteForm({ ...EMPTY_CLIENTE })
    setEditingIdx(null)
    setShowClienteForm(false)
  }

  const tabStyle = (active) => ({
    padding: '6px 14px',
    fontSize: 12,
    fontWeight: active ? 600 : 400,
    background: active ? 'linear-gradient(180deg, #009ecc 0%, #006e93 100%)' : 'transparent',
    color: active ? '#fff' : '#555',
    border: active ? '1px solid #004d66' : '1px solid transparent',
    borderRadius: 4,
    cursor: 'pointer',
    fontFamily: 'inherit',
    boxShadow: active ? '0 1px 1px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.15)' : 'none',
  })

  const inputStyle = { width: '100%' }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>Aziende</h1>
      </div>

      {/* Tabs */}
      <div style={{ padding: '8px 16px', display: 'flex', gap: 8, borderBottom: '1px solid #e0e0e0', background: '#f8f8f8' }}>
        <button style={tabStyle(activeTab === 'cataloghi')} onClick={() => setActiveTab('cataloghi')}>
          Aziende Cataloghi
        </button>
        <button style={tabStyle(activeTab === 'clienti')} onClick={() => setActiveTab('clienti')}>
          Clienti Preventivi
        </button>
      </div>

      <div style={{ padding: 12 }}>
        {/* === AZIENDE CATALOGHI === */}
        {activeTab === 'cataloghi' && (
          <div style={{ maxWidth: 600 }}>
            <div className="wp-metabox">
              <div className="wp-metabox-header">
                <span>Aggiungi Azienda</span>
              </div>
              <div className="wp-metabox-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="text"
                    value={newAzienda}
                    onChange={e => setNewAzienda(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddAzienda()}
                    placeholder="Nome azienda..."
                    className="wp-input"
                    style={{ flex: 1 }}
                  />
                  <button onClick={handleAddAzienda} className="wp-button wp-button-primary" style={{ whiteSpace: 'nowrap' }}>
                    Aggiungi
                  </button>
                </div>
              </div>
            </div>

            <div className="wp-metabox">
              <div className="wp-metabox-header">
                <span>Aziende Cataloghi</span>
                <span className="wp-badge">{state.aziende.length}</span>
              </div>
              <div className="wp-metabox-body" style={{ padding: 0, overflow: 'hidden' }}>
                {state.aziende.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 12, color: '#555', fontStyle: 'italic' }}>
                    Nessuna azienda configurata
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="wp-table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}>#</th>
                          <th>Nome</th>
                          <th style={{ width: 80 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.aziende.map((azienda, idx) => (
                          <tr key={idx} className={idx % 2 === 1 ? 'alternate' : ''}>
                            <td style={{ color: '#555', fontSize: 11 }}>{idx + 1}</td>
                            <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{azienda}</td>
                            <td>
                              <button onClick={() => handleRemoveAzienda(idx)} className="wp-button-link" style={{ fontSize: 11, color: '#9b2c2c' }}>
                                Rimuovi
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
            <p style={{ fontSize: 11, color: '#666', fontStyle: 'italic' }}>
              Le aziende cataloghi appariranno nel menu a tendina del pannello laterale.
            </p>
          </div>
        )}

        {/* === CLIENTI PREVENTIVI === */}
        {activeTab === 'clienti' && (
          <div>
            <div style={{ marginBottom: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="wp-button wp-button-primary"
                onClick={() => { setClienteForm({ ...EMPTY_CLIENTE }); setEditingIdx(null); setShowClienteForm(true) }}
              >
                + Nuovo Cliente
              </button>
              <button
                className="wp-button"
                onClick={() => {
                  const preventivi = state.preventivi || []
                  const existingVats = new Set(state.clienti.map(c => c.vatNumber).filter(Boolean))
                  const existingNames = new Set(state.clienti.map(c => c.name).filter(Boolean))
                  let imported = 0
                  preventivi.forEach(p => {
                    if (p.client && (p.client.name || p.client.company)) {
                      const isNew = !existingVats.has(p.client.vatNumber) && !existingNames.has(p.client.name)
                      if (isNew && (p.client.name || p.client.company)) {
                        dispatch({ type: 'ADD_CLIENTE', payload: { ...p.client } })
                        imported++
                      }
                    }
                  })
                  if (imported > 0) {
                    alert(`${imported} cliente/i importato/i dai preventivi.`)
                  } else {
                    alert('Nessun nuovo cliente da importare.')
                  }
                }}
              >
                Importa da Preventivi
              </button>
            </div>

            {/* Client Form Modal */}
            {showClienteForm && (
              <>
                <div onClick={handleCancelCliente} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100 }} />
                <div style={{
                  position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                  background: '#fff', border: '1px solid #ccc', borderRadius: 6,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 101,
                  width: 520, maxHeight: '85vh', display: 'flex', flexDirection: 'column',
                }}>
                  <div style={{
                    padding: '12px 16px', borderBottom: '1px solid #e0e0e0',
                    background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
                    borderRadius: '6px 6px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: '#333' }}>
                      {editingIdx !== null ? 'Modifica Cliente' : 'Nuovo Cliente'}
                    </span>
                    <button onClick={handleCancelCliente} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#888', padding: 0, lineHeight: 1 }}>x</button>
                  </div>
                  <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Nome *</label>
                        <input className="wp-input" value={clienteForm.name} onChange={e => setClienteForm(prev => ({ ...prev, name: e.target.value }))} style={inputStyle} placeholder="Nome contatto" />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Ragione Sociale</label>
                        <input className="wp-input" value={clienteForm.company} onChange={e => setClienteForm(prev => ({ ...prev, company: e.target.value }))} style={inputStyle} placeholder="Ragione sociale" />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Partita IVA</label>
                        <input className="wp-input" value={clienteForm.vatNumber} onChange={e => setClienteForm(prev => ({ ...prev, vatNumber: e.target.value }))} style={inputStyle} placeholder="00000000000" />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Indirizzo</label>
                        <input className="wp-input" value={clienteForm.address} onChange={e => setClienteForm(prev => ({ ...prev, address: e.target.value }))} style={inputStyle} placeholder="Via, numero" />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Città</label>
                        <input className="wp-input" value={clienteForm.city} onChange={e => setClienteForm(prev => ({ ...prev, city: e.target.value }))} style={inputStyle} placeholder="Città (CAP)" />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Telefono</label>
                        <input className="wp-input" value={clienteForm.phone} onChange={e => setClienteForm(prev => ({ ...prev, phone: e.target.value }))} style={inputStyle} placeholder="+39 ..." />
                      </div>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Email</label>
                        <input className="wp-input" type="email" value={clienteForm.email} onChange={e => setClienteForm(prev => ({ ...prev, email: e.target.value }))} style={inputStyle} placeholder="email@esempio.it" />
                      </div>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>Note</label>
                        <textarea className="wp-input" value={clienteForm.notes} onChange={e => setClienteForm(prev => ({ ...prev, notes: e.target.value }))} rows={2} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Note aggiuntive..." />
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '12px 16px', borderTop: '1px solid #e0e0e0', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button className="wp-button" onClick={handleCancelCliente}>Annulla</button>
                    <button
                      className="wp-button wp-button-primary"
                      onClick={handleSaveCliente}
                      disabled={!clienteForm.name.trim() && !clienteForm.company.trim()}
                      style={{ opacity: (!clienteForm.name.trim() && !clienteForm.company.trim()) ? 0.5 : 1 }}
                    >
                      {editingIdx !== null ? 'Salva Modifiche' : 'Aggiungi Cliente'}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Clienti List */}
            <div className="wp-metabox">
              <div className="wp-metabox-header">
                <span>Clienti Preventivi</span>
                <span className="wp-badge">{state.clienti.length}</span>
              </div>
              <div className="wp-metabox-body" style={{ padding: 0, overflow: 'hidden' }}>
                {state.clienti.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 12, color: '#555', fontStyle: 'italic' }}>
                    Nessun cliente configurato
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="wp-table">
                      <thead>
                        <tr>
                          <th style={{ width: 40 }}>#</th>
                          <th>Nome</th>
                          <th>Ragione Sociale</th>
                          <th>P.IVA</th>
                          <th>Città</th>
                          <th>Telefono</th>
                          <th style={{ width: 100 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.clienti.map((cliente, idx) => (
                          <tr key={idx} className={idx % 2 === 1 ? 'alternate' : ''}>
                            <td style={{ color: '#555', fontSize: 11 }}>{idx + 1}</td>
                            <td style={{ fontWeight: 600 }}>{cliente.name}</td>
                            <td>{cliente.company || '--'}</td>
                            <td style={{ fontSize: 11 }}>{cliente.vatNumber || '--'}</td>
                            <td style={{ fontSize: 11 }}>{cliente.city || '--'}</td>
                            <td style={{ fontSize: 11 }}>{cliente.phone || '--'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button onClick={() => handleEditCliente(idx)} className="wp-button-link" style={{ fontSize: 11, color: '#21759b' }}>
                                  Modifica
                                </button>
                                <button onClick={() => handleDeleteCliente(idx)} className="wp-button-link" style={{ fontSize: 11, color: '#9b2c2c' }}>
                                  Elimina
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
            <p style={{ fontSize: 11, color: '#666', fontStyle: 'italic' }}>
              I clienti configurati saranno disponibili nei preventivi.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
