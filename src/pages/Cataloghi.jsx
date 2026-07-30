import { Link } from 'react-router-dom'
import { useCatalog } from '../store/catalogStore'

export default function Cataloghi() {
  const { state, dispatch } = useCatalog()
  const catalogNames = Object.keys(state.catalogs)

  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Cataloghi
        </h1>
      </div>

      <div style={{ padding: 12 }}>
        {catalogNames.length === 0 ? (
          <div className="wp-metabox">
            <div className="wp-metabox-body" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ fontSize: 12, color: '#555', marginBottom: 12 }}>Nessun catalogo caricato.</p>
              <Link to="/importa" className="wp-button wp-button-primary">
                Importa un catalogo
              </Link>
            </div>
          </div>
        ) : (
          <div className="wp-metabox">
            <div className="wp-metabox-header">
              <span>Tutti i Cataloghi</span>
              <span className="wp-badge">{catalogNames.length}</span>
            </div>
            <div className="wp-metabox-body" style={{ padding: 0 }}>
              <div style={{ overflowX: 'auto' }}>
              <table className="wp-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th>Nome</th>
                    <th>Prodotti</th>
                    <th>Formato</th>
                    <th>Creazione</th>
                    <th>Versione</th>
                    <th style={{ width: 100 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {catalogNames.map((name, idx) => {
                    const cat = state.catalogs[name]
                    return (
                      <tr key={name} className={idx % 2 === 1 ? 'alternate' : ''}>
                        <td style={{ color: '#555', fontSize: 11 }}>{idx + 1}</td>
                        <td>
                          <Link
                            to={`/catalogo/${encodeURIComponent(name)}`}
                            style={{ fontWeight: 600, color: '#21759b' }}
                          >
                            {name}
                          </Link>
                        </td>
                        <td style={{ fontSize: 12 }}>{cat.data.length}</td>
                        <td>
                          <span className="wp-badge wp-badge-primary" style={{ fontSize: 10 }}>{cat.format}</span>
                        </td>
                        <td style={{ fontSize: 11, color: '#555' }}>
                          {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString('it-IT') : '--'}
                        </td>
                        <td style={{ fontSize: 11, color: '#555' }}>
                          {cat.versionNumber || '1.0.0'}
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              if (confirm(`Rimuovere il catalogo "${name}"?`)) {
                                dispatch({ type: 'REMOVE_CATALOG', payload: name })
                              }
                            }}
                            className="wp-button-link"
                            style={{ fontSize: 11, color: '#9b2c2c' }}
                          >
                            Rimuovi
                          </button>
                        </td>
                      </tr>
                    )
                  })}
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
