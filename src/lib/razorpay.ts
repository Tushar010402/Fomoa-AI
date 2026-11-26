import Razorpay from 'razorpay'
import crypto from 'crypto'

// Credit packages with INR pricing
export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 10,
    price: 99, // INR
    priceDisplay: '₹99',
    description: '~20M tokens',
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro Pack',
    credits: 50,
    price: 399, // INR
    priceDisplay: '₹399',
    description: '~100M tokens',
    popular: true,
    savings: '20% off',
  },
  {
    id: 'business',
    name: 'Business Pack',
    credits: 150,
    price: 999, // INR
    priceDisplay: '₹999',
    description: '~300M tokens',
    popular: false,
    savings: '33% off',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 500,
    price: 2999, // INR
    priceDisplay: '₹2,999',
    description: '~1B tokens',
    popular: false,
    savings: '40% off',
  },
]

// Initialize Razorpay instance
export function getRazorpayInstance(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials not configured')
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  })
}

// Create a Razorpay order
export async function createRazorpayOrder(
  amount: number, // Amount in paise
  currency: string = 'INR',
  receipt: string,
  notes: Record<string, string> = {}
) {
  const razorpay = getRazorpayInstance()

  const options = {
    amount,
    currency,
    receipt,
    notes,
  }

  try {
    const order = await razorpay.orders.create(options)
    return order
  } catch (error) {
    console.error('Razorpay order creation failed:', error)
    throw error
  }
}

// Verify payment signature
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET

  if (!keySecret) {
    throw new Error('Razorpay key secret not configured')
  }

  const body = orderId + '|' + paymentId
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(body)
    .digest('hex')

  return expectedSignature === signature
}

// Fetch payment details from Razorpay
export async function fetchPaymentDetails(paymentId: string) {
  const razorpay = getRazorpayInstance()

  try {
    const payment = await razorpay.payments.fetch(paymentId)
    return payment
  } catch (error) {
    console.error('Failed to fetch payment details:', error)
    throw error
  }
}

// Get package by ID
export function getPackageById(packageId: string) {
  return CREDIT_PACKAGES.find(pkg => pkg.id === packageId)
}

// Format currency for display
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Generate receipt ID
export function generateReceiptId(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return `rcpt_${timestamp}_${random}`
}
