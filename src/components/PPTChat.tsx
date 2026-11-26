'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Send,
  Loader2,
  MessageSquare,
  Sparkles,
  X,
  ChevronUp,
  ChevronDown,
  Lightbulb,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  action?: string
  slideIndex?: number
  timestamp: Date
}

interface PPTChatProps {
  presentationId?: string
  content: Record<string, unknown>
  onContentUpdate: (content: Record<string, unknown>, slideIndex?: number) => void
  className?: string
}

// Quick action categories
const QUICK_ACTION_CATEGORIES = [
  {
    label: 'Add Slides',
    actions: [
      { label: 'Add conclusion', command: 'Add a conclusion slide with key takeaways', icon: '📝' },
      { label: 'Add stats', command: 'Add a slide with key statistics', icon: '📊' },
      { label: 'Add bar chart', command: 'Add a slide with a bar chart showing data comparison', icon: '📊' },
      { label: 'Add pie chart', command: 'Add a slide with a pie chart showing distribution', icon: '🥧' },
      { label: 'Add team', command: 'Add a team slide with member profiles', icon: '👥' },
      { label: 'Add timeline', command: 'Add a timeline slide showing milestones', icon: '📅' },
      { label: 'Add SWOT', command: 'Add a SWOT analysis slide', icon: '🔄' },
      { label: 'Add process', command: 'Add a process flow slide with steps', icon: '🔀' },
      { label: 'Add pricing', command: 'Add a pricing comparison slide', icon: '💰' },
      { label: 'Add contact', command: 'Add a contact information slide', icon: '📧' },
    ]
  },
  {
    label: 'Edit Current',
    actions: [
      { label: 'More details', command: 'Add more bullet points to the current slide', icon: '➕' },
      { label: 'Change title', command: 'Change the title of the current slide to', icon: '✏️' },
      { label: 'Simplify', command: 'Simplify the content of the current slide', icon: '📉' },
      { label: 'Add data', command: 'Add more data points to the chart on the current slide', icon: '📈' },
    ]
  },
  {
    label: 'Manage',
    actions: [
      { label: 'Delete slide', command: 'Delete the current slide', icon: '🗑️' },
      { label: 'Reorder', command: 'Move the current slide to position', icon: '↕️' },
    ]
  }
]

// Flatten for simple access
const QUICK_ACTIONS = QUICK_ACTION_CATEGORIES.flatMap(cat => cat.actions).slice(0, 8)

export default function PPTChat({ presentationId, content, onContentUpdate, className }: PPTChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Scroll to bottom of messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Add welcome message on first load
  useEffect(() => {
    if (messages.length === 0 && content) {
      const slideCount = (content.slides as unknown[])?.length || 0
      const slides = content.slides as Array<{ layout: string }> || []
      const layouts = Array.from(new Set(slides.map(s => s.layout))).slice(0, 4).join(', ')
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: `I can help edit your ${slideCount}-slide presentation (${layouts}...).\n\nTry:\n• "Change slide 2 title to..."\n• "Add a SWOT analysis slide"\n• "Add team member to slide 5"\n• "Update chart data on slide 3"\n• "Add a pricing table slide"`,
        timestamp: new Date()
      }])
    }
  }, [content, messages.length])

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim()
    if (!text || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setShowSuggestions(false)

    try {
      const response = await fetch('/api/ppt/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          presentationId,
          message: text,
          content
        })
      })

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message || data.error || 'Something went wrong',
        action: data.action,
        slideIndex: data.slideIndex,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])

      // Update the presentation content if edit was successful
      if (data.success && data.content) {
        onContentUpdate(data.content, data.slideIndex)
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleQuickAction = (command: string) => {
    sendMessage(command)
  }

  const clearChat = () => {
    const slideCount = (content.slides as unknown[])?.length || 0
    setMessages([{
      id: 'welcome-new',
      role: 'assistant',
      content: `Chat cleared. Your presentation has ${slideCount} slides. What would you like to change?`,
      timestamp: new Date()
    }])
    setShowSuggestions(true)
  }

  return (
    <div className={cn(
      'flex flex-col bg-white border-t border-royal-200 transition-all duration-300',
      isExpanded ? 'h-80' : 'h-auto',
      className
    )}>
      {/* Chat Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between px-4 py-3 hover:bg-royal-100 transition-all"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-medium text-slate-800">Edit with Chat</h4>
            <p className="text-xs text-slate-500">Type commands to modify slides</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                clearChat()
              }}
              className="p-1.5 text-slate-500 hover:text-white hover:bg-royal-200 rounded-md transition-all"
              title="Clear chat"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronUp className="w-5 h-5 text-slate-500" />
          )}
        </div>
      </button>

      {/* Expanded Chat Content */}
      {isExpanded && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex',
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm',
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-md'
                      : 'bg-royal-100 text-slate-700 rounded-bl-md'
                  )}
                >
                  {msg.action && msg.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 mb-1.5 text-xs text-primary-400">
                      <Sparkles className="w-3 h-3" />
                      <span className="capitalize">{msg.action.replace(/_/g, ' ')}</span>
                      {msg.slideIndex !== undefined && (
                        <span className="text-slate-500">• Slide {msg.slideIndex + 1}</span>
                      )}
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-royal-100 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
                    <span className="text-sm text-slate-600">Processing...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {showSuggestions && messages.length <= 2 && (
            <div className="px-4 py-2 border-t border-royal-200">
              <div className="flex items-center gap-1.5 mb-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs text-slate-500">Quick actions</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ACTIONS.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickAction(action.command)}
                    disabled={isLoading}
                    className="px-3 py-1.5 text-xs bg-royal-100 hover:bg-royal-200 text-slate-700 rounded-full transition-all disabled:opacity-50 flex items-center gap-1"
                  >
                    <span>{action.icon}</span>
                    <span>{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 border-t border-royal-200">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command to edit..."
                disabled={isLoading}
                className="flex-1 bg-royal-100 border border-dark-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 disabled:opacity-50"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:hover:bg-primary-600 rounded-xl transition-all"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                ) : (
                  <Send className="w-5 h-5 text-white" />
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
