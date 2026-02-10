'use client'

import { useEditorStore } from '@/stores/editorStore'
import { X, FileCode, FileJson, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

const fileIcons: Record<string, typeof FileCode> = {
  typescript: FileCode,
  javascript: FileCode,
  json: FileJson,
  default: FileText,
}

export default function EditorTabs() {
  const { openTabs, activeTabId, setActiveTab, closeTab } = useEditorStore()

  if (openTabs.length === 0) {
    return (
      <div className="h-9 bg-royal-50 border-b border-royal-200 flex items-center px-3">
        <span className="text-slate-400 text-sm">No files open</span>
      </div>
    )
  }

  return (
    <div className="h-9 bg-royal-50 border-b border-royal-200 flex items-center overflow-x-auto scrollbar-hide">
      {openTabs.map((tab) => {
        const isActive = tab.id === activeTabId
        const Icon = fileIcons[tab.language] || fileIcons.default

        return (
          <div
            key={tab.id}
            className={cn(
              'flex items-center gap-2 px-3 h-full border-r border-royal-200 cursor-pointer group min-w-0',
              isActive
                ? 'bg-white text-white'
                : 'bg-royal-50 text-slate-500 hover:bg-white/80 hover:text-slate-700'
            )}
            onClick={() => setActiveTab(tab.id)}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm truncate max-w-[120px]">{tab.name}</span>
            {tab.isModified && (
              <span className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0" />
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                closeTab(tab.id)
              }}
              className={cn(
                'p-0.5 rounded hover:bg-dark-700 flex-shrink-0',
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              )}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
