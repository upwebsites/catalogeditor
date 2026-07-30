import { useState, useRef, useEffect, useMemo } from 'react'

export default function SearchableSelect({ options, value, onChange, placeholder, disabled, renderOption }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  const filtered = useMemo(() => {
    if (!search) return options
    const q = search.toLowerCase()
    return options.filter(opt => opt.label.toLowerCase().includes(q))
  }, [options, search])

  const selected = options.find(opt => opt.value === value)

  const handleSelect = (val) => {
    onChange(val)
    setOpen(false)
    setSearch('')
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div
        onClick={() => { if (!disabled) setOpen(!open) }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #bfbfbf',
          borderTopColor: '#a0a0a0',
          borderRadius: 3,
          padding: '4px 6px',
          fontSize: 12,
          fontFamily: 'var(--font-body)',
          background: disabled ? '#f5f5f5' : '#fff',
          cursor: disabled ? 'not-allowed' : 'pointer',
          boxShadow: 'inset 0px 1px 2px rgba(0, 0, 0, 0.1)',
          minHeight: 26,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <span style={{
          color: selected ? '#333' : '#999',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: 1,
        }}>
          {selected ? selected.label : placeholder}
        </span>
        <span style={{ fontSize: 10, color: '#888', marginLeft: 4, flexShrink: 0 }}>&#x25BC;</span>
      </div>

      {open && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: 4,
          background: '#fff',
          border: '1px solid #ccc',
          borderRadius: 4,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          maxHeight: 250,
          display: 'flex',
          flexDirection: 'column',
        }}>
          <div style={{
            padding: 4,
            borderBottom: '1px solid #e0e0e0',
            background: 'linear-gradient(180deg, #f8f8f8 0%, #ececec 100%)',
          }}>
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca..."
              style={{
                width: '100%',
                border: '1px solid #bfbfbf',
                borderTopColor: '#a0a0a0',
                borderRadius: 3,
                padding: '4px 6px',
                fontSize: 12,
                fontFamily: 'var(--font-body)',
                background: '#fff',
                boxShadow: 'inset 0px 1px 2px rgba(0, 0, 0, 0.1)',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {filtered.length === 0 && (
              <div style={{ padding: '8px 12px', fontSize: 11, color: '#888', fontStyle: 'italic', textAlign: 'center' }}>
                Nessun risultato
              </div>
            )}
            {filtered.map((opt, idx) => (
              <div
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                style={{
                  padding: '6px 10px',
                  fontSize: 12,
                  cursor: 'pointer',
                  background: opt.value === value ? '#d4e8f7' : idx % 2 === 1 ? '#f9f9f9' : '#fff',
                  borderBottom: '1px solid #f0f0f0',
                  color: '#333',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {renderOption ? renderOption(opt) : opt.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
