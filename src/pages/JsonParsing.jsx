export default function JsonParsing() {
  return (
    <div>
      <div className="wp-title-row">
        <h1 className="text-heading" style={{ fontSize: 22, fontWeight: 400, color: '#333', lineHeight: 1.2 }}>
          JSON Parsing
        </h1>
      </div>

      <div style={{ padding: 12, maxWidth: 700 }}>

        {/* Come funziona il parser */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header">
            <span>Come funziona il parser</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 10 }}>
                Quando carichi un file JSON, il parser lo analizza e rileva automaticamente la struttura dei dati.
                Il nome del catalogo viene dal nome del file (senza estensione <code>.json</code>).
              </p>
              <p style={{ marginBottom: 10 }}>
                Il parser supporta <strong>tre formati</strong> principali e li gestisce in modo trasparente:
              </p>
              <ol style={{ paddingLeft: 20, margin: 0 }}>
                <li style={{ marginBottom: 6 }}><strong>Array diretto</strong> — un array di oggetti</li>
                <li style={{ marginBottom: 6 }}><strong>Wrapper con chiave</strong> — un oggetto che contiene un array in una delle sue chiavi</li>
                <li><strong>Oggetto singolo</strong> — un singolo oggetto prodotto</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Formato 1: Array */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header">
            <span>1. Formato Array (consigliato)</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 10 }}>
                Il formato più semplice e diretto. Il file contiene un array di oggetti, dove ogni oggetto è un prodotto.
                Questo è il formato che viene generato quando esporti i cataloghi dal sito.
              </p>
              <div style={{
                background: '#1e1e1e',
                color: '#d4d4d4',
                borderRadius: 4,
                padding: 14,
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                lineHeight: 1.6,
                overflowX: 'auto',
                marginBottom: 10,
              }}>
{`[
  {
    "codice": "PROD001",
    "nome": "Product Name",
    "descrizione": "Description here",
    "prezzo": "29.90",
    "immagine": "product001.jpg"
  },
  {
    "codice": "PROD002",
    "nome": "Another Product",
    "descrizione": "Another description",
    "prezzo": "15.50",
    "immagine": "product002.jpg"
  }
]`}
              </div>
              <p style={{ margin: 0 }}>
                <span className="wp-badge wp-badge-primary" style={{ fontSize: 10 }}>formato</span>{' '}
                Rilevato come <strong>"array"</strong> — il parser usa direttamente l'array.
              </p>
            </div>
          </div>
        </div>

        {/* Formato 2: Wrapper */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header">
            <span>2. Formato Wrapper con chiave</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 10 }}>
                Se il file contiene un oggetto con una chiave che punta a un array, il parser estrae automaticamente
                quell'array. La chiave trovata diventa il "formato" del catalogo.
              </p>
              <div style={{
                background: '#1e1e1e',
                color: '#d4d4d4',
                borderRadius: 4,
                padding: 14,
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                lineHeight: 1.6,
                overflowX: 'auto',
                marginBottom: 10,
              }}>
{`{
  "products": [
    {
      "codice": "PROD001",
      "nome": "Product Name",
      "prezzo": "29.90"
    }
  ]
}`}
              </div>
              <p style={{ margin: 0 }}>
                <span className="wp-badge wp-badge-primary" style={{ fontSize: 10 }}>formato</span>{' '}
                Rilevato come <strong>"products"</strong> — il parser usa <code>json["products"]</code> come array dati.
              </p>
              <p style={{ marginTop: 10 }}>
                La chiave può essere qualunque nome: <code>products</code>, <code>items</code>, <code>data</code>,
                <code> catalogo</code>, ecc. L'importante è che il suo valore sia un array.
              </p>
            </div>
          </div>
        </div>

        {/* Formato 3: Oggetto singolo */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header">
            <span>3. Formato Oggetto singolo</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 10 }}>
                Se il file contiene un singolo oggetto (non è un array e non ha chiavi con valori array),
                il parser lo wrappa in un array da un solo elemento.
              </p>
              <div style={{
                background: '#1e1e1e',
                color: '#d4d4d4',
                borderRadius: 4,
                padding: 14,
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                lineHeight: 1.6,
                overflowX: 'auto',
                marginBottom: 10,
              }}>
{`{
  "codice": "PROD001",
  "nome": "Product Name",
  "descrizione": "Single product",
  "prezzo": "29.90"
}`}
              </div>
              <p style={{ margin: 0 }}>
                <span className="wp-badge wp-badge-primary" style={{ fontSize: 10 }}>formato</span>{' '}
                Rilevato come <strong>"object"</strong> — il catalogo conterrà 1 prodotto.
              </p>
            </div>
          </div>
        </div>

        {/* Campi supportati */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header">
            <span>Campi supportati</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 10 }}>
                Ogni oggetto prodotto può contenere <strong>qualsiasi campo</strong>. Non esiste un schema obbligatorio.
                I campi vengono visualizzati come colonne nella tabella dell'editor.
              </p>
              <p style={{ marginBottom: 10 }}>
                Campi comunemente usati:
              </p>
              <table className="wp-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Campo</th>
                    <th>Descrizione</th>
                    <th>Tipo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 11 }}>codice</td>
                    <td>Codice identificativo del prodotto</td>
                    <td>stringa</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 11 }}>nome</td>
                    <td>Nome o titolo del prodotto</td>
                    <td>stringa</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 11 }}>descrizione</td>
                    <td>Descrizione testuale</td>
                    <td>stringa</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 11 }}>prezzo</td>
                    <td>Prezzo (come stringa)</td>
                    <td>stringa</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: 11 }}>immagine</td>
                    <td>Nome file dell'immagine</td>
                    <td>stringa</td>
                  </tr>
                </tbody>
              </table>
              <p style={{ marginTop: 10 }}>
                Puoi aggiungere campi personalizzati: ogni chiave presente negli oggetti diventerà una colonna editabile.
              </p>
            </div>
          </div>
        </div>

        {/* Errori comuni */}
        <div className="wp-metabox" style={{ marginBottom: 12 }}>
          <div className="wp-metabox-header">
            <span>Errori comuni</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <table className="wp-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Errore</th>
                    <th>Causa</th>
                    <th>Soluzione</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ color: '#9b2c2c' }}>File JSON non valido</td>
                    <td>Sintassi JSON errata (virgola mancante, parentesi, ecc.)</td>
                    <td>Valida il file con un tool online o un editor con linting</td>
                  </tr>
                  <tr>
                    <td style={{ color: '#9b2c2c' }}>Il file non contiene dati validi</td>
                    <td>Il file è un array vuoto <code>[]</code> o un oggetto senza array</td>
                    <td>Assicurati che il file contenga almeno un prodotto</td>
                  </tr>
                  <tr>
                    <td style={{ color: '#9b2c2c' }}>Seleziona un file .json</td>
                    <td>Il file non ha estensione <code>.json</code></td>
                    <td>Rinomina il file aggiungendo <code>.json</code></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Consigli */}
        <div className="wp-metabox">
          <div className="wp-metabox-header">
            <span>Consigli pratici</span>
          </div>
          <div className="wp-metabox-body">
            <div style={{ fontSize: 12, color: '#333', lineHeight: 1.7 }}>
              <p style={{ marginBottom: 8 }}>
                <strong>1.</strong> Esporta un catalogo esistente dalla pagina "Esporta JSON" per vedere un esempio reale
                di come devono essere strutturati i dati.
              </p>
              <p style={{ marginBottom: 8 }}>
                <strong>2.</strong> I valori numerici (prezzi, quantita') dovrebbero essere stringhe, non numeri puri,
                per evitare problemi di formattazione.
              </p>
              <p style={{ marginBottom: 8 }}>
                <strong>3.</strong> I nomi delle chiavi diventano le intestazioni delle colonne nella tabella.
                Usa nomi chiari e concisi.
              </p>
              <p style={{ marginBottom: 8 }}>
                <strong>4.</strong> Puoi importare piu' file JSON contemporaneamente: trascinali nella zona di upload
                o selezionali tutti insieme.
              </p>
              <p style={{ margin: 0 }}>
                <strong>5.</strong> Il nome del catalogo e' derivato dal nome del file. Usa nomi significativi
                (es. <code>catalogo-2025.json</code> invece di <code>data.json</code>).
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
