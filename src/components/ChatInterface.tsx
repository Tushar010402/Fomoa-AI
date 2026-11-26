'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Sparkles,
  Send,
  Plus,
  MessageSquare,
  Image as ImageIcon,
  Trash2,
  Settings,
  LogOut,
  Menu,
  X,
  Loader2,
  User,
  Bot,
  Paperclip,
  DollarSign,
  Key,
  Mic,
  MicOff,
  Volume2,
  Presentation,
  Download,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  Pencil,
  RotateCcw,
  RefreshCw,
  Wallet,
  Zap,
  Code2,
  ScanEye,
  BarChart3,
  CornerDownLeft,
  Square,
  ArrowDown,
  FlaskConical,
  Sparkle,
} from 'lucide-react'
import { cn, formatCurrency, timeAgo, fileToBase64, isImageFile } from '@/lib/utils'
import VoiceInput from './VoiceInput'
import TextToSpeech from './TextToSpeech'
import VoiceChatButton, { VoiceChatButtonRef } from './VoiceChatButton'
import VoiceChatModal from './VoiceChatModal'
import PPTGenerator from './PPTGenerator'
import ProfileSettings from './ProfileSettings'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  imageUrl?: string | null
  createdAt: string
  versions?: string[] // All generated versions for regenerate comparison
  currentVersion?: number // Which version is displayed (0-indexed)
  status?: 'pending' | 'generating' | 'completed' | 'failed' // For background processing
}

interface Conversation {
  id: string
  title: string
  model: string
  createdAt: string
  updatedAt: string
  _count?: { messages: number }
}

interface User {
  id: string
  email: string
  name: string | null
  credits: number
  role: string
}

interface Props {
  user: User
}

// Copy button component with feedback - Modern glass style
function CopyButton({
  text,
  className = '',
  size = 'sm',
  label = ''
}: {
  text: string
  className?: string
  size?: 'sm' | 'md'
  label?: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
  const padding = size === 'sm' ? 'p-2' : 'p-2.5'

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xl transition-all duration-300 min-h-[36px] min-w-[36px] justify-center',
        padding,
        copied
          ? 'bg-accent-lime/20 text-accent-lime shadow-glow-sm'
          : 'bg-royal-100 text-slate-500 hover:text-slate-900 hover:bg-royal-200 backdrop-blur-sm border border-royal-200 hover:border-primary-500/30',
        className
      )}
      title={copied ? 'Copied!' : 'Copy'}
    >
      {copied ? (
        <Check className={iconSize} />
      ) : (
        <Copy className={iconSize} />
      )}
      {label && <span className="text-xs font-medium">{copied ? 'Copied!' : label}</span>}
    </button>
  )
}

// Code block with copy button - Modern glass style with glow
function CodeBlock({ children, className }: { children: React.ReactNode; className?: string }) {
  const [code, setCode] = useState('')
  const codeRef = useRef<HTMLPreElement>(null)

  useEffect(() => {
    if (codeRef.current) {
      setCode(codeRef.current.textContent || '')
    }
  }, [children])

  // Extract language from className (e.g., "language-javascript")
  const language = className?.replace('language-', '') || ''

  return (
    <div className="relative group my-4">
      {/* Glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-accent-violet/10 to-accent-fuchsia/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-royal-100/80 backdrop-blur-sm border border-royal-200 border-b-0 rounded-t-xl">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            {language && (
              <span className="text-xs text-slate-500 font-mono ml-3 px-2 py-0.5 bg-royal-100 rounded-md">
                {language}
              </span>
            )}
          </div>
          <CopyButton text={code} size="sm" />
        </div>

        {/* Code content */}
        <pre
          ref={codeRef}
          className="bg-white/90 backdrop-blur-sm border border-royal-200 border-t-0 rounded-b-xl p-4 overflow-x-auto text-sm font-mono text-slate-700 leading-relaxed"
        >
          {children}
        </pre>
      </div>
    </div>
  )
}

// User avatar with initials and gradient - Modern with glow
function UserAvatar({ name, email }: { name?: string | null; email: string }) {
  const displayName = name || email
  const initials = displayName
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  // Generate consistent color based on email - using new accent colors
  const colors = [
    'from-primary-400 to-primary-600',
    'from-accent-violet to-purple-600',
    'from-accent-lime to-green-600',
    'from-orange-400 to-orange-600',
    'from-accent-fuchsia to-pink-600',
    'from-accent-cyan to-cyan-600',
    'from-indigo-400 to-indigo-600',
    'from-teal-400 to-teal-600',
  ]
  const colorIndex = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
  const gradientClass = colors[colorIndex]

  return (
    <div className="relative flex-shrink-0">
      {/* Glow effect */}
      <div className={cn(
        'absolute inset-0 rounded-xl blur-md opacity-50 bg-gradient-to-br',
        gradientClass
      )} />
      <div className={cn(
        'relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-slate-800 font-semibold text-sm bg-gradient-to-br shadow-lg border border-royal-200',
        gradientClass
      )}>
        {initials || 'U'}
      </div>
    </div>
  )
}

// Fomoa AI avatar - Modern with orbital animation
function FomoaAvatar({ isThinking = false }: { isThinking?: boolean }) {
  return (
    <div className="relative flex-shrink-0">
      {/* Glow effect */}
      <div className={cn(
        'absolute inset-0 rounded-xl bg-gradient-to-br from-primary-400 to-accent-violet blur-lg transition-opacity duration-500',
        isThinking ? 'opacity-60 animate-pulse' : 'opacity-30'
      )} />

      {/* Orbital rings when thinking */}
      {isThinking && (
        <>
          <div className="absolute inset-[-4px] rounded-full border border-primary-400/30 animate-spin" style={{ animationDuration: '3s' }} />
          <div className="absolute inset-[-8px] rounded-full border border-accent-violet/20 animate-spin" style={{ animationDuration: '5s', animationDirection: 'reverse' }} />
        </>
      )}

      <div className={cn(
        'relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-300 bg-gradient-to-br from-primary-400 to-accent-violet shadow-lg border border-white/20',
        isThinking && 'shadow-glow-cyan'
      )}>
        <Sparkles className={cn(
          'w-5 h-5 text-slate-800 transition-transform duration-300',
          isThinking && 'animate-pulse scale-110'
        )} />
      </div>
    </div>
  )
}

// Quick Options component - clickable buttons like Claude Code
interface QuickOption {
  question: string
  options: string[]
}

