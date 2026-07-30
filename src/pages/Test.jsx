export default function Test() {
  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          Test
        </h1>
      </div>

      <div style={{ padding: 12, maxWidth: 600 }}>
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Sezione Test</span>
          </div>
          <div className="wp-metabox-body">
            <p style={{ fontSize: 12, color: '#555' }}>
              Questa sezione e in fase di sviluppo.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
