'use client'

import { useState, useRef, useEffect } from 'react'
import { useEditorStore } from '@/stores/editorStore'
import { Send, Sparkles, Bug, Lightbulb, RefreshCw, FileCode, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const quickActions = [
  { id: 'explain', label: 'Explain', icon: Lightbulb, prompt: 'Explain this code:' },
  { id: 'fix', label: 'Fix Bug', icon: Bug, prompt: 'Find and fix bugs in this code:' },
  { id: 'refactor', label: 'Refactor', icon: RefreshCw, prompt: 'Refactor this code to improve quality:' },
  { id: 'document', label: 'Document', icon: FileCode, prompt: 'Add documentation comments to this code:' },
]

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { activeTabId, openTabs, files, selection, cursorPosition, diagnostics } = useEditorStore()

  const activeTab = openTabs.find(t => t.id === activeTabId)

  // Get current file content
  const getCurrentFileContent = (): string => {
    if (!activeTab) return ''
    const findFile = (nodes: typeof files, path: string): string | null => {
      for (const node of nodes) {
        if (node.path === path) return node.content
        if (node.children) {
          const found = findFile(node.children, path)
          if (found !== null) return found
        }
      }
      return null
    }
    return findFile(files, activeTab.path) || ''
  }

  // Build code context for AI
  const buildContext = (): string => {
    if (!activeTab) return ''

    const fileContent = getCurrentFileContent()
    let context = `<current_file path="${activeTab.path}" language="${activeTab.language}">\n${fileContent}\n</current_file>\n`
    context += `<cursor line="${cursorPosition.line}" column="${cursorPosition.column}" />\n`

    if (selection) {
      context += `<selection start="${selection.startLine}:${selection.startColumn}" end="${selection.endLine}:${selection.endColumn}">\n${selection.text}\n</selection>\n`
    }

    if (diagnostics.length > 0) {
      context += `<diagnostics>\n`
      for (const d of diagnostics) {
        context += `  <${d.severity} line="${d.line}">${d.message}</${d.severity}>\n`
      }
      context += `</diagnostics>\n`
    }

    return context
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const context = buildContext()
      const response = await fetch('/api/vibe/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          context,
          history: messages.slice(-10).map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      })

      if (!response.ok) throw new Error('Failed to get response')

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader')

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])

      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue

            try {
              const parsed = JSON.parse(data)
              if (parsed.content) {
                setMessages((prev) => {
                  const updated = [...prev]
                  const lastMsg = updated[updated.length - 1]
                  if (lastMsg.role === 'assistant') {
                    lastMsg.content += parsed.content
                  }
                  return updated
                })
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: `Error: ${error instanceof Error ? error.message : 'Something went wrong'}`,
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleQuickAction = (action: typeof quickActions[0]) => {
    const selectedCode = selection?.text || ''
    const prompt = selectedCode
      ? `${action.prompt}\n\n\`\`\`${activeTab?.language || ''}\n${selectedCode}\n\`\`\``
      : action.prompt
    sendMessage(prompt)
  }

  return (
    <div className="h-full flex flex-col bg-royal-50 border-l border-royal-200">
      {/* Header */}
      <div className="h-9 flex items-center px-3 border-b border-royal-200">
        <Sparkles className="w-4 h-4 text-primary-400 mr-2" />
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          AI Assistant
        </span>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 p-2 border-b border-royal-200 overflow-x-auto scrollbar-hide">
        {quickActions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleQuickAction(action)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-2 py-1 text-xs bg-white hover:bg-royal-100 text-slate-600 hover:text-white rounded transition-colors whitespace-nowrap"
          >
            <action.icon className="w-3.5 h-3.5" />
            {action.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-slate-400 py-8">
            <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Ask me anything about your code!</p>
            <p className="text-xs mt-1">Select code and use quick actions above</p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))
        )}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex gap-2 items-start">
            <div className="w-6 h-6 rounded bg-primary-500/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-primary-400" />
            </div>
            <div className="typing-indicator text-primary-400 mt-2">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-royal-200">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage(input)
              }
            }}
            placeholder="Ask about your code..."
            className="flex-1 bg-white border border-royal-200 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={2}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className={cn(
              'p-2 rounded-lg transition-colors self-end',
              input.trim() && !isLoading
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-royal-100 text-slate-400 cursor-not-allowed'
            )}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-2', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'w-6 h-6 rounded flex items-center justify-center flex-shrink-0',
          isUser ? 'bg-dark-700' : 'bg-primary-500/20'
        )}
      >
        {isUser ? (
          <span className="text-xs font-medium text-slate-600">U</span>
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-primary-400" />
        )}
      </div>
      <div
        className={cn(
          'flex-1 rounded-lg px-3 py-2 text-sm',
          isUser ? 'bg-royal-100 text-slate-700' : 'bg-white text-slate-700'
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown
              components={{
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const isInline = !match

                  if (isInline) {
                    return (
                      <code className="bg-royal-100 px-1 py-0.5 rounded text-primary-400 text-xs" {...props}>
                        {children}
                      </code>
                    )
                  }

                  return (
                    <CodeBlock language={match[1]} code={String(children).replace(/\n$/, '')} />
                  )
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative group my-2">
      <div className="absolute right-2 top-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-slate-400">{language}</span>
        <button
          onClick={handleCopy}
          className="p-1 bg-dark-700 hover:bg-dark-600 rounded text-slate-500 hover:text-white transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          borderRadius: '0.5rem',
          fontSize: '0.75rem',
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
