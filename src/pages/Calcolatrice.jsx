import { useState, useEffect } from 'react'
import { useCatalog } from '../store/catalogStore'
import SearchableSelect from '../components/SearchableSelect'

const IVA_RATES = [
  { label: '22% (Ordinaria)', value: 22 },
  { label: '10% (Ridotta)', value: 10 },
  { label: '5% (Ridotta)', value: 5 },
  { label: '4% (Minima)', value: 4 },
  { label: '0% (Esente)', value: 0 },
]

function findPriceField(data) {
  if (!data || data.length === 0) return null
  const row = data[0]
  const candidates = ['price', 'prezzo', 'Price', 'Prezzo', 'prezzo_finale', 'prezzo_finale_ivato']
  for (const key of candidates) {
    if (row[key] !== undefined) return key
  }
  return Object.keys(row).find(k => {
    const v = row[k]
    return typeof v === 'string' && /^[\d.,]+$/.test(v.trim())
  })
}

function parsePrice(val) {
  if (typeof val === 'number') return val
  if (!val) return 0
  return parseFloat(String(val).replace(/[^0-9.,]/g, '').replace(',', '.')) || 0
}

function formatPrice(val) {
  return val.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function Calcolatrice() {
  const { state, dispatch } = useCatalog()
  const catalogNames = Object.keys(state.catalogs)

  // Calculator state
  const [display, setDisplay] = useState('0')
  const [prevValue, setPrevValue] = useState(null)
  const [operator, setOperator] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  // Product recalc state
  const [selectedCatalog, setSelectedCatalog] = useState('')
  const [selectedProductIdx, setSelectedProductIdx] = useState('')
  const [selectedIvaRate, setSelectedIvaRate] = useState(22)
  const [discountPercent, setDiscountPercent] = useState('')
  const [markupPercent, setMarkupPercent] = useState('')
  const [recalcResult, setRecalcResult] = useState(null)
  const [applyToCatalog, setApplyToCatalog] = useState(false)

  const catalog = selectedCatalog ? state.catalogs[selectedCatalog] : null
  const products = catalog ? catalog.data : []
  const priceField = catalog ? findPriceField(catalog.data) : null
  const selectedProduct = selectedProductIdx !== '' ? products[parseInt(selectedProductIdx)] : null
  const originalPrice = selectedProduct && priceField ? parsePrice(selectedProduct[priceField]) : 0

  // Classic calculator functions
  const inputDigit = (digit) => {
    if (waitingForOperand) {
      setDisplay(String(digit))
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? String(digit) : display + digit)
    }
  }

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const clearAll = () => {
    setDisplay('0')
    setPrevValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }

  const performOperation = (nextOperator) => {
    const inputValue = parseFloat(display)

    if (prevValue === null) {
      setPrevValue(inputValue)
    } else if (operator) {
      const currentValue = prevValue
      let newValue
      switch (operator) {
        case '+': newValue = currentValue + inputValue; break
        case '-': newValue = currentValue - inputValue; break
        case '*': newValue = currentValue * inputValue; break
        case '/': newValue = inputValue !== 0 ? currentValue / inputValue : 'Error'; break
        default: newValue = inputValue
      }
      setPrevValue(newValue)
      setDisplay(String(newValue))
    }

    setWaitingForOperand(true)
    setOperator(nextOperator)
  }

  const calculate = () => {
    if (!operator || prevValue === null) return
    performOperation(null)
  }

  const percent = () => {
    const val = parseFloat(display)
    setDisplay(String(val / 100))
  }

  const toggleSign = () => {
    const val = parseFloat(display)
    setDisplay(String(val * -1))
  }

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1))
    } else {
      setDisplay('0')
    }
  }

  // Price recalculation
  useEffect(() => {
    if (!selectedProduct || !priceField) {
      setRecalcResult(null)
      return
    }

    let price = originalPrice
    let steps = [{ label: 'Prezzo originale', value: price }]

    // Apply IVA removal
    if (selectedIvaRate > 0) {
      const withoutIva = price / (1 + selectedIvaRate / 100)
      steps.push({ label: `Rimuovi IVA ${selectedIvaRate}%`, value: withoutIva })
      price = withoutIva
    }

    // Apply discount
    if (discountPercent) {
      const disc = parseFloat(discountPercent) || 0
      const discounted = price * (1 - disc / 100)
      steps.push({ label: `Sconto ${disc}%`, value: discounted })
      price = discounted
    }

    // Apply markup
    if (markupPercent) {
      const mark = parseFloat(markupPercent) || 0
      const markedUp = price * (1 + mark / 100)
      steps.push({ label: `Maggiorazione ${mark}%`, value: markedUp })
      price = markedUp
    }

    // Apply IVA addition
    if (selectedIvaRate > 0) {
      const withIva = price * (1 + selectedIvaRate / 100)
      steps.push({ label: `Aggiungi IVA ${selectedIvaRate}%`, value: withIva })
      price = withIva
    }

    setRecalcResult({ steps, finalPrice: price })
  }, [selectedProductIdx, selectedIvaRate, discountPercent, markupPercent, selectedCatalog])

  const handleApplyToCatalog = () => {
    if (!recalcResult || !selectedCatalog || selectedProductIdx === '' || !priceField) return

    const rowIdx = parseInt(selectedProductIdx)
    const newValue = formatPrice(recalcResult.finalPrice)

    if (confirm(`Applicare il prezzo € ${newValue} al prodotto nel catalogo?\n\nAttenzione: questa modifica è irreversibile.`)) {
      dispatch({
        type: 'UPDATE_ROW',
        payload: {
          catalogName: selectedCatalog,
          rowIndex: rowIdx,
          field: priceField,
          value: newValue,
        }
      })
      setApplyToCatalog(false)
    }
  }

  const handleCatalogChange = (val) => {
    setSelectedCatalog(val)
    setSelectedProductIdx('')
    setRecalcResult(null)
  }

  const btnStyle = (type = 'num') => {
    const base = {
      border: '1px solid #ccc',
      borderRadius: 4,
      fontSize: 14,
      fontWeight: type === 'op' ? 700 : 400,
      cursor: 'pointer',
      fontFamily: 'inherit',
      padding: '10px 0',
      transition: 'all 0.15s ease',
      boxShadow: '0 1px 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
      textShadow: '0 1px 0 rgba(255,255,255,0.5)',
    }
    if (type === 'num') return {
      ...base,
      background: 'linear-gradient(180deg, #fafafa 0%, #e1e1e1 100%)',
      color: '#333',
    }
    if (type === 'op') return {
      ...base,
      background: 'linear-gradient(180deg, #f0f0f0 0%, #dcdcdc 100%)',
      color: '#333',
      fontWeight: 700,
    }
    if (type === 'eq') return {
      ...base,
      background: 'linear-gradient(180deg, #009ecc 0%, #006e93 100%)',
      border: '1px solid #004d66',
      color: '#fff',
      fontWeight: 700,
      textShadow: '0 -1px 0 rgba(0,0,0,0.25)',
      boxShadow: '0 1px 1px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.15)',
    }
    if (type === 'clear') return {
      ...base,
      background: 'linear-gradient(180deg, #fadbd8 0%, #f1948a 100%)',
      border: '1px solid #e74c3c',
      color: '#922b21',
    }
    return base
  }

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Calcolatrice
        </h1>
      </div>

      <div style={{ padding: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {/* Classic Calculator */}
        <div className="wp-metabox" style={{ width: 280, flexShrink: 0 }}>
          <div className="wp-metabox-header">
            <span>Calcolatrice</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{
              background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
              border: '1px solid #0a0a15',
              borderRadius: 3,
              padding: '12px 16px',
              marginBottom: 12,
              textAlign: 'right',
              minHeight: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3), 0 1px 0 rgba(255,255,255,0.5)',
            }}>
              <span style={{
                color: '#8ab4d0',
                fontSize: display.length > 12 ? 20 : 28,
                fontWeight: 600,
                fontFamily: 'var(--font-mono)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                textShadow: '0 0 8px rgba(138,180,208,0.3)',
              }}>
                {display}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
              <button style={btnStyle('clear')} onClick={clearAll}>C</button>
              <button style={btnStyle('op')} onClick={toggleSign}>+/-</button>
              <button style={btnStyle('op')} onClick={percent}>%</button>
              <button style={btnStyle('op')} onClick={() => performOperation('/')}>÷</button>

              <button style={btnStyle('num')} onClick={() => inputDigit(7)}>7</button>
              <button style={btnStyle('num')} onClick={() => inputDigit(8)}>8</button>
              <button style={btnStyle('num')} onClick={() => inputDigit(9)}>9</button>
              <button style={btnStyle('op')} onClick={() => performOperation('*')}>×</button>

              <button style={btnStyle('num')} onClick={() => inputDigit(4)}>4</button>
              <button style={btnStyle('num')} onClick={() => inputDigit(5)}>5</button>
              <button style={btnStyle('num')} onClick={() => inputDigit(6)}>6</button>
              <button style={btnStyle('op')} onClick={() => performOperation('-')}>-</button>

              <button style={btnStyle('num')} onClick={() => inputDigit(1)}>1</button>
              <button style={btnStyle('num')} onClick={() => inputDigit(2)}>2</button>
              <button style={btnStyle('num')} onClick={() => inputDigit(3)}>3</button>
              <button style={btnStyle('op')} onClick={() => performOperation('+')}>+</button>

              <button style={{ ...btnStyle('num'), gridColumn: 'span 2' }} onClick={() => inputDigit(0)}>0</button>
              <button style={btnStyle('num')} onClick={inputDot}>.</button>
              <button style={btnStyle('eq')} onClick={calculate}>=</button>
            </div>
          </div>
        </div>

        {/* Price Recalculator */}
        <div className="wp-metabox" style={{ flex: 1, minWidth: 350 }}>
          <div className="wp-metabox-header">
            <span>Ricalcolo Prezzi</span>
          </div>
          <div className="wp-metabox-body">
            {/* Catalog & Product Selection */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 180 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Catalogo:</label>
                <SearchableSelect
                  value={selectedCatalog}
                  onChange={handleCatalogChange}
                  placeholder="-- Seleziona catalogo --"
                  options={catalogNames.map(name => ({ value: name, label: name }))}
                />
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Prodotto:</label>
                <SearchableSelect
                  value={selectedProductIdx}
                  onChange={setSelectedProductIdx}
                  placeholder="-- Seleziona prodotto --"
                  disabled={!selectedCatalog}
                  options={products.map((p, idx) => ({
                    value: String(idx),
                    label: p[Object.keys(p)[0]] || `Prodotto ${idx + 1}`,
                  }))}
                />
              </div>
            </div>

            {/* Operations */}
            {selectedProduct && priceField && (
              <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 140 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Aliquota IVA:</label>
                  <SearchableSelect
                    value={selectedIvaRate}
                    onChange={(val) => setSelectedIvaRate(Number(val))}
                    placeholder="Seleziona IVA"
                    options={IVA_RATES.map(r => ({ value: String(r.value), label: r.label }))}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 120 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Sconto %:</label>
                  <input
                    type="number"
                    className="wp-input"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    placeholder="0"
                    min="0"
                    max="100"
                    style={{ width: '100%' }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 120 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 4 }}>Maggiorazione %:</label>
                  <input
                    type="number"
                    className="wp-input"
                    value={markupPercent}
                    onChange={(e) => setMarkupPercent(e.target.value)}
                    placeholder="0"
                    min="0"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            )}

            {/* Result */}
            {recalcResult && (
              <div style={{
                background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
                border: '1px solid #ccc',
                borderRadius: 4,
                padding: 12,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 2px rgba(0,0,0,0.06)',
              }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#333', marginBottom: 8, textShadow: '0 1px 0 rgba(255,255,255,0.5)' }}>Risultato:</div>
                {recalcResult.steps.map((step, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '5px 8px',
                    borderBottom: idx < recalcResult.steps.length - 1 ? '1px solid #e0e0e0' : 'none',
                    fontSize: 12,
                    color: '#555',
                    background: idx % 2 === 0 ? '#fff' : '#f9f9f9',
                  }}>
                    <span>{step.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: '#333', fontWeight: 500 }}>
                      € {formatPrice(step.value)}
                    </span>
                  </div>
                ))}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  marginTop: 4,
                  background: 'linear-gradient(180deg, #009ecc 0%, #006e93 100%)',
                  border: '1px solid #004d66',
                  borderRadius: 3,
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#fff',
                  textShadow: '0 -1px 0 rgba(0,0,0,0.25)',
                  boxShadow: '0 1px 1px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.15)',
                }}>
                  <span>Prezzo finale</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    € {formatPrice(recalcResult.finalPrice)}
                  </span>
                </div>

                {/* Apply to catalog */}
                <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid #e0e0e0' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12,
                    color: '#555',
                    cursor: 'pointer',
                  }}>
                    <input
                      type="checkbox"
                      className="wp-checkbox"
                      checked={applyToCatalog}
                      onChange={(e) => setApplyToCatalog(e.target.checked)}
                    />
                    Applica modifica al catalogo
                  </label>
                  {applyToCatalog && (
                    <div style={{ marginTop: 8 }}>
                      <button
                        className="wp-button wp-button-delete"
                        onClick={handleApplyToCatalog}
                        style={{ fontSize: 12 }}
                      >
                        Applica al catalogo
                      </button>
                      <div style={{ fontSize: 10, color: '#999', marginTop: 4, fontStyle: 'italic' }}>
                        Questa azione modificherà il prezzo nel catalogo originale.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!selectedProduct && (
              <div style={{
                padding: 24,
                textAlign: 'center',
                color: '#888',
                fontSize: 12,
                fontStyle: 'italic',
                borderTop: '1px solid #f0f0f0',
              }}>
                Seleziona un catalogo e un prodotto per ricalcolare il prezzo.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
