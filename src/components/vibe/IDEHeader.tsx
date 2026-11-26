'use client'

import Link from 'next/link'
import { useEditorStore } from '@/stores/editorStore'
import {
  Sparkles,
  Play,
  PanelLeft,
  PanelRight,
  PanelBottom,
  Save,
  Download,
  Settings,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  projectName: string
  language: string
}

export default function IDEHeader({ projectName, language }: Props) {
  const {
    toggleSidebar,
    toggleAIChat,
    toggleTerminal,
    isSidebarOpen,
    isAIChatOpen,
    isTerminalOpen,
    isExecuting,
    openTabs,
    files,
  } = useEditorStore()

  const handleRun = async () => {
    const { activeTabId, clearOutput, setExecuting, appendOutput } = useEditorStore.getState()
    const activeTab = openTabs.find(t => t.id === activeTabId)

    if (!activeTab) {
      appendOutput('No file selected to run\n')
      return
    }

    // Find the file content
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

    const content = findFile(files, activeTab.path)
    if (!content) {
      appendOutput('Could not find file content\n')
      return
    }

    clearOutput()
    setExecuting(true)
    appendOutput(`> Running ${activeTab.name}...\n\n`)

    try {
      const response = await fetch('/api/vibe/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: content,
          language: activeTab.language,
          projectId: useEditorStore.getState().projectId,
        }),
      })

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response body')

      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const text = decoder.decode(value)
        appendOutput(text)
      }
    } catch (error) {
      appendOutput(`\nError: ${error instanceof Error ? error.message : 'Unknown error'}\n`)
    } finally {
      setExecuting(false)
      appendOutput('\n> Execution completed\n')
    }
  }

  const handleSave = async () => {
    const { activeTabId, files, projectId, markFileAsModified, appendOutput } = useEditorStore.getState()
    const activeTab = openTabs.find(t => t.id === activeTabId)

    if (!activeTab) return

    const findFile = (nodes: typeof files, path: string): typeof nodes[0] | null => {
      for (const node of nodes) {
        if (node.path === path) return node
        if (node.children) {
          const found = findFile(node.children, path)
          if (found) return found
        }
      }
      return null
    }

    const file = findFile(files, activeTab.path)
    if (!file) return

    try {
      await fetch('/api/vibe/files', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          fileId: file.id,
          content: file.content,
        }),
      })
      markFileAsModified(activeTab.path, false)
    } catch (error) {
      appendOutput(`Error saving file: ${error instanceof Error ? error.message : 'Unknown error'}\n`)
    }
  }

  return (
    <header className="h-12 bg-white border-b border-royal-200 flex items-center justify-between px-2">
      {/* Left Section */}
      <div className="flex items-center gap-2">
        <Link
          href="/vibe"
          className="flex items-center gap-2 px-2 py-1 rounded hover:bg-royal-100 transition-colors"
        >
          <div className="w-6 h-6 bg-gradient-to-br from-primary-500 to-primary-700 rounded flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-white hidden sm:inline">Fomoa Vibe</span>
        </Link>

        <span className="text-slate-400 hidden sm:inline">/</span>

        <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-royal-100 transition-colors text-slate-600 hover:text-white">
          <span className="text-sm truncate max-w-[150px]">{projectName}</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Center Section - Run */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleRun}
          disabled={isExecuting}
          className={cn(
            'flex items-center gap-2 px-4 py-1.5 rounded-lg font-medium text-sm transition-all',
            isExecuting
              ? 'bg-royal-100 text-slate-500 cursor-not-allowed'
              : 'bg-green-600 text-white hover:bg-green-700'
          )}
        >
          <Play className="w-4 h-4" />
          <span className="hidden sm:inline">{isExecuting ? 'Running...' : 'Run'}</span>
        </button>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-1">
        <button
          onClick={handleSave}
          className="p-2 text-slate-500 hover:text-white hover:bg-royal-100 rounded transition-colors"
          title="Save (Ctrl+S)"
        >
          <Save className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-dark-700 mx-1" />

        <button
          onClick={toggleSidebar}
          className={cn(
            'p-2 rounded transition-colors',
            isSidebarOpen
              ? 'text-primary-400 bg-royal-100'
              : 'text-slate-500 hover:text-white hover:bg-royal-100'
          )}
          title="Toggle Explorer"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <button
          onClick={toggleTerminal}
          className={cn(
            'p-2 rounded transition-colors',
            isTerminalOpen
              ? 'text-primary-400 bg-royal-100'
              : 'text-slate-500 hover:text-white hover:bg-royal-100'
          )}
          title="Toggle Terminal"
        >
          <PanelBottom className="w-4 h-4" />
        </button>

        <button
          onClick={toggleAIChat}
          className={cn(
            'p-2 rounded transition-colors',
            isAIChatOpen
              ? 'text-primary-400 bg-royal-100'
              : 'text-slate-500 hover:text-white hover:bg-royal-100'
          )}
          title="Toggle AI Chat"
        >
          <PanelRight className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-dark-700 mx-1" />

        <button
          className="p-2 text-slate-500 hover:text-white hover:bg-royal-100 rounded transition-colors"
          title="Download Project"
        >
          <Download className="w-4 h-4" />
        </button>

        <button
          className="p-2 text-slate-500 hover:text-white hover:bg-royal-100 rounded transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
