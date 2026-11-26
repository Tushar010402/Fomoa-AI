import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your Fomoa AI account to access chat, vision, and API features.',
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: 'Sign In | Fomoa AI',
    description: 'Access your Fomoa AI account.',
    url: 'https://fomoa.cloud/login',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/login',
  },
}

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
