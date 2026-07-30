export default function Aiuto() {
  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Aiuto
        </h1>
      </div>

      <div style={{ padding: 12, maxWidth: 600 }}>
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Guida Rapida</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.6 }}>
              <p style={{ marginBottom: 8 }}><strong>Importare un catalogo:</strong> Vai su "Gestione &gt; Importa JSON" e carica il file.</p>
              <p style={{ marginBottom: 8 }}><strong>Modificare i dati:</strong> Doppio clic su una cella della tabella per modificarla.</p>
              <p style={{ marginBottom: 8 }}><strong>Esportare:</strong> Usa "Esporta JSON" per scaricare il catalogo attivo.</p>
              <p><strong>Eliminare:</strong> Seleziona le righe e clicca "Sposta nel cestino".</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
