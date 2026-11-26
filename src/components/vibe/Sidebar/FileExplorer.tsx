'use client'

import { useState } from 'react'
import { useEditorStore, FileNode } from '@/stores/editorStore'
import {
  Folder,
  FolderOpen,
  FileCode,
  FileJson,
  FileText,
  ChevronRight,
  ChevronDown,
  Plus,
  FolderPlus,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const fileIcons: Record<string, typeof FileCode> = {
  typescript: FileCode,
  javascript: FileCode,
  python: FileCode,
  json: FileJson,
  html: FileText,
  css: FileText,
  markdown: FileText,
}

export default function FileExplorer() {
  const { files, projectName, openFile } = useEditorStore()
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['/']))

  const toggleFolder = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }

  return (
    <div className="h-full flex flex-col bg-royal-50 border-r border-royal-200">
      {/* Header */}
      <div className="h-9 flex items-center justify-between px-3 border-b border-royal-200">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            className="p-1 text-slate-400 hover:text-white hover:bg-royal-100 rounded"
            title="New File"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            className="p-1 text-slate-400 hover:text-white hover:bg-royal-100 rounded"
            title="New Folder"
          >
            <FolderPlus className="w-4 h-4" />
          </button>
          <button
            className="p-1 text-slate-400 hover:text-white hover:bg-royal-100 rounded"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Project Root */}
      <div className="flex-1 overflow-y-auto py-2">
        <div
          className="flex items-center gap-1 px-2 py-1 text-slate-600 hover:text-white hover:bg-royal-100 cursor-pointer"
          onClick={() => toggleFolder('/')}
        >
          {expandedFolders.has('/') ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
          <FolderOpen className="w-4 h-4 text-primary-400" />
          <span className="text-sm font-medium truncate">{projectName}</span>
        </div>

        {expandedFolders.has('/') && (
          <div className="ml-2">
            <FileTree
              files={files}
              expandedFolders={expandedFolders}
              onToggleFolder={toggleFolder}
              onOpenFile={openFile}
              depth={1}
            />
          </div>
        )}
      </div>
    </div>
  )
}

interface FileTreeProps {
  files: FileNode[]
  expandedFolders: Set<string>
  onToggleFolder: (path: string) => void
  onOpenFile: (file: FileNode) => void
  depth: number
}

function FileTree({ files, expandedFolders, onToggleFolder, onOpenFile, depth }: FileTreeProps) {
  const { activeTabId, openTabs } = useEditorStore()
  const activeTab = openTabs.find(t => t.id === activeTabId)

  // Sort: folders first, then by name
  const sortedFiles = [...files].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) {
      return a.isDirectory ? -1 : 1
    }
    return a.name.localeCompare(b.name)
  })

  return (
    <div style={{ paddingLeft: `${depth * 8}px` }}>
      {sortedFiles.map((file) => {
        const isExpanded = expandedFolders.has(file.path)
        const isActive = activeTab?.path === file.path
        const Icon = file.isDirectory
          ? isExpanded
            ? FolderOpen
            : Folder
          : fileIcons[file.language] || FileText

        return (
          <div key={file.id}>
            <div
              className={cn(
                'flex items-center gap-1 px-2 py-1 cursor-pointer rounded-sm',
                isActive
                  ? 'bg-royal-100 text-white'
                  : 'text-slate-500 hover:text-white hover:bg-royal-100/50'
              )}
              onClick={() => {
                if (file.isDirectory) {
                  onToggleFolder(file.path)
                } else {
                  onOpenFile(file)
                }
              }}
            >
              {file.isDirectory ? (
                isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )
              ) : (
                <span className="w-4" />
              )}
              <Icon
                className={cn(
                  'w-4 h-4 flex-shrink-0',
                  file.isDirectory ? 'text-primary-400' : ''
                )}
              />
              <span className="text-sm truncate">{file.name}</span>
            </div>

            {file.isDirectory && isExpanded && file.children && (
              <FileTree
                files={file.children}
                expandedFolders={expandedFolders}
                onToggleFolder={onToggleFolder}
                onOpenFile={onOpenFile}
                depth={depth + 1}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
