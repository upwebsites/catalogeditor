import { useState, useRef, useEffect } from 'react'

const MONTHS_IT = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic']
const DAYS_IT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  const day = new Date(year, month, 1).getDay()
  return day === 0 ? 6 : day - 1
}

function formatDate(year, month, day) {
  const d = String(day).padStart(2, '0')
  const m = String(month + 1).padStart(2, '0')
  return `${d}/${m}/${year}`
}

export default function DatePicker({ value, onChange, placeholder = 'Seleziona data' }) {
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => {
    if (value) {
      const [d, m, y] = value.split('/')
      return { year: parseInt(y), month: parseInt(m) - 1 }
    }
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const ref = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (value) {
      const [d, m, y] = value.split('/')
      setViewDate({ year: parseInt(y), month: parseInt(m) - 1 })
    }
  }, [value])

  const daysInMonth = getDaysInMonth(viewDate.year, viewDate.month)
  const firstDay = getFirstDayOfMonth(viewDate.year, viewDate.month)

  const prevMonth = () => {
    setViewDate(prev => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 }
      return { ...prev, month: prev.month - 1 }
    })
  }

  const nextMonth = () => {
    setViewDate(prev => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 }
      return { ...prev, month: prev.month + 1 }
    })
  }

  const selectDay = (day) => {
    const dateStr = formatDate(viewDate.year, viewDate.month, day)
    onChange(dateStr)
    setOpen(false)
  }

  const clearDate = (e) => {
    e.stopPropagation()
    onChange('')
    setOpen(false)
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div
        onClick={() => setOpen(!open)}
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
          background: '#fff',
          cursor: 'pointer',
          boxShadow: 'inset 0px 1px 2px rgba(0, 0, 0, 0.1)',
          minHeight: 26,
        }}
      >
        <span style={{ color: value ? '#333' : '#999' }}>
          {value || placeholder}
        </span>
        <span style={{ fontSize: 10, color: '#888', marginLeft: 4 }}>&#x25BC;</span>
      </div>

      {open && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          marginTop: 4,
          background: '#fff',
          border: '1px solid #ccc',
          borderRadius: 4,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 1000,
          padding: 8,
          width: 220,
          userSelect: 'none',
        }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <button
              onClick={prevMonth}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 14, color: '#555', padding: '2px 6px', borderRadius: 3,
              }}
            >
              &#x25C0;
            </button>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>
              {MONTHS_IT[viewDate.month]} {viewDate.year}
            </span>
            <button
              onClick={nextMonth}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 14, color: '#555', padding: '2px 6px', borderRadius: 3,
              }}
            >
              &#x25B6;
            </button>
          </div>

          {/* Day names */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, marginBottom: 4 }}>
            {DAYS_IT.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 10, fontWeight: 600, color: '#888', padding: '2px 0' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Days */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const dateStr = formatDate(viewDate.year, viewDate.month, day)
              const isSelected = value === dateStr
              const isToday = new Date().getDate() === day
                && new Date().getMonth() === viewDate.month
                && new Date().getFullYear() === viewDate.year
              return (
                <div
                  key={day}
                  onClick={() => selectDay(day)}
                  style={{
                    textAlign: 'center',
                    fontSize: 11,
                    padding: '4px 0',
                    borderRadius: 3,
                    cursor: 'pointer',
                    background: isSelected ? '#21759b' : isToday ? '#eaf2fa' : 'transparent',
                    color: isSelected ? '#fff' : isToday ? '#21759b' : '#333',
                    fontWeight: isToday && !isSelected ? 600 : 400,
                  }}
                >
                  {day}
                </div>
              )
            })}
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 8,
            paddingTop: 6,
            borderTop: '1px solid #eee',
          }}>
            <button
              onClick={clearDate}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 11, color: '#9b2c2c', padding: '2px 4px',
              }}
            >
              Pulisci
            </button>
            <button
              onClick={() => {
                const today = new Date()
                onChange(formatDate(today.getFullYear(), today.getMonth(), today.getDate()))
                setOpen(false)
              }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 11, color: '#21759b', padding: '2px 4px',
              }}
            >
              Oggi
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