// Smart question detection and option generation
function detectQuestionsAndGenerateOptions(content: string): { cleanContent: string; quickOptions: QuickOption | null } {
  // First check for explicit [QUICK_OPTIONS] format
  const explicitMatch = content.match(/\[QUICK_OPTIONS\][\s\S]*?question:\s*([^\n]+)[\s\S]*?options:\s*([^\n]+)[\s\S]*?\[\/QUICK_OPTIONS\]/)
  if (explicitMatch) {
    const question = explicitMatch[1].trim()
    const options = explicitMatch[2].split('|').map(o => o.trim()).filter(Boolean)
    const cleanContent = content.replace(/\[QUICK_OPTIONS\][\s\S]*?\[\/QUICK_OPTIONS\]/g, '').trim()
    return { cleanContent, quickOptions: { question, options } }
  }

  // Smart detection: Look for questions in the content
  const lowerContent = content.toLowerCase()

  // Detect if AI is asking for information
  const isAskingQuestions = (
    content.includes('?') && (
      lowerContent.includes('your name') ||
      lowerContent.includes('manager') ||
      lowerContent.includes('reason') ||
      lowerContent.includes('company') ||
      lowerContent.includes('which') ||
      lowerContent.includes('what type') ||
      lowerContent.includes('how many days') ||
      lowerContent.includes('duration') ||
      lowerContent.includes('need to know') ||
      lowerContent.includes('please provide') ||
      lowerContent.includes('could you') ||
      lowerContent.includes('can you tell')
    )
  )

  if (!isAskingQuestions) {
    return { cleanContent: content, quickOptions: null }
  }

  // Generate contextual options based on what's being asked
  let question = ''
  let options: string[] = []

  // Leave/absence related
  if (lowerContent.includes('reason') && (lowerContent.includes('leave') || lowerContent.includes('absence') || lowerContent.includes('off'))) {
    question = 'Reason for leave?'
    options = ['Sick/Unwell', 'Personal work', 'Family emergency', 'Medical appointment', 'Festival/Holiday', 'Other']
  }
  // Duration related
  else if (lowerContent.includes('how many days') || lowerContent.includes('duration') || lowerContent.includes('how long')) {
    question = 'Duration?'
    options = ['Today only', '2 days', '3 days', '1 week', 'Other']
  }
  // Leave type
  else if (lowerContent.includes('type of leave') || lowerContent.includes('what kind of leave')) {
    question = 'Type of leave?'
    options = ['Sick Leave', 'Casual Leave', 'Emergency Leave', 'Earned Leave', 'Other']
  }
  // Name related
  else if (lowerContent.includes('your name') || lowerContent.includes('name please')) {
    question = 'Your name?'
    options = ['Other'] // Only custom input for name
  }
  // Manager related
  else if (lowerContent.includes('manager') || lowerContent.includes('supervisor') || lowerContent.includes('reporting')) {
    question = "Manager's name?"
    options = ['Other'] // Only custom input for manager
  }
  // Company related
  else if (lowerContent.includes('company') || lowerContent.includes('organization')) {
    question = 'Company name?'
    options = ['Other'] // Only custom input for company
  }
  // Email tone
  else if (lowerContent.includes('tone') || lowerContent.includes('formal') || lowerContent.includes('casual')) {
    question = 'Email tone?'
    options = ['Professional', 'Friendly', 'Formal', 'Casual', 'Other']
  }
  // Resignation related
  else if (lowerContent.includes('resignation') || lowerContent.includes('notice period')) {
    question = 'Reason for resignation?'
    options = ['Better opportunity', 'Personal reasons', 'Relocation', 'Career change', 'Other']
  }
  // Generic question with options
  else if (content.includes('?')) {
    // Try to extract the question
    const questionMatch = content.match(/([^.!?\n]*\?)/g)
    if (questionMatch && questionMatch.length > 0) {
      question = questionMatch[questionMatch.length - 1].trim()
      // For generic questions, just show Other for custom input
      options = ['Other']
    }
  }

  if (question && options.length > 0) {
    return { cleanContent: content, quickOptions: { question, options } }
  }

  return { cleanContent: content, quickOptions: null }
}

// Alias for backward compatibility
function parseQuickOptions(content: string): { cleanContent: string; quickOptions: QuickOption | null } {
  return detectQuestionsAndGenerateOptions(content)
}

