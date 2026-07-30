import { createContext, useContext, useReducer, useEffect } from 'react'

const CatalogContext = createContext()

const STORAGE_KEY = 'catalog_editor_data'

// Generate unique ID for products
function generateProductId() {
  return `prod_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      // Migration: add _id to existing products that don't have one
      if (parsed.catalogs) {
        Object.keys(parsed.catalogs).forEach(catName => {
          const catalog = parsed.catalogs[catName]
          if (catalog.data && Array.isArray(catalog.data)) {
            catalog.data = catalog.data.map(row => {
              if (!row._id) {
                return { ...row, _id: generateProductId() }
              }
              return row
            })
          }
        })
      }
      return {
        ...initialState,
        ...parsed,
        preventivi: parsed.preventivi || [],
        clienti: parsed.clienti || [],
        recentCatalogs: parsed.recentCatalogs || [],
      }
    }
  } catch {}
  return initialState
}

const initialState = {
  catalogs: {},
  activeCatalog: null,
  recentCatalogs: [],
  aziende: [],
  clienti: [],
  preventivi: [],
  activePreventivo: null,
  searchQuery: '',
  currentPage: 1,
  rowsPerPage: 50,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_CATALOGS': {
      // Add _id to products in all catalogs that don't have one
      const catalogsWithIds = {}
      Object.keys(action.payload).forEach(catName => {
        const catalog = action.payload[catName]
        if (catalog.data && Array.isArray(catalog.data)) {
          catalogsWithIds[catName] = {
            ...catalog,
            data: catalog.data.map(row => {
              if (!row._id) {
                return { ...row, _id: generateProductId() }
              }
              return row
            })
          }
        } else {
          catalogsWithIds[catName] = catalog
        }
      })
      return { ...state, catalogs: catalogsWithIds, currentPage: 1, searchQuery: '' }
    }
    case 'ADD_CATALOG': {
      const { name, format, data, azienda, createdAt, versionNumber, versionDescription, referenceDate } = action.payload
      // Add _id to each product that doesn't have one
      const dataWithIds = (data || []).map(row => {
        if (!row._id) {
          return { ...row, _id: generateProductId() }
        }
        return row
      })
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [name]: {
            name,
            format: format || 'unknown',
            data: dataWithIds,
            azienda: azienda || '',
            createdAt: createdAt || new Date().toISOString(),
            versionNumber: versionNumber || '1.0.0',
            versionDescription: versionDescription || '',
            referenceDate: referenceDate || '',
          }
        },
        activeCatalog: name,
        recentCatalogs: [name, ...state.recentCatalogs.filter(n => n !== name)].slice(0, 3),
        currentPage: 1,
        searchQuery: '',
      }
    }
    case 'REMOVE_CATALOG': {
      const { [action.payload]: _, ...rest } = state.catalogs
      const remaining = Object.keys(rest)
      return {
        ...state,
        catalogs: rest,
        activeCatalog: remaining.length > 0 ? remaining[0] : null,
      }
    }
    case 'UPDATE_ROW': {
      const { catalogName, productId, field, value } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const newData = catalog.data.map(row => {
        if (row._id === productId) {
          return { ...row, [field]: value }
        }
        return row
      })
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'UPDATE_ROW_FULL': {
      const { catalogName, productId, newData: rowUpdates } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const newData = catalog.data.map(row => {
        if (row._id === productId) {
          return { ...row, ...rowUpdates }
        }
        return row
      })
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'DELETE_ROW': {
      const { catalogName, productId } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const newData = catalog.data.filter(row => row._id !== productId)
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'DELETE_ROWS': {
      const { catalogName, productIds } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const idsSet = new Set(productIds)
      const newData = catalog.data.filter(row => !idsSet.has(row._id))
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'ADD_ROW': {
      const { catalogName, rowData } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      // Add unique _id to new product
      const newData = [...catalog.data, { ...rowData, _id: generateProductId() }]
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'ADD_COLUMN': {
      const { catalogName, columnName } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const newData = catalog.data.map(row => ({ ...row, [columnName]: '' }))
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'REMOVE_COLUMN': {
      const { catalogName, columnName } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const newData = catalog.data.map(row => {
        const { [columnName]: _, ...rest } = row
        return rest
      })
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'RENAME_COLUMN': {
      const { catalogName, oldColumnName, newColumnName } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      const newData = catalog.data.map(row => {
        const { [oldColumnName]: value, ...rest } = row
        return { ...rest, [newColumnName]: value }
      })
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, data: newData }
        }
      }
    }
    case 'UPDATE_NOTES': {
      const { catalogName, notes } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, notes }
        }
      }
    }
    case 'SET_ACTIVE': {
      const name = action.payload
      const recent = state.recentCatalogs.filter(n => n !== name)
      recent.unshift(name)
      return { ...state, activeCatalog: name, recentCatalogs: recent.slice(0, 3), currentPage: 1, searchQuery: '' }
    }
    case 'SET_SEARCH': {
      return { ...state, searchQuery: action.payload, currentPage: 1 }
    }
    case 'SET_PAGE': {
      return { ...state, currentPage: action.payload }
    }
    case 'SET_AZIENDA': {
      const { catalogName, azienda } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, azienda }
        }
      }
    }
    case 'SET_VERSION': {
      const { catalogName, versionNumber, versionDescription } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, versionNumber, versionDescription }
        }
      }
    }
    case 'SET_REFERENCE_DATE': {
      const { catalogName, referenceDate } = action.payload
      const catalog = state.catalogs[catalogName]
      if (!catalog) return state
      return {
        ...state,
        catalogs: {
          ...state.catalogs,
          [catalogName]: { ...catalog, referenceDate }
        }
      }
    }
    case 'ADD_AZIENDA': {
      const name = action.payload
      if (state.aziende.includes(name)) return state
      return { ...state, aziende: [...state.aziende, name] }
    }
    case 'REMOVE_AZIENDA': {
      const idx = action.payload
      return { ...state, aziende: state.aziende.filter((_, i) => i !== idx) }
    }
    case 'ADD_CLIENTE': {
      const cliente = action.payload
      return { ...state, clienti: [...state.clienti, cliente] }
    }
    case 'UPDATE_CLIENTE': {
      const { index, cliente } = action.payload
      const newList = [...state.clienti]
      newList[index] = cliente
      return { ...state, clienti: newList }
    }
    case 'DELETE_CLIENTE': {
      const idx = action.payload
      return { ...state, clienti: state.clienti.filter((_, i) => i !== idx) }
    }
    case 'SAVE_PREVENTIVO': {
      const preventivo = action.payload
      const exists = state.preventivi.findIndex(p => p.id === preventivo.id)
      let newList
      if (exists >= 0) {
        newList = [...state.preventivi]
        newList[exists] = preventivo
      } else {
        newList = [...state.preventivi, preventivo]
      }
      return { ...state, preventivi: newList, activePreventivo: preventivo.id }
    }
    case 'DELETE_PREVENTIVO': {
      const id = action.payload
      return {
        ...state,
        preventivi: state.preventivi.filter(p => p.id !== id),
        activePreventivo: state.activePreventivo === id ? null : state.activePreventivo,
      }
    }
    case 'SET_ACTIVE_PREVENTIVO': {
      return { ...state, activePreventivo: action.payload }
    }
    case 'RESET_ALL': {
      return { ...initialState }
    }
    default:
      return state
  }
}

export function CatalogProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, loadState)

  useEffect(() => {
    try {
      const toSave = {
        catalogs: state.catalogs,
        activeCatalog: state.activeCatalog,
        recentCatalogs: state.recentCatalogs,
        aziende: state.aziende,
        clienti: state.clienti,
        preventivi: state.preventivi,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    } catch {}
  }, [state.catalogs, state.activeCatalog, state.recentCatalogs, state.aziende, state.clienti, state.preventivi])

  return (
    <CatalogContext.Provider value={{ state, dispatch }}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider')
  return ctx
}
