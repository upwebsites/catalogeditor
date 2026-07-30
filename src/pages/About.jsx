export default function About() {
  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>Informazioni</h1>
      </div>

      <div style={{ padding: 12, maxWidth: 600 }}>
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Catalog Editor v1.0.0</span>
          </div>
          <div className="wp-metabox-body">
            <p style={{ fontSize: 12, color: '#333', marginBottom: 12 }}>
              Editor per cataloghi JSON. Importa, visualizza, modifica ed esporta i tuoi cataloghi prodotti.
            </p>
            <table className="form-table" style={{ width: '100%' }}>
              <tbody>
                <tr>
                  <th scope="row">Versione</th>
                  <td style={{ fontSize: 12, color: '#555' }}>1.0.0</td>
                </tr>
                <tr>
                  <th scope="row">Tecnologie</th>
                  <td style={{ fontSize: 12, color: '#555' }}>React, Vite, Tailwind CSS</td>
                </tr>
                <tr>
                  <th scope="row">Archiviazione</th>
                  <td style={{ fontSize: 12, color: '#555' }}>localStorage del browser</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
