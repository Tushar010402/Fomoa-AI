import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { createRazorpayOrder, getPackageById, generateReceiptId } from '@/lib/razorpay'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { packageId } = await request.json()

    if (!packageId) {
      return NextResponse.json({ error: 'Package ID is required' }, { status: 400 })
    }

    // Get package details
    const creditPackage = getPackageById(packageId)

    if (!creditPackage) {
      return NextResponse.json({ error: 'Invalid package' }, { status: 400 })
    }

    // Generate receipt ID
    const receiptId = generateReceiptId()

    // Create Razorpay order (amount in paise)
    const amountInPaise = creditPackage.price * 100

    const razorpayOrder = await createRazorpayOrder(
      amountInPaise,
      'INR',
      receiptId,
      {
        userId: user.id,
        packageId: creditPackage.id,
        credits: creditPackage.credits.toString(),
      }
    )

    // Create payment record in database
    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        amount: amountInPaise,
        amountDisplay: creditPackage.price,
        credits: creditPackage.credits,
        currency: 'INR',
        status: 'pending',
        razorpayOrderId: razorpayOrder.id,
        description: `${creditPackage.name} - ${creditPackage.credits} Credits`,
        notes: JSON.stringify({
          packageId: creditPackage.id,
          packageName: creditPackage.name,
          receiptId,
        }),
      },
    })

    return NextResponse.json({
      success: true,
      order: {
        id: razorpayOrder.id,
        amount: amountInPaise,
        currency: 'INR',
        receipt: receiptId,
      },
      payment: {
        id: payment.id,
        credits: creditPackage.credits,
        packageName: creditPackage.name,
      },
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      prefill: {
        name: user.name || '',
        email: user.email,
      },
    })
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
