import { jsPDF } from 'jspdf'

function formatCurrency(val) {
  return val.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function generatePreventivoPdf(preventivo) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  let y = 20

  // Header
  doc.setFillColor(33, 117, 155)
  doc.rect(0, 0, pageWidth, 35, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('PREVENTIVO', margin, 18)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(`N. ${preventivo.number}`, margin, 28)
  doc.text(`Data: ${preventivo.date}`, pageWidth - margin, 18, { align: 'right' })
  doc.text(`Scadenza: ${preventivo.validUntil || '--'}`, pageWidth - margin, 28, { align: 'right' })

  y = 45

  // Client info
  doc.setTextColor(51, 51, 51)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('DESTINATARIO', margin, y)
  y += 6

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  const client = preventivo.client || {}
  if (client.company) { doc.text(client.company, margin, y); y += 5 }
  if (client.name) { doc.text(`Attn: ${client.name}`, margin, y); y += 5 }
  if (client.vatNumber) { doc.text(`P.IVA: ${client.vatNumber}`, margin, y); y += 5 }
  if (client.address) { doc.text(client.address, margin, y); y += 5 }
  if (client.city) { doc.text(client.city, margin, y); y += 5 }
  if (client.phone) { doc.text(`Tel: ${client.phone}`, margin, y); y += 5 }
  if (client.email) { doc.text(`Email: ${client.email}`, margin, y); y += 5 }

  y += 5

  // Items table
  doc.setFillColor(240, 240, 240)
  doc.rect(margin, y, pageWidth - 2 * margin, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  const cols = [margin, margin + 60, margin + 80, margin + 95, margin + 110, margin + 125, margin + 140]
  doc.text('Descrizione', cols[0] + 2, y + 5.5)
  doc.text('Q.tà', cols[1] + 2, y + 5.5)
  doc.text('Prezzo', cols[2] + 2, y + 5.5)
  doc.text('Sconto', cols[3] + 2, y + 5.5)
  doc.text('Magg.', cols[4] + 2, y + 5.5)
  doc.text('IVA', cols[5] + 2, y + 5.5)
  doc.text('Totale', cols[6] + 2, y + 5.5)
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)

  const items = preventivo.items || []
  items.forEach((item, idx) => {
    if (y > 260) {
      doc.addPage()
      y = 20
    }

    if (idx % 2 === 1) {
      doc.setFillColor(249, 249, 249)
      doc.rect(margin, y, pageWidth - 2 * margin, 6, 'F')
    }

    const qty = parseFloat(item.quantity) || 0
    const price = parseFloat(item.unitPrice) || 0
    const disc = parseFloat(item.discount) || 0
    const mark = parseFloat(item.markup) || 0
    const iva = parseFloat(item.ivaRate) || 0
    let lineTotal = qty * price
    lineTotal *= (1 - disc / 100)
    lineTotal *= (1 + mark / 100)
    lineTotal *= (1 + iva / 100)

    doc.text(item.description || '', cols[0] + 2, y + 4)
    doc.text(String(qty), cols[1] + 2, y + 4)
    doc.text(formatCurrency(price), cols[2] + 2, y + 4)
    doc.text(disc > 0 ? `${disc}%` : '--', cols[3] + 2, y + 4)
    doc.text(mark > 0 ? `${mark}%` : '--', cols[4] + 2, y + 4)
    doc.text(`${iva}%`, cols[5] + 2, y + 4)
    doc.text(`€ ${formatCurrency(lineTotal)}`, cols[6] + 2, y + 4)
    y += 6
  })

  y += 3

  // Totals
  const totalsX = pageWidth - margin - 60
  const totalsValX = pageWidth - margin - 2

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)

  doc.text('Subtotale:', totalsX, y)
  doc.text(`€ ${formatCurrency(preventivo.subtotal || 0)}`, totalsValX, y, { align: 'right' })
  y += 5

  if ((preventivo.totalDiscount || 0) > 0) {
    doc.setTextColor(155, 44, 44)
    doc.text(`Sconti: -€ ${formatCurrency(preventivo.totalDiscount)}`, totalsX, y)
    doc.text(`-€ ${formatCurrency(preventivo.totalDiscount)}`, totalsValX, y, { align: 'right' })
    doc.setTextColor(51, 51, 51)
    y += 5
  }

  if ((preventivo.totalMarkup || 0) > 0) {
    doc.text(`Maggiorazioni: +€ ${formatCurrency(preventivo.totalMarkup)}`, totalsX, y)
    doc.text(`+€ ${formatCurrency(preventivo.totalMarkup)}`, totalsValX, y, { align: 'right' })
    y += 5
  }

  doc.text(`IVA:`, totalsX, y)
  doc.text(`€ ${formatCurrency(preventivo.totalIva || 0)}`, totalsValX, y, { align: 'right' })
  y += 6

  // Grand total
  doc.setFillColor(33, 117, 155)
  doc.rect(totalsX - 5, y - 4, 67, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('TOTALE:', totalsX, y + 1)
  doc.text(`€ ${formatCurrency(preventivo.grandTotal || 0)}`, totalsValX, y + 1, { align: 'right' })

  y += 14

  // Payment terms
  if (preventivo.paymentTerms) {
    doc.setTextColor(51, 51, 51)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('CONDIZIONI DI PAGAMENTO', margin, y)
    y += 6
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(preventivo.paymentTerms, margin, y)
    if (preventivo.paymentNotes) {
      y += 5
      doc.text(preventivo.paymentNotes, margin, y)
    }
    y += 8
  }

  // Notes
  if (preventivo.notes) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('NOTE', margin, y)
    y += 6
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    const noteLines = doc.splitTextToSize(preventivo.notes, pageWidth - 2 * margin)
    doc.text(noteLines, margin, y)
    y += noteLines.length * 4 + 5
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 15
  doc.setTextColor(150, 150, 150)
  doc.setFontSize(7)
  doc.text('Documento generato da Catalog Editor', margin, footerY)
  doc.text(new Date().toLocaleString('it-IT'), pageWidth - margin, footerY, { align: 'right' })

  return doc
}

export function downloadPreventivoPdf(preventivo) {
  const doc = generatePreventivoPdf(preventivo)
  doc.save(`${preventivo.number || 'preventivo'}.pdf`)
}
