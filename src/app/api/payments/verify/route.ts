import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { verifyPaymentSignature, fetchPaymentDetails } from '@/lib/razorpay'

// Generate invoice number
async function generateInvoiceNumber(): Promise<string> {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const prefix = process.env.INVOICE_PREFIX || 'INV'

  // Get count of invoices this month
  const startOfMonth = new Date(year, now.getMonth(), 1)
  const endOfMonth = new Date(year, now.getMonth() + 1, 0)

  const count = await prisma.invoice.count({
    where: {
      createdAt: {
        gte: startOfMonth,
        lte: endOfMonth,
      },
    },
  })

  const sequence = String(count + 1).padStart(4, '0')
  return `${prefix}-${year}${month}-${sequence}`
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json()

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing payment verification details' },
        { status: 400 }
      )
    }

    // Find the payment record
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
      include: { user: true },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // Verify user owns this payment
    if (payment.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if already processed
    if (payment.status === 'completed') {
      return NextResponse.json({
        success: true,
        message: 'Payment already processed',
        payment: {
          id: payment.id,
          credits: payment.credits,
          status: payment.status,
        },
      })
    }

    // Verify signature
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    )

    if (!isValid) {
      // Mark payment as failed
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'failed' },
      })

      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      )
    }

    // Fetch payment details from Razorpay
    let paymentDetails: Record<string, unknown> = {}
    try {
      paymentDetails = await fetchPaymentDetails(razorpay_payment_id) as unknown as Record<string, unknown>
    } catch (error) {
      console.error('Failed to fetch payment details:', error)
    }

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber()

    // Calculate tax (GST 18%)
    const subtotal = payment.amountDisplay
    const taxRate = 18
    const taxAmount = (subtotal * taxRate) / 100
    const totalAmount = subtotal // Tax is inclusive

    // Parse notes for package info
    let packageName = 'Fomoa AI Credits'
    try {
      const notes = JSON.parse(payment.notes || '{}')
      packageName = notes.packageName || packageName
    } catch {}

    // Update payment and add credits in a transaction
    const [updatedPayment, updatedUser, invoice] = await prisma.$transaction([
      // Update payment status
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'completed',
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          completedAt: new Date(),
          method: paymentDetails.method as string || null,
          bank: paymentDetails.bank as string || null,
          wallet: paymentDetails.wallet as string || null,
          vpa: paymentDetails.vpa as string || null,
          cardLast4: (paymentDetails.card as Record<string, unknown>)?.last4 as string || null,
          cardNetwork: (paymentDetails.card as Record<string, unknown>)?.network as string || null,
        },
      }),

      // Add credits to user
      prisma.user.update({
        where: { id: user.id },
        data: {
          credits: {
            increment: payment.credits,
          },
        },
      }),

      // Create invoice
      prisma.invoice.create({
        data: {
          paymentId: payment.id,
          userId: user.id,
          invoiceNumber,
          subtotal: subtotal / (1 + taxRate / 100), // Subtotal before tax
          taxRate,
          taxAmount: subtotal - subtotal / (1 + taxRate / 100),
          totalAmount: subtotal,
          currency: 'INR',
          billingName: user.name || user.email,
          billingEmail: user.email,
          itemDescription: `${packageName} - ${payment.credits} Credits`,
          itemQuantity: 1,
          itemUnitPrice: subtotal,
          status: 'paid',
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
      payment: {
        id: updatedPayment.id,
        credits: updatedPayment.credits,
        status: updatedPayment.status,
        method: updatedPayment.method,
      },
      invoice: {
        id: invoice.id,
        number: invoice.invoiceNumber,
      },
      newBalance: updatedUser.credits,
    })
  } catch (error) {
    console.error('Verify payment error:', error)
    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    )
  }
}
