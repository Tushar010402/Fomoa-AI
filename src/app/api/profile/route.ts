import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'

// GET user profile
export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    })

    // Return empty profile structure if none exists
    if (!profile) {
      return NextResponse.json({
        profile: {
          fullName: user.name || '',
          nickname: '',
          phone: '',
          dateOfBirth: '',
          jobTitle: '',
          department: '',
          companyName: '',
          managerName: '',
          managerEmail: '',
          workEmail: user.email,
          contacts: [],
          preferredTone: 'professional',
          preferredLanguage: 'en',
          signatureStyle: '',
          companyAddress: '',
        }
      })
    }

    return NextResponse.json({
      profile: {
        ...profile,
        contacts: JSON.parse(profile.contacts || '[]'),
      }
    })
  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
  }
}

// POST/PUT update user profile
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      fullName,
      nickname,
      phone,
      dateOfBirth,
      jobTitle,
      department,
      companyName,
      managerName,
      managerEmail,
      workEmail,
      contacts,
      preferredTone,
      preferredLanguage,
      signatureStyle,
      companyAddress,
    } = body

    const profile = await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {
        fullName,
        nickname,
        phone,
        dateOfBirth,
        jobTitle,
        department,
        companyName,
        managerName,
        managerEmail,
        workEmail,
        contacts: JSON.stringify(contacts || []),
        preferredTone,
        preferredLanguage,
        signatureStyle,
        companyAddress,
      },
      create: {
        userId: user.id,
        fullName,
        nickname,
        phone,
        dateOfBirth,
        jobTitle,
        department,
        companyName,
        managerName,
        managerEmail,
        workEmail,
        contacts: JSON.stringify(contacts || []),
        preferredTone: preferredTone || 'professional',
        preferredLanguage: preferredLanguage || 'en',
        signatureStyle,
        companyAddress,
      },
    })

    // Also update user name if fullName provided
    if (fullName) {
      await prisma.user.update({
        where: { id: user.id },
        data: { name: fullName }
      })
    }

    return NextResponse.json({
      success: true,
      profile: {
        ...profile,
        contacts: JSON.parse(profile.contacts || '[]'),
      }
    })
  } catch (error) {
    console.error('Profile update error:', error)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
