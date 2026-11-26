import PDFDocument from 'pdfkit'
import { PassThrough } from 'stream'
import fs from 'fs'
import path from 'path'

interface InvoiceData {
  invoiceNumber: string
  invoiceDate: Date
  dueDate?: Date

  // Company details
  companyName: string
  companyAddress: string
  companyEmail: string
  companyGstin?: string

  // Customer details
  customerName: string
  customerEmail: string
  customerAddress?: string
  customerCity?: string
  customerState?: string
  customerZip?: string
  customerCountry?: string
  customerGstin?: string

  // Items
  items: Array<{
    description: string
    quantity: number
    unitPrice: number
    total: number
  }>

  // Totals
  subtotal: number
  taxRate: number
  taxAmount: number
  totalAmount: number
  currency: string

  // Payment details
  paymentMethod?: string
  paymentId?: string
  transactionId?: string
}

// Format currency
function formatCurrency(amount: number, currency: string = 'INR'): string {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Format date
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export async function generateInvoicePDF(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: `Invoice ${data.invoiceNumber}`,
          Author: 'Fomoa AI',
          Subject: 'Invoice',
          Creator: 'Fomoa AI Billing System',
        },
      })

      const buffers: Buffer[] = []
      const passThrough = new PassThrough()

      passThrough.on('data', (chunk: Buffer) => buffers.push(chunk))
      passThrough.on('end', () => resolve(Buffer.concat(buffers)))
      passThrough.on('error', reject)

      doc.pipe(passThrough)

      const pageWidth = doc.page.width - 100
      const pageHeight = doc.page.height

      // Colors
      const primaryColor = '#22d3ee' // Cyan
      const darkColor = '#1a1a2e'
      const grayColor = '#6b7280'
      const lightGray = '#f3f4f6'

      // ===================
      // WATERMARK (Background)
      // ===================
      doc.save()
      doc.rotate(-45, { origin: [pageWidth / 2 + 50, pageHeight / 2] })
      doc.fontSize(80)
      doc.fillColor('#f0f0f0')
      doc.opacity(0.1)
      doc.text('FOMOA AI', 100, pageHeight / 2 - 50, {
        align: 'center',
      })
      doc.restore()
      doc.opacity(1)

      // ===================
      // HEADER
      // ===================
      let y = 50

      // Logo placeholder (gradient box with text)
      doc.save()
      const logoSize = 50

      // Draw logo background
      doc.roundedRect(50, y, logoSize, logoSize, 8)
      doc.fill(primaryColor)

      // Logo text
      doc.fontSize(24)
      doc.fillColor('white')
      doc.text('F', 67, y + 12)
      doc.restore()

      // Company name
      doc.fontSize(24)
      doc.fillColor(darkColor)
      doc.text('Fomoa AI', 110, y + 5)

      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text('AI-Powered Intelligence Platform', 110, y + 32)

      // Invoice title (right side)
      doc.fontSize(28)
      doc.fillColor(darkColor)
      doc.text('INVOICE', 400, y, { align: 'right' })

      y = 120

      // ===================
      // INVOICE DETAILS BOX
      // ===================
      doc.roundedRect(50, y, pageWidth, 80, 5)
      doc.fill('#f8fafc')

      // Invoice number
      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text('Invoice Number', 70, y + 15)
      doc.fontSize(12)
      doc.fillColor(darkColor)
      doc.text(data.invoiceNumber, 70, y + 30)

      // Invoice date
      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text('Invoice Date', 220, y + 15)
      doc.fontSize(12)
      doc.fillColor(darkColor)
      doc.text(formatDate(data.invoiceDate), 220, y + 30)

      // Due date
      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text('Due Date', 370, y + 15)
      doc.fontSize(12)
      doc.fillColor(darkColor)
      doc.text(data.dueDate ? formatDate(data.dueDate) : 'Paid', 370, y + 30)

      // Status badge
      const statusX = 450
      doc.roundedRect(statusX, y + 50, 80, 22, 4)
      doc.fill('#10b981')
      doc.fontSize(10)
      doc.fillColor('white')
      doc.text('PAID', statusX + 25, y + 56)

      y = 220

      // ===================
      // BILL TO / FROM
      // ===================

      // From (Company)
      doc.fontSize(10)
      doc.fillColor(primaryColor)
      doc.text('FROM', 50, y)

      doc.fontSize(12)
      doc.fillColor(darkColor)
      doc.text(data.companyName, 50, y + 18)

      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text(data.companyEmail, 50, y + 35)
      doc.text(data.companyAddress, 50, y + 50)
      if (data.companyGstin) {
        doc.text(`GSTIN: ${data.companyGstin}`, 50, y + 65)
      }

      // To (Customer)
      doc.fontSize(10)
      doc.fillColor(primaryColor)
      doc.text('BILL TO', 350, y)

      doc.fontSize(12)
      doc.fillColor(darkColor)
      doc.text(data.customerName, 350, y + 18)

      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text(data.customerEmail, 350, y + 35)
      if (data.customerAddress) {
        doc.text(data.customerAddress, 350, y + 50)
      }
      if (data.customerCity || data.customerState) {
        doc.text(
          [data.customerCity, data.customerState, data.customerZip].filter(Boolean).join(', '),
          350,
          y + 65
        )
      }
      if (data.customerGstin) {
        doc.text(`GSTIN: ${data.customerGstin}`, 350, y + 80)
      }

      y = 340

      // ===================
      // ITEMS TABLE
      // ===================

      // Table header
      doc.roundedRect(50, y, pageWidth, 35, 5)
      doc.fill(darkColor)

      doc.fontSize(10)
      doc.fillColor('white')
      doc.text('Description', 70, y + 12)
      doc.text('Qty', 320, y + 12, { width: 50, align: 'center' })
      doc.text('Unit Price', 380, y + 12, { width: 70, align: 'right' })
      doc.text('Amount', 460, y + 12, { width: 70, align: 'right' })

      y += 45

      // Table rows
      data.items.forEach((item, index) => {
        const rowY = y + index * 40

        // Alternating row background
        if (index % 2 === 0) {
          doc.rect(50, rowY - 5, pageWidth, 35)
          doc.fill(lightGray)
        }

        doc.fontSize(11)
        doc.fillColor(darkColor)
        doc.text(item.description, 70, rowY + 8, { width: 230 })

        doc.fillColor(grayColor)
        doc.text(item.quantity.toString(), 320, rowY + 8, { width: 50, align: 'center' })
        doc.text(formatCurrency(item.unitPrice, data.currency), 380, rowY + 8, { width: 70, align: 'right' })

        doc.fillColor(darkColor)
        doc.text(formatCurrency(item.total, data.currency), 460, rowY + 8, { width: 70, align: 'right' })
      })

      y += data.items.length * 40 + 20

      // ===================
      // TOTALS
      // ===================

      // Subtotal
      doc.fontSize(10)
      doc.fillColor(grayColor)
      doc.text('Subtotal', 380, y, { width: 70, align: 'right' })
      doc.fillColor(darkColor)
      doc.text(formatCurrency(data.subtotal, data.currency), 460, y, { width: 70, align: 'right' })

      y += 20

      // Tax
      doc.fillColor(grayColor)
      doc.text(`GST (${data.taxRate}%)`, 380, y, { width: 70, align: 'right' })
      doc.fillColor(darkColor)
      doc.text(formatCurrency(data.taxAmount, data.currency), 460, y, { width: 70, align: 'right' })

      y += 25

      // Total
      doc.roundedRect(350, y - 5, pageWidth - 300, 35, 5)
      doc.fill(primaryColor)

      doc.fontSize(12)
      doc.fillColor('white')
      doc.text('Total Amount', 370, y + 5, { width: 80 })
      doc.fontSize(14)
      doc.text(formatCurrency(data.totalAmount, data.currency), 460, y + 3, { width: 70, align: 'right' })

      y += 60

      // ===================
      // PAYMENT INFO
      // ===================
      if (data.paymentMethod || data.transactionId) {
        doc.roundedRect(50, y, pageWidth, 60, 5)
        doc.fill('#f0fdf4')

        doc.fontSize(10)
        doc.fillColor('#166534')
        doc.text('Payment Information', 70, y + 12)

        doc.fontSize(10)
        doc.fillColor(grayColor)

        let paymentY = y + 30
        if (data.paymentMethod) {
          doc.text(`Payment Method: ${data.paymentMethod.toUpperCase()}`, 70, paymentY)
          paymentY += 15
        }
        if (data.transactionId) {
          doc.text(`Transaction ID: ${data.transactionId}`, 70, paymentY)
        }

        y += 80
      }

      // ===================
      // FOOTER
      // ===================
      const footerY = pageHeight - 100

      // Divider line
      doc.moveTo(50, footerY)
      doc.lineTo(50 + pageWidth, footerY)
      doc.strokeColor('#e5e7eb')
      doc.stroke()

      // Thank you message
      doc.fontSize(12)
      doc.fillColor(darkColor)
      doc.text('Thank you for your business!', 50, footerY + 20, { align: 'center', width: pageWidth })

      doc.fontSize(9)
      doc.fillColor(grayColor)
      doc.text(
        'This is a computer-generated invoice and does not require a signature.',
        50,
        footerY + 40,
        { align: 'center', width: pageWidth }
      )
      doc.text(
        `${data.companyName} | ${data.companyEmail} | ${data.companyAddress}`,
        50,
        footerY + 55,
        { align: 'center', width: pageWidth }
      )

      // ===================
      // WATERMARK LOGO (Bottom right corner)
      // ===================
      doc.save()
      doc.opacity(0.1)
      doc.fontSize(60)
      doc.fillColor(primaryColor)
      doc.text('⚡', pageWidth - 30, footerY - 80)
      doc.restore()

      // Finalize PDF
      doc.end()
    } catch (error) {
      reject(error)
    }
  })
}

export async function saveInvoicePDF(invoiceId: string, pdfBuffer: Buffer): Promise<string> {
  const invoicesDir = path.join(process.cwd(), 'public', 'invoices')

  // Create directory if not exists
  if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir, { recursive: true })
  }

  const filename = `${invoiceId}.pdf`
  const filepath = path.join(invoicesDir, filename)

  fs.writeFileSync(filepath, pdfBuffer)

  return `/invoices/${filename}`
}
