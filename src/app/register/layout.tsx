import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Join Fomoa AI for free. Get access to powerful AI chat, vision capabilities, and API integration.',
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'Create Account | Fomoa AI',
    description: 'Join Fomoa AI for free - AI chat, vision, and API access.',
    url: 'https://fomoa.cloud/register',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/register',
  },
}

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
