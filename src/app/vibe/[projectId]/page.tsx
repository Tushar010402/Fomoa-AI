'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  Loader2,
  Sparkles,
  Send,
  Check,
  Code2,
  Eye,
  FileCode,
  FileText,
  Folder,
  Plus,
  Play,
  Settings,
  ChevronRight,
  Terminal,
  Layers,
  Zap,
  Copy,
  Download,
  RotateCcw,
  Maximize2,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import dynamic from 'next/dynamic'

const Editor = dynamic(() => import('@monaco-editor/react'), { ssr: false })

interface ProjectFile {
  id: string
  path: string
  content: string
  language: string | null
  isDirectory: boolean
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  fileUpdates?: FileUpdate[]
  timestamp: Date
}

interface FileUpdate {
  path: string
  language: string
  content: string
  applied?: boolean
}

type ViewMode = 'code' | 'preview' | 'split'

export default function VibeIDE() {
  const router = useRouter()
  const params = useParams()
  const projectId = params.projectId as string

  // Core state
  const [loading, setLoading] = useState(true)
  const [projectName, setProjectName] = useState('')
  const [files, setFiles] = useState<ProjectFile[]>([])
  const [activeFile, setActiveFile] = useState<ProjectFile | null>(null)
  const [editorContent, setEditorContent] = useState('')

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('preview')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatingCode, setGeneratingCode] = useState('')
  const [showFiles, setShowFiles] = useState(false)

  // Chat state
  const [messages, setMessages] = useState<Message[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Refs
  const filesRef = useRef(files)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  filesRef.current = files

  // Parse file updates from AI response
  const parseFileUpdates = useCallback((content: string): FileUpdate[] => {
    const updates: FileUpdate[] = []
    const regex = /```(\w+):([^\n]+)\n([\s\S]*?)```/g
    let match
    while ((match = regex.exec(content)) !== null) {
      const [, lang, path, code] = match
      updates.push({
        path: path.startsWith('/') ? path.trim() : `/${path.trim()}`,
        language: lang.toLowerCase(),
        content: code.trim(),
      })
    }
    return updates
  }, [])

  // Apply file updates
  const applyFileUpdates = useCallback(async (updates: FileUpdate[], messageId: string) => {
    for (const update of updates) {
      if (update.applied) continue
      try {
        const existing = filesRef.current.find(f => f.path === update.path)
        if (existing) {
          await fetch('/api/vibe/files', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, fileId: existing.id, content: update.content }),
          })
          setFiles(prev => prev.map(f => f.path === update.path ? { ...f, content: update.content } : f))
          if (existing.id === activeFile?.id) setEditorContent(update.content)
        } else {
          const res = await fetch('/api/vibe/files', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId, path: update.path, content: update.content, language: update.language }),
          })
          if (res.ok) {
            const data = await res.json()
            setFiles(prev => [...prev, data.file])
          }
        }
        setMessages(prev => prev.map(msg => {
          if (msg.id === messageId && msg.fileUpdates) {
            return { ...msg, fileUpdates: msg.fileUpdates.map(fu => fu.path === update.path ? { ...fu, applied: true } : fu) }
          }
          return msg
        }))
      } catch (err) {
        console.error(`Failed to apply ${update.path}:`, err)
      }
    }
  }, [projectId, activeFile?.id])

  // Auto-save
  const saveFile = useCallback(async (fileId: string, content: string) => {
    try {
      await fetch('/api/vibe/files', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, fileId, content }),
      })
      setFiles(prev => prev.map(f => f.id === fileId ? { ...f, content } : f))
    } catch (err) {
      console.error('Save failed:', err)
    }
  }, [projectId])

  const handleEditorChange = useCallback((value: string | undefined) => {
    const content = value || ''
    setEditorContent(content)
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    if (activeFile) {
      saveTimeoutRef.current = setTimeout(() => saveFile(activeFile.id, content), 1000)
    }
  }, [activeFile, saveFile])

  // Load project
  useEffect(() => {
    const load = async () => {
      try {
        const authRes = await fetch('/api/auth/me')
        if (!authRes.ok) {
          router.push(`/login?redirect=/vibe/${projectId}`)
          return
        }
        const projectsRes = await fetch('/api/vibe/projects')
        const projectsData = await projectsRes.json()
        const project = projectsData.projects?.find((p: any) => p.id === projectId)
        if (!project) {
          router.push('/vibe')
          return
        }
        setProjectName(project.name)
        const filesRes = await fetch(`/api/vibe/files?projectId=${projectId}`)
        const filesData = await filesRes.json()
        const loadedFiles = filesData.files || []
        setFiles(loadedFiles)
        const indexFile = loadedFiles.find((f: ProjectFile) => f.path === '/index.html')
        const firstFile = indexFile || loadedFiles.find((f: ProjectFile) => !f.isDirectory)
        if (firstFile) {
          setActiveFile(firstFile)
          setEditorContent(firstFile.content)
        }
      } catch (err) {
        console.error('Load failed:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [projectId, router])

  // Scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, generatingCode])

  // Generate preview
  const generatePreview = useCallback(() => {
    const html = files.find(f => f.path === '/index.html')
    const css = files.find(f => f.path === '/styles.css' || f.path === '/style.css')
    const js = files.find(f => f.path === '/app.js' || f.path === '/script.js')

    const getContent = (f: ProjectFile | undefined) => {
      if (!f) return ''
      return activeFile?.id === f.id ? editorContent : f.content
    }

    let htmlContent = getContent(html)
    if (!htmlContent) {
      return `<!DOCTYPE html><html><head><style>${getContent(css)}</style></head><body><script>${getContent(js)}</script></body></html>`
    }

    // Inject CSS inline if referenced
    const cssContent = getContent(css)
    if (cssContent && htmlContent.includes('styles.css')) {
      htmlContent = htmlContent.replace(
        /<link[^>]*href=["']styles\.css["'][^>]*>/gi,
        `<style>${cssContent}</style>`
      )
    }
    if (cssContent && htmlContent.includes('style.css')) {
      htmlContent = htmlContent.replace(
        /<link[^>]*href=["']style\.css["'][^>]*>/gi,
        `<style>${cssContent}</style>`
      )
    }

    // Inject JS inline if referenced
    const jsContent = getContent(js)
    if (jsContent && htmlContent.includes('app.js')) {
      htmlContent = htmlContent.replace(
        /<script[^>]*src=["']app\.js["'][^>]*><\/script>/gi,
        `<script>${jsContent}</script>`
      )
    }
    if (jsContent && htmlContent.includes('script.js')) {
      htmlContent = htmlContent.replace(
        /<script[^>]*src=["']script\.js["'][^>]*><\/script>/gi,
        `<script>${jsContent}</script>`
      )
    }

    return htmlContent
  }, [files, activeFile, editorContent])

  // Send message
  const sendMessage = async () => {
    if (!chatInput.trim() || chatLoading) return

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: chatInput,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    const text = chatInput
    setChatInput('')
    setChatLoading(true)
    setIsGenerating(true)
    setGeneratingCode('')
    setViewMode('code')

    try {
      const context = files.filter(f => !f.isDirectory).map(f =>
        `File: ${f.path}\n\`\`\`\n${f.id === activeFile?.id ? editorContent : f.content}\n\`\`\``
      ).join('\n\n')

      const res = await fetch('/api/vibe/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, context, history: messages.slice(-6) }),
      })

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No reader')

      const msgId = `assistant-${Date.now()}`
      setMessages(prev => [...prev, { id: msgId, role: 'assistant', content: '', timestamp: new Date() }])

      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        for (const line of chunk.split('\n')) {
          if (line.startsWith('data: ') && !line.includes('[DONE]')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.content) {
                full += data.content
                setGeneratingCode(full)
                setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: full } : m))
              }
            } catch {}
          }
        }
      }

      const updates = parseFileUpdates(full)
      if (updates.length > 0) {
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, fileUpdates: updates } : m))
        await applyFileUpdates(updates, msgId)
        // Switch to preview after applying
        setTimeout(() => {
          setViewMode('preview')
          setIsGenerating(false)
        }, 500)
      } else {
        setIsGenerating(false)
      }
    } catch (err) {
      console.error('Chat error:', err)
      setMessages(prev => [...prev, { id: `err-${Date.now()}`, role: 'assistant', content: 'Error occurred. Please try again.', timestamp: new Date() }])
      setIsGenerating(false)
    } finally {
      setChatLoading(false)
    }
  }

  // Helpers
  const getFileIcon = (f: ProjectFile) => {
    if (f.isDirectory) return Folder
    if (/\.(ts|js|tsx|jsx)$/.test(f.path)) return FileCode
    return FileText
  }

  const getLanguage = (f: ProjectFile | null) => {
    if (!f) return 'plaintext'
    const ext = f.path.split('.').pop()
    const map: Record<string, string> = { ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript', html: 'html', css: 'css', json: 'json' }
    return map[ext || ''] || 'plaintext'
  }

  if (loading) {
    return (
      <div className="h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <p className="text-zinc-500 text-sm">Loading project...</p>
        </div>
      </div>
    )
  }

  const fileTree = files.filter(f => f.path.split('/').length === 2)

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0f] text-white overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-[#0f0f15]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/vibe" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25 group-hover:shadow-violet-500/40 transition-shadow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-sm bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">Vibe</span>
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-sm text-zinc-400">{projectName}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFiles(!showFiles)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5",
              showFiles ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white hover:bg-white/5"
            )}
          >
            <Layers className="w-3.5 h-3.5" />
            Files
          </button>
          <div className="flex items-center bg-white/5 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('code')}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5",
                viewMode === 'code' ? "bg-white/10 text-white shadow-sm" : "text-zinc-500 hover:text-white"
              )}
            >
              <Code2 className="w-3.5 h-3.5" />
              Code
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5",
                viewMode === 'preview' ? "bg-white/10 text-white shadow-sm" : "text-zinc-500 hover:text-white"
              )}
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <div className="flex-1 flex min-h-0">
        {/* Left: Chat */}
        <div className="w-[420px] border-r border-white/5 flex flex-col bg-[#0a0a0f] flex-shrink-0">
          {/* Chat Header */}
          <div className="px-4 py-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <span className="text-sm font-medium text-zinc-300">AI Assistant</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">What would you like to build?</h3>
                <p className="text-sm text-zinc-500 mb-6">Describe your project and I'll generate production-ready code</p>
                <div className="w-full space-y-2">
                  {[
                    'Build a modern calculator app',
                    'Create a todo list with local storage',
                    'Design a landing page with animations',
                  ].map(s => (
                    <button
                      key={s}
                      onClick={() => setChatInput(s)}
                      className="w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-zinc-400 hover:text-white transition-all border border-white/5 hover:border-white/10"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[90%] rounded-2xl px-4 py-3",
                    msg.role === 'user'
                      ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white"
                      : "bg-white/5 border border-white/5"
                  )}>
                    <div className="text-sm whitespace-pre-wrap">
                      {msg.role === 'assistant'
                        ? (msg.content.replace(/```\w+:[^\n]+\n[\s\S]*?```/g, '').trim() || (msg.fileUpdates?.length ? 'Generating files...' : ''))
                        : msg.content
                      }
                    </div>
                    {msg.fileUpdates && msg.fileUpdates.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        {msg.fileUpdates.map((u, i) => (
                          <div
                            key={i}
                            onClick={() => {
                              const f = files.find(x => x.path === u.path)
                              if (f) {
                                setActiveFile(f)
                                setEditorContent(f.content)
                                setViewMode('code')
                              }
                            }}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/20 cursor-pointer hover:bg-black/30 transition-colors"
                          >
                            {u.applied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Loader2 className="w-3.5 h-3.5 text-violet-400 animate-spin" />
                            )}
                            <span className={cn("text-xs font-mono", u.applied ? "text-emerald-400" : "text-violet-400")}>
                              {u.path}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-white/5">
            <div className="relative">
              <textarea
                ref={inputRef}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder="Describe what you want to build..."
                disabled={chatLoading}
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 resize-none disabled:opacity-50"
              />
              <button
                onClick={sendMessage}
                disabled={!chatInput.trim() || chatLoading}
                className="absolute right-3 bottom-3 p-2 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-violet-500/25 transition-all"
              >
                {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Code/Preview */}
        <div className="flex-1 flex min-w-0">
          {/* File sidebar (collapsible) */}
          {showFiles && (
            <div className="w-52 border-r border-white/5 bg-[#0a0a0f] flex flex-col">
              <div className="p-3 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Files</span>
                <button
                  onClick={() => {
                    const name = prompt('File name (e.g., app.js)')
                    if (name) {
                      fetch('/api/vibe/files', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ projectId, path: name.startsWith('/') ? name : `/${name}`, content: '' }),
                      }).then(r => r.json()).then(d => {
                        if (d.file) {
                          setFiles(prev => [...prev, d.file])
                          setActiveFile(d.file)
                          setEditorContent('')
                        }
                      })
                    }
                  }}
                  className="p-1 text-zinc-500 hover:text-white hover:bg-white/5 rounded transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                {fileTree.map(f => {
                  const Icon = getFileIcon(f)
                  const active = activeFile?.id === f.id
                  return (
                    <div
                      key={f.id}
                      onClick={() => {
                        if (!f.isDirectory) {
                          setActiveFile(f)
                          setEditorContent(f.content)
                          setViewMode('code')
                        }
                      }}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-xs transition-all",
                        active ? "bg-violet-500/20 text-violet-300" : "text-zinc-500 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate">{f.path.split('/').pop()}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Main content area */}
          <div className="flex-1 flex flex-col min-w-0">
            {viewMode === 'code' || isGenerating ? (
              <>
                {/* Code view header */}
                <div className="h-10 bg-[#0f0f15] border-b border-white/5 flex items-center px-4">
                  {isGenerating ? (
                    <div className="flex items-center gap-2 text-xs text-violet-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating code...</span>
                    </div>
                  ) : activeFile ? (
                    <span className="text-xs text-zinc-500 font-mono">{activeFile.path}</span>
                  ) : null}
                </div>

                {/* Code content */}
                <div className="flex-1 min-h-0">
                  {isGenerating ? (
                    <div className="h-full bg-[#0a0a0f] p-4 overflow-auto">
                      <pre className="text-sm font-mono text-zinc-300 whitespace-pre-wrap animate-pulse">
                        {generatingCode || 'Starting generation...'}
                      </pre>
                    </div>
                  ) : activeFile ? (
                    <Editor
                      height="100%"
                      language={getLanguage(activeFile)}
                      value={editorContent}
                      theme="vs-dark"
                      onChange={handleEditorChange}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 13,
                        lineNumbers: 'on',
                        scrollBeyondLastLine: false,
                        wordWrap: 'on',
                        tabSize: 2,
                        automaticLayout: true,
                        padding: { top: 16 },
                        renderLineHighlight: 'none',
                        cursorBlinking: 'smooth',
                      }}
                    />
                  ) : (
                    <div className="h-full flex items-center justify-center text-zinc-600">
                      <div className="text-center">
                        <Code2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Select a file to edit</p>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Preview header */}
                <div className="h-10 bg-[#0f0f15] border-b border-white/5 flex items-center justify-between px-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewMode('code')}
                      className="p-1.5 text-zinc-500 hover:text-white hover:bg-white/5 rounded transition-colors"
                      title="View Code"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        const w = window.open('', '_blank')
                        if (w) {
                          w.document.write(generatePreview())
                          w.document.close()
                        }
                      }}
                      className="p-1.5 text-zinc-500 hover:text-white hover:bg-white/5 rounded transition-colors"
                      title="Open in new tab"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Preview iframe */}
                <div className="flex-1 bg-white">
                  <iframe
                    srcDoc={generatePreview()}
                    className="w-full h-full border-0"
                    sandbox="allow-scripts allow-modals allow-forms allow-popups"
                    title="Preview"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
