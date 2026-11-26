'use client'

import { useCallback, useEffect, useRef } from 'react'
import Editor, { OnMount, OnChange } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { useEditorStore } from '@/stores/editorStore'

export default function CodeEditor() {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  const { activeTabId, openTabs, files, updateFileContent, setCursorPosition, setSelection } = useEditorStore()

  const activeTab = openTabs.find(t => t.id === activeTabId)

  // Find file content
  const getFileContent = useCallback((path: string): string => {
    const findFile = (nodes: typeof files): string | null => {
      for (const node of nodes) {
        if (node.path === path) return node.content
        if (node.children) {
          const found = findFile(node.children)
          if (found !== null) return found
        }
      }
      return null
    }
    return findFile(files) || ''
  }, [files])

  const content = activeTab ? getFileContent(activeTab.path) : ''

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor

    // Configure editor
    editor.updateOptions({
      minimap: { enabled: true },
      fontSize: 14,
      fontFamily: 'JetBrains Mono, Menlo, Monaco, monospace',
      tabSize: 2,
      wordWrap: 'on',
      automaticLayout: true,
      scrollBeyondLastLine: false,
      lineNumbers: 'on',
      glyphMargin: true,
      folding: true,
      bracketPairColorization: { enabled: true },
      renderWhitespace: 'selection',
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
    })

    // Track cursor position
    editor.onDidChangeCursorPosition((e) => {
      setCursorPosition({
        line: e.position.lineNumber,
        column: e.position.column,
      })
    })

    // Track selection
    editor.onDidChangeCursorSelection((e) => {
      const selection = editor.getSelection()
      if (selection && !selection.isEmpty()) {
        const selectedText = editor.getModel()?.getValueInRange(selection) || ''
        setSelection({
          startLine: selection.startLineNumber,
          startColumn: selection.startColumn,
          endLine: selection.endLineNumber,
          endColumn: selection.endColumn,
          text: selectedText,
        })
      } else {
        setSelection(null)
      }
    })

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      // Trigger save - handled in IDEHeader
      document.dispatchEvent(new CustomEvent('save-file'))
    })

    // Focus the editor
    editor.focus()
  }

  const handleEditorChange: OnChange = (value) => {
    if (activeTab && value !== undefined) {
      updateFileContent(activeTab.path, value)
    }
  }

  // Listen for save events
  useEffect(() => {
    const handleSave = () => {
      // Save functionality is in IDEHeader
      const saveBtn = document.querySelector('[title="Save (Ctrl+S)"]') as HTMLButtonElement
      saveBtn?.click()
    }
    document.addEventListener('save-file', handleSave)
    return () => document.removeEventListener('save-file', handleSave)
  }, [])

  if (!activeTab) {
    return (
      <div className="h-full flex items-center justify-center bg-white text-slate-400">
        <div className="text-center">
          <p className="text-lg mb-2">No file selected</p>
          <p className="text-sm">Open a file from the explorer to start editing</p>
        </div>
      </div>
    )
  }

  return (
    <Editor
      height="100%"
      language={activeTab.language}
      value={content}
      theme="vs-dark"
      onMount={handleEditorMount}
      onChange={handleEditorChange}
      options={{
        readOnly: false,
      }}
      loading={
        <div className="h-full flex items-center justify-center bg-white text-slate-400">
          Loading editor...
        </div>
      }
    />
  )
}
