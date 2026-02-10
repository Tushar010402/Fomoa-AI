import { create } from 'zustand'

export interface FileNode {
  id: string
  path: string
  name: string
  content: string
  language: string
  isDirectory: boolean
  children?: FileNode[]
  isModified?: boolean
}

export interface EditorTab {
  id: string
  path: string
  name: string
  language: string
  isModified: boolean
}

export interface CursorPosition {
  line: number
  column: number
}

export interface Selection {
  startLine: number
  startColumn: number
  endLine: number
  endColumn: number
  text: string
}

export interface Diagnostic {
  line: number
  column: number
  message: string
  severity: 'error' | 'warning' | 'info'
}

interface EditorState {
  // Project
  projectId: string | null
  projectName: string

  // Files
  files: FileNode[]
  openTabs: EditorTab[]
  activeTabId: string | null

  // Editor state
  cursorPosition: CursorPosition
  selection: Selection | null
  diagnostics: Diagnostic[]

  // UI state
  isSidebarOpen: boolean
  isTerminalOpen: boolean
  isAIChatOpen: boolean
  bottomPanelHeight: number

  // Execution
  isExecuting: boolean
  executionOutput: string

  // Actions
  setProject: (id: string, name: string) => void
  setFiles: (files: FileNode[]) => void
  openFile: (file: FileNode) => void
  closeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
  updateFileContent: (path: string, content: string) => void
  markFileAsModified: (path: string, isModified: boolean) => void
  setCursorPosition: (position: CursorPosition) => void
  setSelection: (selection: Selection | null) => void
  setDiagnostics: (diagnostics: Diagnostic[]) => void
  toggleSidebar: () => void
  toggleTerminal: () => void
  toggleAIChat: () => void
  setBottomPanelHeight: (height: number) => void
  setExecuting: (executing: boolean) => void
  appendOutput: (output: string) => void
  clearOutput: () => void
  createFile: (path: string, content: string, isDirectory?: boolean) => void
  deleteFile: (path: string) => void
  renameFile: (oldPath: string, newPath: string) => void
}

