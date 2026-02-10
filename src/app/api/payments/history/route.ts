import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Fetch payments with invoices
    const payments = await prisma.payment.findMany({
      where: { userId: user.id },
      include: {
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            totalAmount: true,
            status: true,
            pdfUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    // Get total count
    const total = await prisma.payment.count({
      where: { userId: user.id },
    })

    // Format payments for response
    const formattedPayments = payments.map(payment => ({
      id: payment.id,
      amount: payment.amountDisplay,
      credits: payment.credits,
      currency: payment.currency,
      status: payment.status,
      method: payment.method,
      description: payment.description,
      createdAt: payment.createdAt.toISOString(),
      completedAt: payment.completedAt?.toISOString() || null,
      invoice: payment.invoice ? {
        id: payment.invoice.id,
        number: payment.invoice.invoiceNumber,
        amount: payment.invoice.totalAmount,
        pdfUrl: payment.invoice.pdfUrl,
      } : null,
    }))

    return NextResponse.json({
      payments: formattedPayments,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    })
  } catch (error) {
    console.error('Payment history error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment history' },
      { status: 500 }
    )
  }
}
