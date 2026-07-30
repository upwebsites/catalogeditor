import { Link } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'

export default function Home() {
  const { state } = useCatalog()
  const catalogNames = Object.keys(state.catalogs)
  const totalProducts = Object.values(state.catalogs).reduce((sum, c) => sum + c.data.length, 0)
  const aziendeCount = state.aziende.length

  const catalogStats = catalogNames.map(name => {
    const cat = state.catalogs[name]
    const fields = cat.data.length > 0 ? Object.keys(cat.data[0]).length : 0
    return { name, products: cat.data.length, format: cat.format, fields, azienda: cat.azienda }
  })

  const formatiCount = [...new Set(catalogNames.map(n => state.catalogs[n].format))].length

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>Dashboard</h1>
      </div>

      <div style={{ padding: 12 }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 30, fontWeight: 400, color: '#21759b', lineHeight: 1 }}>{catalogNames.length}</div>
              <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>Cataloghi</div>
            </div>
          </div>
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 30, fontWeight: 400, color: '#21759b', lineHeight: 1 }}>{totalProducts}</div>
              <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>Prodotti Totali</div>
            </div>
          </div>
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 30, fontWeight: 400, color: '#21759b', lineHeight: 1 }}>{aziendeCount}</div>
              <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>Aziende</div>
            </div>
          </div>
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 30, fontWeight: 400, color: '#21759b', lineHeight: 1 }}>{formatiCount}</div>
              <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>Formati</div>
            </div>
          </div>
        </div>

        {catalogNames.length === 0 ? (
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>Nessun catalogo caricato.</p>
              <Link to="/importa" className="wp-button wp-button-primary">
                Importa il tuo primo catalogo
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
              <Link to="/importa" className="wp-metabox" style={{ textDecoration: 'none' }}>
                <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 16, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#eaf2fa'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>Importa Catalogo</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>Carica un file JSON</div>
                </div>
              </Link>
              <Link to="/cataloghi" className="wp-metabox" style={{ textDecoration: 'none' }}>
                <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 16, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#eaf2fa'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>Gestisci Cataloghi</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>Visualizza e modifica</div>
                </div>
              </Link>
              <Link to="/aziende" className="wp-metabox" style={{ textDecoration: 'none' }}>
                <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 16, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#eaf2fa'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>Aziende</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{aziendeCount} configurate</div>
                </div>
              </Link>
            </div>

            {/* Catalog List */}
            <div className="wp-metabox">
              <div className="wp-metabox-header">
                <span>Cataloghi Disponibili</span>
                <span className="wp-badge">{catalogNames.length}</span>
              </div>
              <div className="wp-metabox-body" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                <table className="wp-table">
                  <thead>
                    <tr>
                      <th style={{ width: '30%' }}>Nome</th>
                      <th style={{ width: '15%' }}>Prodotti</th>
                      <th style={{ width: '15%' }}>Campi</th>
                      <th style={{ width: '15%' }}>Formato</th>
                      <th style={{ width: '25%' }}>Azienda</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catalogStats.map((cat, idx) => (
                      <tr key={cat.name}>
                        <td>
                          <Link
                            to={`/catalogo/${encodeURIComponent(cat.name)}`}
                            style={{ color: '#21759b', fontWeight: 600, textDecoration: 'none' }}
                            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                          >
                            {cat.name}
                          </Link>
                        </td>
                        <td style={{ fontWeight: 600, color: '#333' }}>{cat.products}</td>
                        <td style={{ color: '#555' }}>{cat.fields}</td>
                        <td>
                          <span className="wp-badge wp-badge-primary" style={{ fontSize: 10 }}>{cat.format}</span>
                        </td>
                        <td style={{ color: '#555' }}>{cat.azienda || '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