const getLanguageFromPath = (path: string): string => {
  const ext = path.split('.').pop()?.toLowerCase()
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    rs: 'rust',
    go: 'go',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    rb: 'ruby',
    php: 'php',
    html: 'html',
    css: 'css',
    json: 'json',
    md: 'markdown',
    sql: 'sql',
    sh: 'shell',
    yaml: 'yaml',
    yml: 'yaml',
  }
  return langMap[ext || ''] || 'plaintext'
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  // Initial state
  projectId: null,
  projectName: '',
  files: [],
  openTabs: [],
  activeTabId: null,
  cursorPosition: { line: 1, column: 1 },
  selection: null,
  diagnostics: [],
  isSidebarOpen: true,
  isTerminalOpen: true,
  isAIChatOpen: true,
  bottomPanelHeight: 200,
  isExecuting: false,
  executionOutput: '',

  // Actions
  setProject: (id, name) => set({ projectId: id, projectName: name }),

  setFiles: (files) => set({ files }),

  openFile: (file) => set((state) => {
    if (file.isDirectory) return state

    const existingTab = state.openTabs.find(t => t.path === file.path)
    if (existingTab) {
      return { activeTabId: existingTab.id }
    }

    const newTab: EditorTab = {
      id: file.id,
      path: file.path,
      name: file.name,
      language: file.language || getLanguageFromPath(file.path),
      isModified: false,
    }
    return {
      openTabs: [...state.openTabs, newTab],
      activeTabId: newTab.id,
    }
  }),

  closeTab: (tabId) => set((state) => {
    const tabIndex = state.openTabs.findIndex(t => t.id === tabId)
    if (tabIndex === -1) return state

    const newTabs = state.openTabs.filter(t => t.id !== tabId)
    let newActiveId = state.activeTabId

    if (state.activeTabId === tabId) {
      if (newTabs.length > 0) {
        const newIndex = Math.min(tabIndex, newTabs.length - 1)
        newActiveId = newTabs[newIndex].id
      } else {
        newActiveId = null
      }
    }

    return { openTabs: newTabs, activeTabId: newActiveId }
  }),

  setActiveTab: (tabId) => set({ activeTabId: tabId }),

  updateFileContent: (path, content) => set((state) => {
    const updateNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.path === path) {
          return { ...node, content, isModified: true }
        }
        if (node.children) {
          return { ...node, children: updateNode(node.children) }
        }
        return node
      })
    }

    const newTabs = state.openTabs.map(tab =>
      tab.path === path ? { ...tab, isModified: true } : tab
    )

    return { files: updateNode(state.files), openTabs: newTabs }
  }),

  markFileAsModified: (path, isModified) => set((state) => ({
    openTabs: state.openTabs.map(tab =>
      tab.path === path ? { ...tab, isModified } : tab
    ),
  })),

  setCursorPosition: (position) => set({ cursorPosition: position }),

  setSelection: (selection) => set({ selection }),

  setDiagnostics: (diagnostics) => set({ diagnostics }),

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  toggleTerminal: () => set((state) => ({ isTerminalOpen: !state.isTerminalOpen })),

  toggleAIChat: () => set((state) => ({ isAIChatOpen: !state.isAIChatOpen })),

  setBottomPanelHeight: (height) => set({ bottomPanelHeight: height }),

  setExecuting: (executing) => set({ isExecuting: executing }),

  appendOutput: (output) => set((state) => ({ executionOutput: state.executionOutput + output })),

  clearOutput: () => set({ executionOutput: '' }),

  createFile: (path, content, isDirectory = false) => set((state) => {
    const parts = path.split('/').filter(Boolean)
    const fileName = parts.pop()!

    const newNode: FileNode = {
      id: `file-${Date.now()}`,
      path,
      name: fileName,
      content,
      language: isDirectory ? '' : getLanguageFromPath(path),
      isDirectory,
      children: isDirectory ? [] : undefined,
    }

    if (parts.length === 0) {
      return { files: [...state.files, newNode] }
    }

    const addToParent = (nodes: FileNode[], pathParts: string[]): FileNode[] => {
      const currentPath = '/' + pathParts.join('/')
      return nodes.map(node => {
        if (node.path === currentPath && node.isDirectory && node.children) {
          return { ...node, children: [...node.children, newNode] }
        }
        if (node.children) {
          return { ...node, children: addToParent(node.children, pathParts) }
        }
        return node
      })
    }

    return { files: addToParent(state.files, parts) }
  }),

  deleteFile: (path) => set((state) => {
    const removeNode = (nodes: FileNode[]): FileNode[] => {
      return nodes
        .filter(node => node.path !== path)
        .map(node => ({
          ...node,
          children: node.children ? removeNode(node.children) : undefined,
        }))
    }

    const newFiles = removeNode(state.files)
    const newTabs = state.openTabs.filter(t => t.path !== path)
    let newActiveId = state.activeTabId

    if (state.activeTabId) {
      const activeTab = newTabs.find(t => t.id === state.activeTabId)
      if (!activeTab) {
        newActiveId = newTabs.length > 0 ? newTabs[0].id : null
      }
    }

    return { files: newFiles, openTabs: newTabs, activeTabId: newActiveId }
  }),

  renameFile: (oldPath, newPath) => set((state) => {
    const updatePath = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        const parts = newPath.split('/')
        if (node.path === oldPath) {
          return {
            ...node,
            path: newPath,
            name: parts[parts.length - 1],
            language: getLanguageFromPath(newPath),
          }
        }
        if (node.path.startsWith(oldPath + '/')) {
          return {
            ...node,
            path: newPath + node.path.slice(oldPath.length),
          }
        }
        if (node.children) {
          return { ...node, children: updatePath(node.children) }
        }
        return node
      })
    }

    const newTabs = state.openTabs.map(tab => {
      if (tab.path === oldPath) {
        const parts = newPath.split('/')
        return {
          ...tab,
          path: newPath,
          name: parts[parts.length - 1],
          language: getLanguageFromPath(newPath),
        }
      }
      return tab
    })

    return { files: updatePath(state.files), openTabs: newTabs }
  }),
}))
