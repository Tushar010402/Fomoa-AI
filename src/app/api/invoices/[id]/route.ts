import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { generateInvoicePDF, saveInvoicePDF } from '@/lib/invoice-generator'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const invoiceId = params.id

    // Fetch invoice with payment details
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        payment: {
          select: {
            razorpayPaymentId: true,
            method: true,
            completedAt: true,
          },
        },
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Verify user owns this invoice
    if (invoice.userId !== user.id && user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if PDF already exists
    if (invoice.pdfUrl) {
      // Return redirect to existing PDF
      return NextResponse.redirect(new URL(invoice.pdfUrl, request.url))
    }

    // Generate PDF
    const pdfBuffer = await generateInvoicePDF({
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.createdAt,
      dueDate: invoice.createdAt,

      companyName: process.env.COMPANY_NAME || 'Fomoa AI',
      companyAddress: process.env.COMPANY_ADDRESS || 'India',
      companyEmail: process.env.COMPANY_EMAIL || 'billing@fomoa.cloud',
      companyGstin: process.env.COMPANY_GSTIN,

      customerName: invoice.billingName,
      customerEmail: invoice.billingEmail,
      customerAddress: invoice.billingAddress || undefined,
      customerCity: invoice.billingCity || undefined,
      customerState: invoice.billingState || undefined,
      customerZip: invoice.billingZip || undefined,
      customerCountry: invoice.billingCountry,
      customerGstin: invoice.gstin || undefined,

      items: [
        {
          description: invoice.itemDescription,
          quantity: invoice.itemQuantity,
          unitPrice: invoice.itemUnitPrice,
          total: invoice.totalAmount,
        },
      ],

      subtotal: invoice.subtotal,
      taxRate: invoice.taxRate,
      taxAmount: invoice.taxAmount,
      totalAmount: invoice.totalAmount,
      currency: invoice.currency,

      paymentMethod: invoice.payment?.method || undefined,
      transactionId: invoice.payment?.razorpayPaymentId || undefined,
    })

    // Save PDF
    const pdfUrl = await saveInvoicePDF(invoice.id, pdfBuffer)

    // Update invoice with PDF URL
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        pdfUrl,
        pdfGeneratedAt: new Date(),
      },
    })

    // Return PDF
    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Invoice-${invoice.invoiceNumber}.pdf"`,
      },
    })
  } catch (error) {
    console.error('Invoice download error:', error)
    return NextResponse.json(
      { error: 'Failed to generate invoice' },
      { status: 500 }
    )
  }
}
