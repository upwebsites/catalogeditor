import { useState } from 'react'
import { useCatalog } from '../store/catalogStore'

export default function Header() {
  const { state, dispatch } = useCatalog()
  const [searchInput, setSearchInput] = useState(state.searchQuery)

  const handleSearch = (e) => {
    const val = e.target.value
    setSearchInput(val)
    dispatch({ type: 'SET_SEARCH', payload: val })
  }

  return (
    <div style={{ marginBottom: 12 }}>
      <input
        type="search"
        value={searchInput}
        onChange={handleSearch}
        placeholder="Cerca prodotti..."
        className="wp-input"
        style={{ maxWidth: 300 }}
      />
    </div>
  )
}
