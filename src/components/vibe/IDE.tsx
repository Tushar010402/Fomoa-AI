'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useEditorStore, FileNode } from '@/stores/editorStore'
import { Loader2 } from 'lucide-react'

// Import Allotment normally since we're already client-side only via parent
import { Allotment } from 'allotment'

const CodeEditor = dynamic(() => import('./Editor/CodeEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-white">
      <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
    </div>
  ),
})

import EditorTabs from './Editor/EditorTabs'
import FileExplorer from './Sidebar/FileExplorer'
import AIChat from './Sidebar/AIChat'
import OutputPanel from './Panels/OutputPanel'
import IDEHeader from './IDEHeader'

import 'allotment/dist/style.css'

interface Props {
  projectId: string
  projectName: string
  initialFiles: FileNode[]
  language: string
}

export default function IDE({ projectId, projectName, initialFiles, language }: Props) {
  const { setProject, setFiles, isSidebarOpen, isAIChatOpen, isTerminalOpen, openFile } = useEditorStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setProject(projectId, projectName)
    setFiles(initialFiles)

    // Open first non-directory file by default
    const findFirstFile = (files: FileNode[]): FileNode | null => {
      for (const file of files) {
        if (!file.isDirectory) return file
        if (file.children) {
          const found = findFirstFile(file.children)
          if (found) return found
        }
      }
      return null
    }

    const firstFile = findFirstFile(initialFiles)
    if (firstFile) {
      openFile(firstFile)
    }
  }, [projectId, projectName, initialFiles, setProject, setFiles, openFile])

  if (!mounted) {
    return (
      <div className="h-screen bg-royal-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-royal-50 overflow-hidden">
      <IDEHeader projectName={projectName} language={language} />

      <div className="flex-1 min-h-0">
        <Allotment>
          {/* Left Sidebar - File Explorer */}
          {isSidebarOpen && (
            <Allotment.Pane preferredSize={240} minSize={180} maxSize={400}>
              <FileExplorer />
            </Allotment.Pane>
          )}

          {/* Main Editor Area */}
          <Allotment.Pane>
            <Allotment vertical>
              {/* Editor */}
              <Allotment.Pane>
                <div className="h-full flex flex-col bg-white">
                  <EditorTabs />
                  <div className="flex-1 min-h-0">
                    <CodeEditor />
                  </div>
                </div>
              </Allotment.Pane>

              {/* Bottom Panel - Terminal/Output */}
              {isTerminalOpen && (
                <Allotment.Pane preferredSize={200} minSize={100} maxSize={500}>
                  <OutputPanel />
                </Allotment.Pane>
              )}
            </Allotment>
          </Allotment.Pane>

          {/* Right Sidebar - AI Chat */}
          {isAIChatOpen && (
            <Allotment.Pane preferredSize={320} minSize={280} maxSize={500}>
              <AIChat />
            </Allotment.Pane>
          )}
        </Allotment>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  )
}

function StatusBar() {
  const { cursorPosition, activeTabId, openTabs, isExecuting } = useEditorStore()
  const activeTab = openTabs.find(t => t.id === activeTabId)

  return (
    <div className="h-6 bg-white border-t border-royal-200 flex items-center justify-between px-3 text-xs text-slate-500">
      <div className="flex items-center gap-4">
        <span>main</span>
        {isExecuting && (
          <span className="text-primary-400 flex items-center gap-1">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
            Running...
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
        {activeTab && <span className="capitalize">{activeTab.language}</span>}
      </div>
    </div>
  )
}