function QuickOptionsButtons({
  quickOptions,
  onSelect,
  disabled
}: {
  quickOptions: QuickOption
  onSelect: (option: string) => void
  disabled?: boolean
}) {
  const [customInput, setCustomInput] = useState('')

  const handleCustomSubmit = () => {
    if (customInput.trim()) {
      onSelect(customInput.trim())
      setCustomInput('')
    }
  }

  // Filter out "Other" from display options since we always show text input
  const displayOptions = quickOptions.options.filter(o => o !== 'Other')

  return (
    <div className="mt-5 p-4 sm:p-5 card-glass rounded-2xl border border-primary-500/20 relative overflow-hidden">
      {/* Subtle gradient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-accent-violet/5 pointer-events-none" />

      <div className="relative">
        <p className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary-400" />
          {quickOptions.question}
        </p>

        {/* Quick select buttons */}
        {displayOptions.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {displayOptions.map((option, idx) => (
              <button
                key={idx}
                onClick={() => onSelect(option)}
                disabled={disabled}
                className={cn(
                  'px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-all duration-300',
                  'bg-royal-100 text-slate-700 hover:text-slate-900',
                  'border border-royal-200 hover:border-primary-500/50',
                  'hover:bg-primary-500/20 hover:shadow-lg hover:shadow-primary-500/10 hover:scale-[1.02]',
                  'active:scale-[0.98]',
                  disabled && 'opacity-50 cursor-not-allowed hover:scale-100'
                )}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {/* Always show text input for custom response */}
        <div className="flex gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Or type your answer..."
            className="flex-1 px-4 py-3 min-h-[44px] bg-white/80 backdrop-blur-sm border border-royal-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 placeholder:text-slate-400 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleCustomSubmit()}
            disabled={disabled}
          />
          <button
            onClick={handleCustomSubmit}
            disabled={!customInput.trim() || disabled}
            className={cn(
              'px-5 py-3 min-h-[44px] rounded-xl text-sm font-semibold transition-all duration-300',
              'bg-gradient-to-r from-primary-500 to-primary-600 text-white',
              'hover:from-primary-400 hover:to-primary-500 hover:shadow-glow-cyan',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none',
              'active:scale-[0.98]'
            )}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}

// Smart content block with copy - detects emails, templates, etc.
// Compatible with Gmail, Outlook, Apple Mail
function CopyableContentBlock({ content }: { content: string }) {
  const [copied, setCopied] = useState(false)
  const [copyType, setCopyType] = useState<'rich' | 'plain'>('rich')

  // Detect if this is an email (has Subject: line)
  const isEmail = content.includes('Subject:') && (content.includes('Dear ') || content.includes('Hi ') || content.includes('Hello '))

  // Detect if this looks like a template/letter
  const isTemplate = content.includes('Best regards') || content.includes('Sincerely') || content.includes('Thanks') || content.includes('धन्यवाद')

  if (!isEmail && !isTemplate) return null

  // Extract the email/letter content
  let extractedContent = content
  let subjectLine = ''
  let bodyContent = ''

  // Try to extract just the email portion
  const subjectMatch = content.match(/Subject:\s*(.+?)(?:\n|$)/i)
  if (subjectMatch) {
    subjectLine = subjectMatch[1].trim()

    // Find from after Subject: to end patterns
    const startIndex = content.indexOf('\n', content.indexOf('Subject:')) + 1
    const endPatterns = ['Let me know if', 'Feel free to', 'Happy to', 'Hope this helps', '---', '```', '\n\n*']
    let endIndex = content.length

    for (const pattern of endPatterns) {
      const idx = content.indexOf(pattern, startIndex)
      if (idx !== -1 && idx < endIndex) {
        endIndex = idx
      }
    }

    bodyContent = content.substring(startIndex, endIndex).trim()
    extractedContent = `Subject: ${subjectLine}\n\n${bodyContent}`
  }

  // Convert markdown to HTML for rich copy (Gmail, Outlook, Apple Mail compatible)
  const convertToEmailHTML = (text: string): string => {
    let html = text

    // Convert markdown links [text](url) to HTML links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#0066cc;text-decoration:underline;">$1</a>')

    // Convert **bold** to <strong>
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')

    // Convert *italic* to <em>
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>')

    // Convert `code` to styled span
    html = html.replace(/`([^`]+)`/g, '<code style="background:#f0f0f0;padding:2px 6px;border-radius:3px;font-family:monospace;">$1</code>')

    // Convert line breaks to <br> for email
    html = html.replace(/\n/g, '<br>')

    // Wrap in email-safe container
    return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;color:#333333;">${html}</div>`
  }

  // Copy as rich text (HTML) for email clients
  const handleCopyRich = async () => {
    try {
      const htmlContent = convertToEmailHTML(bodyContent || extractedContent)
      const plainContent = bodyContent || extractedContent

      // Use Clipboard API with both HTML and plain text
      const blob = new Blob([htmlContent], { type: 'text/html' })
      const plainBlob = new Blob([plainContent], { type: 'text/plain' })

      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': blob,
          'text/plain': plainBlob,
        })
      ])

      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      // Fallback to plain text
      try {
        await navigator.clipboard.writeText(bodyContent || extractedContent)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (e) {
        console.error('Failed to copy:', e)
      }
    }
  }

  // Copy plain text only
  const handleCopyPlain = async () => {
    try {
      await navigator.clipboard.writeText(extractedContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Copy subject line separately
  const handleCopySubject = async () => {
    if (subjectLine) {
      try {
        await navigator.clipboard.writeText(subjectLine)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy subject:', err)
      }
    }
  }

  return (
    <div className="my-5 relative">
      {/* Decorative gradient line */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-accent-lime via-primary-400 to-accent-violet rounded-full" />

      <div className="ml-4 card-glass rounded-2xl overflow-hidden border border-accent-lime/20">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-royal-100/50 border-b border-royal-200">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-accent-lime rounded-full animate-pulse shadow-glow-sm" />
              <span className="text-xs font-semibold text-accent-lime uppercase tracking-wider">
                {isEmail ? 'Email Ready' : 'Template'}
              </span>
            </div>
            {subjectLine && (
              <>
                <span className="text-slate-400 hidden sm:block">|</span>
                <span className="text-xs text-slate-500 hidden sm:block">Gmail • Outlook • Apple Mail</span>
              </>
            )}
          </div>
        </div>

        {/* Subject line if exists */}
        {subjectLine && (
          <div className="px-4 py-3 bg-royal-100/30 border-b border-royal-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-xs font-medium text-slate-400 flex-shrink-0">Subject:</span>
              <span className="text-sm text-slate-800 font-medium truncate">{subjectLine}</span>
            </div>
            <button
              onClick={handleCopySubject}
              className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-500 hover:text-primary-400 transition-colors rounded-lg hover:bg-royal-100"
              title="Copy subject"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Email body preview */}
        <div className="px-4 py-4 max-h-48 overflow-y-auto">
          <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {bodyContent || extractedContent.replace(/^Subject:.*\n\n?/, '')}
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-4 py-3 bg-royal-100/30 border-t border-royal-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyRich}
              className={cn(
                'flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-all duration-300 flex-1 sm:flex-none',
                copied
                  ? 'bg-accent-lime/20 text-accent-lime border border-accent-lime/30 shadow-glow-sm'
                  : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-400 hover:to-primary-500 hover:shadow-glow-cyan'
              )}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy for Email
                </>
              )}
            </button>
            <button
              onClick={handleCopyPlain}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl text-xs text-slate-500 hover:text-slate-900 hover:bg-royal-100 transition-all border border-royal-200"
              title="Copy as plain text"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Plain Text</span>
            </button>
          </div>
          <span className="text-xs text-slate-400 text-center sm:text-right">
            Paste directly into your email
          </span>
        </div>
      </div>
    </div>
  )
}

export default function ChatInterface({ user }: Props) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false) // Start closed on mobile
  // Light mode theme colors
  const [rightPanelOpen, setRightPanelOpen] = useState(false) // PPT Generator panel
  const [pptExpanded, setPptExpanded] = useState(false) // Expanded PPT panel (50% width on desktop)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [image, setImage] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [credits, setCredits] = useState(user.credits)
  const [isListening, setIsListening] = useState(false)
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null)
  const [editingContent, setEditingContent] = useState('')
  const [showProfileSettings, setShowProfileSettings] = useState(false)
  const [userScrolledUp, setUserScrolledUp] = useState(false) // Track if user manually scrolled up
  const [voiceModeEnabled, setVoiceModeEnabled] = useState(false) // ChatGPT-style voice chat mode
  const [lastAssistantResponse, setLastAssistantResponse] = useState('') // For voice chat auto-speak
  const [showVoiceModal, setShowVoiceModal] = useState(false) // Full screen voice modal
  const [deepResearchMode, setDeepResearchMode] = useState(false) // Force deep research for complex queries

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null) // Messages scroll container
  const abortControllerRef = useRef<AbortController | null>(null) // For stopping generation
  const voiceChatRef = useRef<VoiceChatButtonRef>(null) // Voice chat streaming TTS
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const speechRecognitionRef = useRef<any>(null) // For direct voice input

  const scrollToBottom = (force = false) => {
    // Only auto-scroll if user hasn't manually scrolled up, or if forced
    if (!userScrolledUp || force) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      if (force) setUserScrolledUp(false)
    }
  }

  // Handle scroll to detect if user manually scrolled up
  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current
    if (!container) return
    // Consider "near bottom" if within 150px of bottom
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 150
    setUserScrolledUp(!isNearBottom)
  }

  // Stop generating response
  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsStreaming(false)
  }

  // Ref to track messages being generated in background
  const pendingMessageRef = useRef<string | null>(null)
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Poll for message status (for background processing)
  const pollMessageStatus = useCallback(async (messageId: string) => {
    try {
      const res = await fetch(`/api/chat/status?messageId=${messageId}`)
      if (!res.ok) return null
      const data = await res.json()
      return data
    } catch {
      return null
    }
  }, [])

  // Start polling for a pending message
  const startPolling = useCallback((messageId: string) => {
    pendingMessageRef.current = messageId
    setIsStreaming(true)

    // Poll every 500ms
    pollIntervalRef.current = setInterval(async () => {
      const data = await pollMessageStatus(messageId)
      if (!data) return

      // Update message content
      setMessages(prev => prev.map(msg =>
        msg.id === messageId
          ? { ...msg, content: data.content, status: data.status }
          : msg
      ))

      // If completed or failed, stop polling
      if (data.status === 'completed' || data.status === 'failed') {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
          pollIntervalRef.current = null
        }
        pendingMessageRef.current = null
        setIsStreaming(false)

        // Update credits if available
        if (data.credits !== undefined) {
          setCredits(data.credits)
        }

        // Scroll to bottom when complete
        scrollToBottom()
      }
    }, 500)
  }, [pollMessageStatus])

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current)
      pollIntervalRef.current = null
    }
    pendingMessageRef.current = null
  }, [])

  // Handle visibility change (tab focus/blur)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && currentConversation) {
        // Tab became visible - check for any generating messages
        try {
          const res = await fetch(`/api/chat/status?conversationId=${currentConversation}`)
          if (res.ok) {
            const data = await res.json()
            if (data.pendingMessages && data.pendingMessages.length > 0) {
              // Update messages with their current state
              setMessages(prev => {
                const updated = [...prev]
                for (const pending of data.pendingMessages) {
                  const idx = updated.findIndex(m => m.id === pending.id)
                  if (idx >= 0) {
                    updated[idx] = { ...updated[idx], content: pending.content, status: pending.status }
                  }
                }
                return updated
              })

              // If there's still a generating message, resume polling
              const generating = data.pendingMessages.find((m: Message) => m.status === 'generating')
              if (generating && !pollIntervalRef.current) {
                startPolling(generating.id)
              }
            }
          }
        } catch {
          // Ignore errors on visibility check
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      stopPolling()
    }
  }, [currentConversation, startPolling, stopPolling])

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      stopPolling()
    }
  }, [stopPolling])

  // Switch version for a message with multiple regenerations
  const switchMessageVersion = (messageId: string, newVersion: number) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId && msg.versions && msg.versions[newVersion]) {
        return {
          ...msg,
          content: msg.versions[newVersion],
          currentVersion: newVersion
        }
      }
      return msg
    }))
  }

  // Auto-focus input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Focus input after streaming ends
  useEffect(() => {
    if (!isStreaming) {
      inputRef.current?.focus()
    }
  }, [isStreaming])

  // Click outside to close sidebar on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sidebarOpen &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node) &&
        window.innerWidth < 1024 // lg breakpoint
      ) {
        setSidebarOpen(false)
      }
    }

    // Handle escape key to close sidebar
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false)
        inputRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscapeKey)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscapeKey)
    }
  }, [sidebarOpen])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/chat/conversations')
      const data = await res.json()
      if (data.conversations) {
        setConversations(data.conversations)
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    }
  }, [])

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  const loadConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/chat/messages?conversationId=${id}`)
      const data = await res.json()
      if (data.messages) {
        setMessages(data.messages)
        setCurrentConversation(id)
        // Close sidebar on mobile after selecting conversation
        if (window.innerWidth < 1024) {
          setSidebarOpen(false)
        }
        // Focus input after loading
        setTimeout(() => inputRef.current?.focus(), 100)
      }
    } catch (error) {
      console.error('Failed to load conversation:', error)
    }
  }

  const startNewChat = () => {
    setCurrentConversation(null)
    setMessages([])
    setInput('')
    setImage(null)
    setImagePreview(null)
    // Close sidebar on mobile
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
    // Focus input
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  const deleteConversation = async (id: string) => {
    try {
      await fetch(`/api/chat/conversations?id=${id}`, { method: 'DELETE' })
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (currentConversation === id) {
        startNewChat()
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && isImageFile(file)) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('Image size must be less than 10MB')
        return
      }

      // Check if vision is available
      try {
        const visionCheck = await fetch('/api/vision/check')
        const visionData = await visionCheck.json()
        if (!visionData.available) {
          console.warn('Vision model not available:', visionData)
          // Still allow upload, but show warning
        }
      } catch (err) {
        console.warn('Could not check vision availability:', err)
      }

      const base64 = await fileToBase64(file)
      setImage(base64)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const sendMessage = async (overrideMessage?: string) => {
    const messageToSend = overrideMessage || input.trim()
    if ((!messageToSend && !image) || isStreaming) return

    // For images without specific text, provide helpful default
    let messageContent = messageToSend
    if (image && !messageContent) {
      messageContent = 'Please analyze this image in detail. Describe what you see, extract any text (OCR), and provide relevant insights.'
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      imageUrl: imagePreview,
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    // Clear image immediately after adding to message
    setImage(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setIsStreaming(true)

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, assistantMessage])

    try {
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversation,
          message: userMessage.content,
          image: image,
          forceResearch: deepResearchMode, // Force deep research mode
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to send message')
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No reader')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))

            // Capture the real message ID from server for background processing recovery
            if (data.messageId && !data.done) {
              pendingMessageRef.current = data.messageId
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    id: data.messageId,
                    status: 'generating',
                  }
                }
                return updated
              })
            }

            if (data.content) {
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: updated[lastIdx].content + data.content,
                  }
                }
                return updated
              })
              // Stream token to voice chat TTS for instant speech
              if (voiceModeEnabled && voiceChatRef.current) {
                voiceChatRef.current.queueToken(data.content)
              }
            }

            if (data.done) {
              pendingMessageRef.current = null
              if (!currentConversation && data.conversationId) {
                setCurrentConversation(data.conversationId)
                fetchConversations()
              }
              if (data.cost) {
                setCredits((prev) => Math.max(0, prev - data.cost))
              }
              // Signal voice chat that streaming is complete
              if (voiceModeEnabled && voiceChatRef.current) {
                voiceChatRef.current.finishStreaming()
              }
              // Mark message as completed
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = { ...updated[lastIdx], status: 'completed' }
                }
                return updated
              })
            }

            if (data.error) {
              throw new Error(data.error)
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    } catch (error) {
      console.error('Send error:', error)
      setMessages((prev) => {
        const updated = [...prev]
        const lastIdx = updated.length - 1
        if (updated[lastIdx].role === 'assistant' && !updated[lastIdx].content) {
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}`,
          }
        }
        return updated
      })
    } finally {
      setIsStreaming(false)
      setImage(null)
      setImagePreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Send a quick reply directly (for quick option buttons)
  const sendQuickReply = async (content: string) => {
    if (!content.trim() || isStreaming) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsStreaming(true)

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, assistantMessage])

    try {
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversation,
          message: content.trim(),
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to send message')
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No reader')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))

            // Track message ID for background processing
            if (data.messageId && !data.done) {
              pendingMessageRef.current = data.messageId
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = { ...updated[lastIdx], id: data.messageId, status: 'generating' }
                }
                return updated
              })
            }

            if (data.content) {
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: updated[lastIdx].content + data.content,
                  }
                }
                return updated
              })
              // Stream token to voice chat TTS
              if (voiceModeEnabled && voiceChatRef.current) {
                voiceChatRef.current.queueToken(data.content)
              }
            }
            if (data.done) {
              pendingMessageRef.current = null
              if (!currentConversation && data.conversationId) {
                setCurrentConversation(data.conversationId)
                fetchConversations()
              }
              if (data.cost) {
                setCredits((prev) => Math.max(0, prev - data.cost))
              }
              // Signal voice chat that streaming is complete
              if (voiceModeEnabled && voiceChatRef.current) {
                voiceChatRef.current.finishStreaming()
              }
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = { ...updated[lastIdx], status: 'completed' }
                }
                return updated
              })
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    } catch (error) {
      console.error('Quick reply error:', error)
      setMessages((prev) => {
        const updated = [...prev]
        const lastIdx = updated.length - 1
        if (updated[lastIdx].role === 'assistant' && !updated[lastIdx].content) {
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}`,
          }
        }
        return updated
      })
    } finally {
      setIsStreaming(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Let Enter create new lines naturally - send only via button click
    // No special handling needed
  }

  // Handle form submit for mobile compatibility
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage()
  }

  // Handle voice input transcript
  const handleVoiceTranscript = (text: string) => {
    setInput((prev) => prev + (prev ? ' ' : '') + text)
  }

  // Start voice input directly
  const startVoiceInput = useCallback(async () => {
    if (typeof window === 'undefined') return

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) {
      alert('Voice input is not supported in this browser')
      return
    }

    // If already listening, stop
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop()
      speechRecognitionRef.current = null
      setIsListening(false)
      return
    }

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true })

      const recognition = new SpeechRecognitionAPI()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let finalTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }
        if (finalTranscript) {
          setInput((prev) => prev + (prev ? ' ' : '') + finalTranscript)
        }
      }

      recognition.onerror = () => {
        setIsListening(false)
        speechRecognitionRef.current = null
      }

      recognition.onend = () => {
        setIsListening(false)
        speechRecognitionRef.current = null
      }

      speechRecognitionRef.current = recognition
      recognition.start()
    } catch (err) {
      console.error('Microphone permission error:', err)
      alert('Please allow microphone access to use voice input')
    }
  }, [])

  // Stop voice input
  const stopVoiceInput = useCallback(() => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop()
      speechRecognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
    router.refresh()
  }

  // Start editing a user message
  const startEditMessage = (messageId: string, content: string) => {
    setEditingMessageId(messageId)
    setEditingContent(content)
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditingMessageId(null)
    setEditingContent('')
  }

  // Save edited message and regenerate response
  const saveEditAndRegenerate = async (messageId: string) => {
    if (!editingContent.trim() || isStreaming) return

    // Find the index of the message being edited
    const messageIndex = messages.findIndex(m => m.id === messageId)
    if (messageIndex === -1) return

    // Remove this message and all subsequent messages
    const newMessages = messages.slice(0, messageIndex)
    setMessages(newMessages)
    setEditingMessageId(null)

    // Set the edited content as input and send
    const editedMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: editingContent.trim(),
      createdAt: new Date().toISOString(),
    }

    setMessages([...newMessages, editedMessage])
    setEditingContent('')
    setIsStreaming(true)

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    }
    setMessages(prev => [...prev, assistantMessage])

    try {
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversation,
          message: editedMessage.content,
          image: null,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to send message')
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No reader')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.content) {
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: updated[lastIdx].content + data.content,
                  }
                }
                return updated
              })
            }
            if (data.done && data.cost) {
              setCredits((prev) => Math.max(0, prev - data.cost))
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    } catch (error) {
      console.error('Edit/regenerate error:', error)
      setMessages((prev) => {
        const updated = [...prev]
        const lastIdx = updated.length - 1
        if (updated[lastIdx].role === 'assistant' && !updated[lastIdx].content) {
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: `Error: ${error instanceof Error ? error.message : 'Failed to get response'}`,
          }
        }
        return updated
      })
    } finally {
      setIsStreaming(false)
    }
  }

  // Regenerate the last response - keeps all versions for comparison
  const regenerateLastResponse = async () => {
    if (isStreaming || messages.length < 2) return

    // Find the last user message and the assistant message after it
    let lastUserMessageIndex = -1
    let lastAssistantMessageIndex = -1
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && lastAssistantMessageIndex === -1) {
        lastAssistantMessageIndex = i
      }
      if (messages[i].role === 'user') {
        lastUserMessageIndex = i
        break
      }
    }

    if (lastUserMessageIndex === -1) return

    const lastUserMessage = messages[lastUserMessageIndex]
    const existingAssistant = lastAssistantMessageIndex > lastUserMessageIndex ? messages[lastAssistantMessageIndex] : null

    setIsStreaming(true)
    let newContent = ''

    // If there's an existing assistant message, we'll add a new version to it
    // Otherwise create a new message
    if (existingAssistant && existingAssistant.content) {
      // Initialize versions array if not exists, add current content as first version
      const existingVersions = existingAssistant.versions || [existingAssistant.content]
      const newVersionIndex = existingVersions.length

      // Update the message to show it's regenerating (content will be empty initially)
      setMessages(prev => prev.map((msg, idx) => {
        if (idx === lastAssistantMessageIndex) {
          return {
            ...msg,
            content: '', // Show empty while streaming
            versions: existingVersions,
            currentVersion: newVersionIndex // Point to the new version being generated
          }
        }
        return msg
      }))
    } else {
      // No existing assistant message, create new one
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
      }
      setMessages(prev => [...prev.slice(0, lastUserMessageIndex + 1), assistantMessage])
    }

    try {
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConversation,
          message: lastUserMessage.content,
          image: null,
          regenerate: true,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to regenerate')
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No reader')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.content) {
              newContent += data.content
              setMessages((prev) => {
                const updated = [...prev]
                const lastIdx = updated.length - 1
                if (updated[lastIdx].role === 'assistant') {
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: newContent,
                  }
                }
                return updated
              })
            }
            if (data.done && data.cost) {
              setCredits((prev) => Math.max(0, prev - data.cost))
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }

      // On success, add the new content to versions array
      if (newContent) {
        setMessages((prev) => {
          const updated = [...prev]
          const lastIdx = updated.length - 1
          if (updated[lastIdx].role === 'assistant') {
            const existingVersions = updated[lastIdx].versions || []
            updated[lastIdx] = {
              ...updated[lastIdx],
              versions: [...existingVersions, newContent],
              currentVersion: existingVersions.length // Point to the new version
            }
          }
          return updated
        })
      }
    } catch (error) {
      console.error('Regenerate error:', error)
      setMessages((prev) => {
        const updated = [...prev]
        const lastIdx = updated.length - 1
        if (updated[lastIdx].role === 'assistant') {
          // On error, restore to previous version if available
          const existingVersions = updated[lastIdx].versions || []
          if (existingVersions.length > 0) {
            updated[lastIdx] = {
              ...updated[lastIdx],
              content: existingVersions[existingVersions.length - 1],
              currentVersion: existingVersions.length - 1
            }
          } else if (!updated[lastIdx].content) {
            updated[lastIdx] = {
              ...updated[lastIdx],
              content: `Error: ${error instanceof Error ? error.message : 'Failed to regenerate'}`,
            }
          }
        }
        return updated
      })
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div className="flex h-screen bg-royal-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar - Light glass design */}
      <aside
        ref={sidebarRef}
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-[280px] sm:w-72 bg-white/90 backdrop-blur-xl border-r border-royal-200 transform transition-transform duration-300 ease-out lg:relative lg:translate-x-0 shadow-lg',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-royal-200">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity" />
                <div className="relative w-9 h-9 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="text-lg font-bold text-slate-800">Fomoa AI</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-xl transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <button
              onClick={startNewChat}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-glow-cyan transition-all duration-300 active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              New Chat
            </button>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto px-3 pb-2">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider px-2 mb-2">Recent Chats</p>
            <div className="space-y-1">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className={cn(
                    'group flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl cursor-pointer transition-all duration-200',
                    currentConversation === conv.id
                      ? 'bg-gradient-to-r from-primary-500/20 to-primary-500/10 text-slate-800 border border-primary-500/20'
                      : 'text-slate-500 hover:bg-royal-100 hover:text-slate-900 border border-transparent'
                  )}
                  onClick={() => loadConversation(conv.id)}
                >
                  <MessageSquare className={cn(
                    'w-4 h-4 flex-shrink-0 transition-colors',
                    currentConversation === conv.id ? 'text-primary-400' : ''
                  )} />
                  <span className="flex-1 truncate text-sm font-medium">{conv.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteConversation(conv.id)
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {conversations.length === 0 && (
                <div className="text-center py-8 px-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-royal-100 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-400">No conversations yet</p>
                  <p className="text-xs text-slate-400 mt-1">Start a new chat above</p>
                </div>
              )}
            </div>
          </div>

          {/* User Section */}
          <div className="p-3 border-t border-royal-200 space-y-1.5">
            {/* Credits Card */}
            <div className="flex items-center gap-3 px-3 py-2.5 mb-2 bg-gradient-to-r from-accent-lime/10 to-accent-lime/5 rounded-xl border border-accent-lime/20">
              <div className="w-8 h-8 rounded-lg bg-accent-lime/20 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-accent-lime" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Credits</p>
                <p className="text-sm font-semibold text-slate-800">{formatCurrency(credits)}</p>
              </div>
            </div>

            <Link href="/dashboard" className="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-xl transition-all">
              <Key className="w-4 h-4" />
              <span className="text-sm font-medium">API Keys</span>
            </Link>
            <button onClick={() => setShowProfileSettings(true)} className="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-xl transition-all text-left">
              <User className="w-4 h-4" />
              <span className="text-sm font-medium">My Profile</span>
            </button>
            <Link href="/dashboard" className="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-xl transition-all">
              <Settings className="w-4 h-4" />
              <span className="text-sm font-medium">Settings</span>
            </Link>
            <button onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all text-left">
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header - Glass style - Compact on mobile */}
        <header className="flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-4 py-2 sm:py-3 bg-white/80 backdrop-blur-lg border-b border-royal-200 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 sm:p-2.5 min-h-[36px] min-w-[36px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-lg sm:rounded-xl transition-all"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-semibold text-slate-800 truncate">
                {currentConversation
                  ? conversations.find((c) => c.id === currentConversation)?.title || 'Chat'
                  : 'New Chat'}
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-400 hidden sm:block">fomoa2.0 • GPU Accelerated</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* PPT Generator Toggle */}
            <button
              onClick={() => setRightPanelOpen(!rightPanelOpen)}
              className={cn(
                'flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2.5 min-h-[36px] sm:min-h-[44px] rounded-lg sm:rounded-xl transition-all duration-300',
                rightPanelOpen
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-glow-cyan'
                  : 'bg-royal-100 text-slate-500 hover:text-slate-900 hover:bg-royal-200 border border-royal-200'
              )}
              title="Generate PPT"
            >
              <Presentation className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline text-sm font-medium">PPT Generator</span>
              {rightPanelOpen ? <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" /> : <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />}
            </button>
          </div>
        </header>

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
          className="flex-1 overflow-y-auto relative"
        >
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-2 py-4 sm:py-10">
              {/* Animated logo - smaller on mobile */}
              <div className="relative mb-3 sm:mb-8">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl sm:rounded-3xl blur-lg sm:blur-2xl opacity-40 animate-pulse" />
                <div className="relative w-10 h-10 sm:w-20 sm:h-20 bg-gradient-to-br from-primary-400 via-accent-violet to-accent-fuchsia rounded-xl sm:rounded-3xl flex items-center justify-center shadow-2xl">
                  <Sparkles className="w-5 h-5 sm:w-10 sm:h-10 text-white" />
                </div>
                {/* Orbital rings - hidden on mobile */}
                <div className="hidden sm:block absolute inset-[-8px] rounded-full border border-primary-400/20 animate-spin" style={{ animationDuration: '8s' }} />
                <div className="hidden sm:block absolute inset-[-16px] rounded-full border border-accent-violet/10 animate-spin" style={{ animationDuration: '12s', animationDirection: 'reverse' }} />
              </div>

              <h2 className="text-base sm:text-2xl lg:text-3xl font-bold text-slate-800 mb-1 sm:mb-3">
                <span className="bg-gradient-to-r from-primary-400 via-accent-violet to-accent-fuchsia bg-clip-text text-transparent">Fomoa AI 2.0</span>
              </h2>
              <p className="text-slate-500 max-w-md text-[11px] sm:text-base mb-3 sm:mb-8 px-2">
                Lightning-fast AI • T4 GPU
              </p>

              {/* Quick action cards - Compact on mobile */}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-3 max-w-2xl w-full px-1 sm:px-4">
                <button
                  onClick={() => setInput('Help me write code for ')}
                  className="group p-2 sm:p-4 card-glass rounded-lg sm:rounded-2xl text-center sm:text-left transition-all duration-300 hover:border-primary-500/30 hover:shadow-lg hover:shadow-primary-500/10"
                >
                  <div className="w-8 h-8 sm:w-11 sm:h-11 mx-auto sm:mx-0 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-primary-500/30">
                    <Code2 className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="font-medium text-slate-800 text-[10px] sm:text-sm">Code</h3>
                  <p className="text-[9px] sm:text-xs text-slate-500 hidden sm:block">Generate in any language</p>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="group p-2 sm:p-4 card-glass rounded-lg sm:rounded-2xl text-center sm:text-left transition-all duration-300 hover:border-accent-lime/30 hover:shadow-lg hover:shadow-accent-lime/10"
                >
                  <div className="w-8 h-8 sm:w-11 sm:h-11 mx-auto sm:mx-0 bg-gradient-to-br from-accent-lime to-green-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-accent-lime/30">
                    <ScanEye className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="font-medium text-slate-800 text-[10px] sm:text-sm">Vision</h3>
                  <p className="text-[9px] sm:text-xs text-slate-500 hidden sm:block">Upload and understand</p>
                </button>

                <button
                  onClick={() => setRightPanelOpen(true)}
                  className="group p-2 sm:p-4 card-glass rounded-lg sm:rounded-2xl text-center sm:text-left transition-all duration-300 hover:border-accent-violet/30 hover:shadow-lg hover:shadow-accent-violet/10"
                >
                  <div className="w-8 h-8 sm:w-11 sm:h-11 mx-auto sm:mx-0 bg-gradient-to-br from-accent-violet to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-accent-violet/30">
                    <BarChart3 className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="font-medium text-slate-800 text-[10px] sm:text-sm">PPT</h3>
                  <p className="text-[9px] sm:text-xs text-slate-500 hidden sm:block">Generate instantly</p>
                </button>
              </div>

              {/* Status indicator - Compact */}
              <div className="mt-3 sm:mt-8 flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-2 bg-royal-100 rounded-full border border-royal-200">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-accent-lime rounded-full animate-pulse"></span>
                <span className="text-[9px] sm:text-xs text-slate-500">
                  <span className="text-slate-800 font-medium">fomoa2.0</span> • <span className="text-accent-lime">T4</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto py-3 sm:py-6 px-2 sm:px-6 space-y-3 sm:space-y-5">
              {messages.map((message, index) => {
                const isLastMessage = index === messages.length - 1
                const isStreamingThis = isStreaming && isLastMessage && message.role === 'assistant'

                return (
                  <div
                    key={message.id}
                    className={cn(
                      'flex gap-2 sm:gap-4 message-enter group/message',
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {message.role === 'assistant' && (
                      <div className="hidden sm:block">
                        <FomoaAvatar isThinking={isStreamingThis} />
                      </div>
                    )}
                    <div
                      className={cn(
                        'rounded-xl sm:rounded-2xl message-bubble relative',
                        message.role === 'user'
                          ? 'max-w-[88%] sm:max-w-[75%] px-3 sm:px-5 py-2 sm:py-3.5 bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25 text-sm sm:text-base'
                          : 'max-w-[95%] sm:max-w-[85%] px-3 sm:px-5 py-2.5 sm:py-4 card-glass text-slate-800 border border-royal-200 text-sm sm:text-base'
                      )}
                    >
                      {message.imageUrl && (
                        <img
                          src={message.imageUrl}
                          alt="Uploaded"
                          className="max-w-full max-h-64 rounded-lg mb-3 shadow-lg"
                        />
                      )}
                      {message.role === 'assistant' ? (() => {
                        // Parse quick options from content
                        const { cleanContent, quickOptions } = parseQuickOptions(message.content || '')

                        return (
                        <div className={cn(
                          'prose max-w-none',
                          isStreamingThis && message.content && 'streaming-cursor'
                        )}>
                          {/* Thinking animation when no content yet */}
                          {isStreamingThis && !message.content && (
                            <div className="thinking-animation">
                              <span className="text-sm text-slate-500">Fomoa is thinking</span>
                              <div className="thinking-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                              </div>
                            </div>
                          )}
                          {/* Smart copyable content detection */}
                          {!isStreamingThis && cleanContent && (
                            <CopyableContentBlock content={cleanContent} />
                          )}
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              p: ({ children }) => <p className="mb-2 sm:mb-3 last:mb-0 leading-relaxed">{children}</p>,
                              ul: ({ children }) => <ul className="my-2 sm:my-3 pl-4 sm:pl-5 space-y-1 list-disc">{children}</ul>,
                              ol: ({ children }) => <ol className="my-2 sm:my-3 pl-4 sm:pl-5 space-y-1 list-decimal">{children}</ol>,
                              li: ({ children }) => <li className="pl-0.5 sm:pl-1">{children}</li>,
                              code: ({ className, children, ...props }) => {
                                const isInline = !className
                                if (isInline) {
                                  const text = String(children).trim()
                                  // Check if it looks like something worth copying (email, URL, command, etc.)
                                  const isCopyable = text.length > 10 && (
                                    text.includes('@') || // email
                                    text.includes('://') || // URL
                                    text.startsWith('npm ') || // npm command
                                    text.startsWith('npx ') || // npx command
                                    text.startsWith('pip ') || // pip command
                                    text.startsWith('curl ') || // curl
                                    text.startsWith('git ') || // git
                                    text.includes('=') // assignment/config
                                  )
                                  return (
                                    <span className="inline-flex items-center gap-1 group/code">
                                      <code className="bg-slate-700 px-1.5 py-0.5 rounded text-primary-300 text-sm font-mono" {...props}>
                                        {children}
                                      </code>
                                      {isCopyable && (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation()
                                            navigator.clipboard.writeText(text)
                                          }}
                                          className="opacity-0 group-hover/code:opacity-100 p-0.5 text-slate-400 hover:text-primary-400 transition-all"
                                          title="Copy"
                                        >
                                          <Copy className="w-3 h-3" />
                                        </button>
                                      )}
                                    </span>
                                  )
                                }
                                return (
                                  <code className={cn("text-slate-700", className)} {...props}>
                                    {children}
                                  </code>
                                )
                              },
                              pre: ({ children, ...props }) => {
                                // Get the className from the code child if present
                                const codeChild = (children as any)?.props
                                const className = codeChild?.className || ''
                                return <CodeBlock className={className}>{children}</CodeBlock>
                              },
                              h1: ({ children }) => <h1 className="text-base sm:text-lg font-bold text-slate-800 mt-3 sm:mt-4 mb-1.5 sm:mb-2">{children}</h1>,
                              h2: ({ children }) => <h2 className="text-sm sm:text-base font-bold text-slate-800 mt-3 sm:mt-4 mb-1.5 sm:mb-2">{children}</h2>,
                              h3: ({ children }) => <h3 className="text-sm font-semibold text-slate-800 mt-2 sm:mt-3 mb-1">{children}</h3>,
                              blockquote: ({ children }) => (
                                <blockquote className="border-l-3 sm:border-l-4 border-primary-500/50 pl-3 sm:pl-4 py-1 my-2 sm:my-3 italic text-slate-500 bg-royal-100/30 rounded-r-lg text-sm sm:text-base">
                                  {children}
                                </blockquote>
                              ),
                              table: ({ children }) => (
                                <div className="overflow-x-auto my-2 sm:my-3">
                                  <table className="w-full border-collapse text-xs sm:text-sm">{children}</table>
                                </div>
                              ),
                              th: ({ children }) => <th className="bg-royal-100 px-2 sm:px-3 py-1.5 sm:py-2 text-left font-semibold text-slate-800 border border-royal-200">{children}</th>,
                              td: ({ children }) => <td className="px-2 sm:px-3 py-1.5 sm:py-2 border border-royal-200">{children}</td>,
                            }}
                          >
                            {cleanContent || ''}
                          </ReactMarkdown>
                          {/* Quick Options buttons - show when AI asks for input */}
                          {!isStreamingThis && quickOptions && isLastMessage && (
                            <QuickOptionsButtons
                              quickOptions={quickOptions}
                              onSelect={sendQuickReply}
                              disabled={isStreaming}
                            />
                          )}
                        </div>
                        )
                      })() : (
                        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                      )}
                      {/* Action buttons for assistant messages - only show when not streaming */}
                      {message.role === 'assistant' && message.content && !isStreamingThis && (
                        <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-royal-200 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <CopyButton text={message.content} size="sm" label="Copy" />
                            <div className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1 sm:py-1.5 bg-royal-100 rounded-lg sm:rounded-xl border border-royal-200">
                              <TextToSpeech text={message.content} />
                              <span className="text-[10px] sm:text-xs text-slate-500 hidden sm:inline">Listen</span>
                            </div>
                            {/* Version navigation carousel - shows when message has multiple versions */}
                            {message.versions && message.versions.length > 1 && (
                              <div className="flex items-center gap-1 px-2 py-1 bg-royal-100 rounded-lg border border-royal-200">
                                <button
                                  onClick={() => switchMessageVersion(message.id, (message.currentVersion || 0) - 1)}
                                  disabled={(message.currentVersion || 0) === 0}
                                  className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  title="Previous version"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-[10px] sm:text-xs text-slate-600 font-medium min-w-[32px] text-center">
                                  {(message.currentVersion || 0) + 1}/{message.versions.length}
                                </span>
                                <button
                                  onClick={() => switchMessageVersion(message.id, (message.currentVersion || 0) + 1)}
                                  disabled={(message.currentVersion || 0) >= message.versions.length - 1}
                                  className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  title="Next version"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                          {/* Regenerate button - only on last assistant message */}
                          {isLastMessage && (
                            <button
                              onClick={regenerateLastResponse}
                              disabled={isStreaming}
                              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 min-h-[32px] sm:min-h-[36px] text-[10px] sm:text-xs text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-lg sm:rounded-xl transition-all disabled:opacity-50 border border-royal-200"
                              title="Regenerate response"
                            >
                              <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span className="hidden sm:inline">Regenerate</span>
                            </button>
                          )}
                        </div>
                      )}
                      {/* Action buttons for user messages */}
                      {message.role === 'user' && message.content && !editingMessageId && (
                        <div className="mt-2 pt-2 border-t border-royal-200 flex items-center justify-end gap-2 opacity-0 group-hover/message:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEditMessage(message.id, message.content)}
                            className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-slate-800/80 hover:text-slate-900 transition-all"
                            title="Edit message"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <CopyButton text={message.content} size="sm" className="bg-white/10 hover:bg-white/20 border-0" />
                        </div>
                      )}
                      {/* Edit mode for user messages */}
                      {editingMessageId === message.id && (
                        <div className="mt-3 pt-3 border-t border-royal-200">
                          <textarea
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            className="w-full bg-white/80 backdrop-blur-sm border border-royal-200 rounded-xl p-3 text-slate-800 text-sm resize-none focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20"
                            rows={3}
                            autoFocus
                          />
                          <div className="flex items-center justify-end gap-2 mt-3">
                            <button
                              onClick={cancelEdit}
                              className="px-4 py-2 min-h-[40px] text-sm text-slate-500 hover:text-slate-900 transition-colors rounded-lg hover:bg-royal-100"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => saveEditAndRegenerate(message.id)}
                              disabled={!editingContent.trim() || isStreaming}
                              className="px-4 py-2 min-h-[40px] text-sm bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-white rounded-lg transition-all disabled:opacity-50 font-medium"
                            >
                              Save & Regenerate
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    {message.role === 'user' && (
                      <UserAvatar name={user.name} email={user.email} />
                    )}
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Scroll to bottom button - shows when user scrolled up */}
          {userScrolledUp && messages.length > 0 && (
            <button
              onClick={() => scrollToBottom(true)}
              className="fixed bottom-32 right-6 z-30 p-3 bg-white/90 backdrop-blur-xl border border-royal-200 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 group"
              title="Scroll to bottom"
            >
              <ArrowDown className="w-5 h-5 text-slate-600 group-hover:text-primary-500 transition-colors" />
            </button>
          )}
        </div>

        {/* Input Area - Clean ChatGPT style */}
        <div className="border-t border-slate-200/50 bg-white p-3 sm:p-4">
          <div className="max-w-3xl mx-auto">
            {/* Image preview */}
            {imagePreview && (
              <div className="mb-3 relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-24 rounded-lg border border-slate-200"
                />
                <button
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Main input container */}
            <form onSubmit={handleFormSubmit} className="relative">
              <div className={cn(
                'flex items-end gap-2 bg-slate-100 rounded-3xl border transition-all duration-200 px-3 py-2',
                deepResearchMode
                  ? 'border-indigo-300 bg-indigo-50/50 focus-within:border-indigo-400 focus-within:bg-indigo-50'
                  : 'border-slate-200 focus-within:border-slate-300 focus-within:bg-white focus-within:shadow-sm'
              )}>
                {/* Attachment button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full transition-colors flex-shrink-0"
                  title="Attach image"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {/* Deep Research Toggle */}
                <button
                  type="button"
                  onClick={() => setDeepResearchMode(!deepResearchMode)}
                  className={cn(
                    'p-2 rounded-full transition-all flex-shrink-0',
                    deepResearchMode
                      ? 'text-indigo-600 bg-indigo-100 hover:bg-indigo-200'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200'
                  )}
                  title={deepResearchMode ? 'Deep Research ON - Click to disable' : 'Enable Deep Research for thorough analysis'}
                >
                  <FlaskConical className="w-5 h-5" />
                </button>

                {/* Text input */}
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={deepResearchMode ? "🔬 Deep Research Mode - Ask complex questions..." : "Message Fomoa AI"}
                  rows={1}
                  className={cn(
                    "flex-1 bg-transparent text-slate-800 resize-none focus:outline-none min-h-[24px] max-h-[200px] py-1.5 text-[15px] leading-relaxed",
                    deepResearchMode ? "placeholder:text-indigo-400" : "placeholder:text-slate-400"
                  )}
                  style={{ height: 'auto' }}
                  autoFocus
                />

                {/* Action button */}
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={stopGenerating}
                    className="p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors flex-shrink-0"
                    title="Stop"
                  >
                    <Square className="w-5 h-5 fill-current" />
                  </button>
                ) : input.trim() || image ? (
                  <button
                    type="submit"
                    className="p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors flex-shrink-0"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19V5M5 12l7-7 7 7" />
                    </svg>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowVoiceModal(true)}
                    className="p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors flex-shrink-0"
                    title="Voice input"
                  >
                    {/* ChatGPT-style waveform icon */}
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 3a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zM6.5 6a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0V7a1 1 0 0 1 1-1zM17.5 6a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0V7a1 1 0 0 1 1-1zM3 9a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zM21 9a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zM12 14a3 3 0 0 0 3-3h2a5 5 0 0 1-4 4.9V19h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-3.1A5 5 0 0 1 7 11h2a3 3 0 0 0 3 3z"/>
                    </svg>
                  </button>
                )}
              </div>
            </form>

            {/* Minimal footer */}
            <p className={cn(
              "text-center text-[11px] mt-2",
              deepResearchMode ? "text-indigo-500" : "text-slate-400"
            )}>
              {deepResearchMode
                ? "🔬 Deep Research: Multi-source analysis with citations"
                : "Fomoa AI can make mistakes. Check important info."}
            </p>
          </div>
        </div>
      </main>

      {/* Right Panel - PPT Generator */}
      <aside
        className={cn(
          'fixed inset-y-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-l border-royal-200 transform transition-all duration-300 ease-out lg:relative',
          rightPanelOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-full lg:w-0 lg:border-0',
          // Responsive width: mobile=full, tablet=320px, desktop=320px or 50%
          rightPanelOpen && (pptExpanded ? 'w-full sm:w-[50vw] lg:w-[50vw]' : 'w-full sm:w-[320px] lg:w-80')
        )}
      >
        {rightPanelOpen && (
          <div className="h-full flex flex-col">
            {/* Mobile Close Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-royal-200 sm:hidden">
              <span className="text-sm font-medium text-slate-800">PPT Generator</span>
              <button
                onClick={() => setRightPanelOpen(false)}
                className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-royal-200 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Desktop Close Button */}
            <button
              onClick={() => setRightPanelOpen(false)}
              className="hidden sm:flex absolute top-4 left-4 p-2.5 min-h-[44px] min-w-[44px] items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-royal-100 rounded-xl transition-all z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex-1 overflow-hidden">
              <PPTGenerator
                isExpanded={pptExpanded}
                onToggleExpand={() => setPptExpanded(!pptExpanded)}
              />
            </div>
          </div>
        )}
      </aside>

      {/* Right Panel Mobile Overlay */}
      {rightPanelOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setRightPanelOpen(false)}
        />
      )}

      {/* Profile Settings Modal */}
      <ProfileSettings
        isOpen={showProfileSettings}
        onClose={() => setShowProfileSettings(false)}
      />

      {/* Voice Chat Modal */}
      <VoiceChatModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onSendMessage={(message) => {
          sendMessage(message)
        }}
        isProcessing={isStreaming}
        aiResponse={lastAssistantResponse}
        userName={user.name || undefined}
      />
    </div>
  )
}
