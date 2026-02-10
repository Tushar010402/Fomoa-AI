'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, MessageSquare, Key, FileText, LogIn, UserPlus, Code2, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  isLoggedIn: boolean
}

export default function MobileNav({ isLoggedIn }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        menuRef.current &&
        buttonRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    // Handle escape key
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscapeKey)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscapeKey)
    }
  }, [isOpen])

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <div className="md:hidden">
      {/* Menu Button */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-slate-600 hover:text-slate-800 transition-colors rounded-lg hover:bg-royal-100"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-black/60 z-40 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Menu Panel */}
      <div
        ref={menuRef}
        className={cn(
          'fixed top-16 right-0 w-64 h-[calc(100vh-4rem)] bg-white border-l border-royal-200 z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <nav className="p-4 space-y-2">
          {/* SEO Links - Hidden visually */}
          <div className="sr-only">
            <Link href="/docs">Documentation</Link>
            <Link href="/blog">Blog</Link>
          </div>

          {isLoggedIn ? (
            <>
              <NavLink href="/chat" icon={<MessageSquare className="w-5 h-5" />}>
                Chat
              </NavLink>
              <NavLink href="/vibe" icon={<Code2 className="w-5 h-5" />}>
                Vibe IDE
              </NavLink>
              <NavLink href="/dashboard" icon={<Key className="w-5 h-5" />} primary>
                Dashboard
              </NavLink>
            </>
          ) : (
            <>
              <NavLink href="/login" icon={<LogIn className="w-5 h-5" />}>
                Sign In
              </NavLink>
              <NavLink href="/register" icon={<UserPlus className="w-5 h-5" />} primary>
                Get Started
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </div>
  )
}

function NavLink({
  href,
  icon,
  children,
  primary = false,
}: {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
  primary?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
        primary
          ? 'bg-primary-600 text-slate-800 hover:bg-primary-700'
          : 'text-slate-600 hover:text-slate-800 hover:bg-royal-100'
      )}
    >
      {icon}
      <span className="font-medium">{children}</span>
    </Link>
  )
}
