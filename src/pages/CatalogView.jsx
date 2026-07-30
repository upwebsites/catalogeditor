import { useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'
import Header from '../components/Header'
import CatalogTable from '../components/CatalogTable'
import Pagination from '../components/Pagination'
import Toolbar from '../components/Toolbar'

export default function CatalogView() {
  const { name } = useParams()
  const { state, dispatch } = useCatalog()
  const catalogName = decodeURIComponent(name)
  const catalog = state.catalogs[catalogName]

  useEffect(() => {
    if (catalogName && state.catalogs[catalogName]) {
      dispatch({ type: 'SET_ACTIVE', payload: catalogName })
    }
  }, [catalogName])

  if (!catalog) {
    return <Navigate to="/" replace />
  }

  let filteredData = catalog.data
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase()
    filteredData = catalog.data.filter(row =>
      Object.values(row).some(val =>
        val !== null && val !== undefined && String(val).toLowerCase().includes(q)
      )
    )
  }

  const totalPages = Math.ceil(filteredData.length / state.rowsPerPage)
  const startIdx = (state.currentPage - 1) * state.rowsPerPage
  const pageData = filteredData.slice(startIdx, startIdx + state.rowsPerPage)

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          {catalog.name}
        </h1>
      </div>

      <div className="wp-screen-meta">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#555' }}>
          <span>Formato: <strong style={{ color: '#333' }}>{catalog.format}</strong></span>
          <span style={{ color: '#ccc' }}>|</span>
          <span>{catalog.data.length} prodotti</span>
          {catalog.createdAt && (
            <>
              <span style={{ color: '#ccc' }}>|</span>
              <span>Creazione: <strong style={{ color: '#333' }}>{new Date(catalog.createdAt).toLocaleDateString('it-IT')}</strong></span>
            </>
          )}
          {catalog.versionNumber && (
            <>
              <span style={{ color: '#ccc' }}>|</span>
              <span>Versione: <strong style={{ color: '#333' }}>{catalog.versionNumber}</strong></span>
              {catalog.versionDescription && (
                <span style={{ color: '#888', fontStyle: 'italic' }}>- {catalog.versionDescription}</span>
              )}
            </>
          )}
          {state.searchQuery && (
            <>
              <span style={{ color: '#ccc' }}>|</span>
              <span style={{ color: '#21759b' }}>{filteredData.length} risultati per "{state.searchQuery}"</span>
            </>
          )}
        </div>
      </div>

      <div style={{ padding: 12 }}>
        <Header />

        <Toolbar catalogName={catalogName} />

        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>{catalog.name}</span>
          </div>
          <div className="wp-metabox-body" style={{ padding: 0 }}>
            <div style={{ padding: '12px 12px 0' }}>
              <Pagination
                currentPage={state.currentPage}
                totalPages={totalPages}
                onPageChange={(page) => dispatch({ type: 'SET_PAGE', payload: page })}
              />
            </div>
            <div style={{ padding: '0 12px 12px' }}>
              <CatalogTable catalogName={catalogName} data={pageData} startIndex={startIdx} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
