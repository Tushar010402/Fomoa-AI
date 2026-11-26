'use client'

import { useState, useRef, useEffect } from 'react'
import { useEditorStore } from '@/stores/editorStore'
import { Terminal, X, AlertCircle, Info, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type TabType = 'output' | 'problems'

export default function OutputPanel() {
  const [activeTab, setActiveTab] = useState<TabType>('output')
  const outputRef = useRef<HTMLDivElement>(null)
  const { executionOutput, diagnostics, clearOutput, toggleTerminal } = useEditorStore()

  // Auto-scroll to bottom when output changes
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [executionOutput])

  return (
    <div className="h-full flex flex-col bg-royal-50 border-t border-royal-200">
      {/* Tabs */}
      <div className="flex items-center justify-between px-2 border-b border-royal-200">
        <div className="flex items-center">
          <TabButton
            active={activeTab === 'output'}
            onClick={() => setActiveTab('output')}
            icon={<Terminal className="w-3.5 h-3.5" />}
            label="Output"
          />
          <TabButton
            active={activeTab === 'problems'}
            onClick={() => setActiveTab('problems')}
            icon={<AlertCircle className="w-3.5 h-3.5" />}
            label="Problems"
            badge={diagnostics.length > 0 ? diagnostics.length : undefined}
          />
        </div>
        <div className="flex items-center gap-1">
          {activeTab === 'output' && (
            <button
              onClick={clearOutput}
              className="p-1 text-slate-400 hover:text-white hover:bg-royal-100 rounded"
              title="Clear Output"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={toggleTerminal}
            className="p-1 text-slate-400 hover:text-white hover:bg-royal-100 rounded"
            title="Close Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'output' ? (
          <div
            ref={outputRef}
            className="h-full overflow-y-auto p-3 font-mono text-sm"
          >
            {executionOutput ? (
              <pre className="text-slate-600 whitespace-pre-wrap break-words">
                {executionOutput}
              </pre>
            ) : (
              <div className="text-slate-400 text-center py-8">
                <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Run your code to see output here</p>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full overflow-y-auto">
            {diagnostics.length === 0 ? (
              <div className="text-slate-400 text-center py-8">
                <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No problems detected</p>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {diagnostics.map((d, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex items-start gap-2 px-2 py-1.5 rounded text-sm cursor-pointer hover:bg-white',
                      d.severity === 'error' && 'text-red-400',
                      d.severity === 'warning' && 'text-yellow-400',
                      d.severity === 'info' && 'text-blue-400'
                    )}
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400">Ln {d.line}, Col {d.column}: </span>
                      {d.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

interface TabButtonProps {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  badge?: number
}

function TabButton({ active, onClick, icon, label, badge }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 px-3 py-2 text-xs transition-colors border-b-2 -mb-px',
        active
          ? 'text-white border-primary-500'
          : 'text-slate-500 hover:text-white border-transparent'
      )}
    >
      {icon}
      {label}
      {badge !== undefined && (
        <span className="ml-1 px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded text-xs">
          {badge}
        </span>
      )}
    </button>
  )
}
