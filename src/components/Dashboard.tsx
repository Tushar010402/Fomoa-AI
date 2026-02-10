'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Sparkles,
  Key,
  BarChart3,
  DollarSign,
  Plus,
  Trash2,
  Copy,
  Check,
  Eye,
  EyeOff,
  MessageSquare,
  Settings,
  LogOut,
  CreditCard,
  Activity,
  Coins,
  FileText,
  Clock,
  Zap,
  Shield,
  CheckCircle2,
  XCircle,
  Clock4,
  Users,
  Wallet,
  TrendingUp,
  ArrowRight,
} from 'lucide-react'
import { cn, formatCurrency, formatNumber, formatDate, timeAgo } from '@/lib/utils'
import BillingSection from './BillingSection'

interface ApiKey {
  id: string
  name: string
  key: string
  isActive: boolean
  lastUsedAt: string | null
  createdAt: string
}

interface UsageData {
  totals: {
    promptTokens: number
    outputTokens: number
    totalTokens: number
    cost: number
    requests: number
  }
  usageLogs: Array<{
    id: string
    model: string
    promptTokens: number
    outputTokens: number
    totalTokens: number
    cost: number
    endpoint: string
    createdAt: string
  }>
}

interface User {
  id: string
  email: string
  name: string | null
  credits: number
  role: string
}

interface VibeAccessRequest {
  id: string
  userId: string
  email: string
  name: string | null
  reason: string | null
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  reviewedAt: string | null
  user: {
    id: string
    email: string
    name: string | null
    createdAt: string
  }
}

interface VibeRequestCounts {
  pending: number
  approved: number
  rejected: number
}

interface Props {
  user: User
}

export default function Dashboard({ user }: Props) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'overview' | 'keys' | 'usage' | 'logs' | 'billing' | 'admin'>('overview')
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [usageData, setUsageData] = useState<UsageData | null>(null)
  const [newKeyName, setNewKeyName] = useState('')
  const [newKey, setNewKey] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Admin state
  const [vibeRequests, setVibeRequests] = useState<VibeAccessRequest[]>([])
  const [vibeRequestCounts, setVibeRequestCounts] = useState<VibeRequestCounts>({ pending: 0, approved: 0, rejected: 0 })
  const [processingRequest, setProcessingRequest] = useState<string | null>(null)

  useEffect(() => {
    fetchApiKeys()
    fetchUsage()
    if (user.role === 'admin') {
      fetchVibeRequests()
    }
  }, [])

  const fetchApiKeys = async () => {
    try {
      const res = await fetch('/api/keys')
      const data = await res.json()
      if (data.apiKeys) {
        setApiKeys(data.apiKeys)
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error)
    }
  }

  const fetchUsage = async () => {
    try {
      const res = await fetch('/api/usage?days=30')
      const data = await res.json()
      setUsageData(data)
    } catch (error) {
      console.error('Failed to fetch usage:', error)
    }
  }

  const fetchVibeRequests = async () => {
    try {
      const res = await fetch('/api/admin/vibe-requests')
      const data = await res.json()
      setVibeRequests(data.requests || [])
      setVibeRequestCounts(data.counts || { pending: 0, approved: 0, rejected: 0 })
    } catch (error) {
      console.error('Failed to fetch vibe requests:', error)
    }
  }

  const handleVibeRequest = async (requestId: string, action: 'approve' | 'reject') => {
    setProcessingRequest(requestId)
    try {
      const res = await fetch('/api/admin/vibe-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action }),
      })
      if (res.ok) {
        fetchVibeRequests()
      }
    } catch (error) {
      console.error('Failed to process request:', error)
    } finally {
      setProcessingRequest(null)
    }
  }

  const createApiKey = async () => {
    if (!newKeyName.trim()) return

    setIsCreating(true)
    try {
      const res = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName }),
      })

      const data = await res.json()
      if (data.apiKey) {
        setNewKey(data.apiKey.key)
        setNewKeyName('')
        fetchApiKeys()
      }
    } catch (error) {
      console.error('Failed to create API key:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const deleteApiKey = async (id: string) => {
    try {
      await fetch(`/api/keys?id=${id}`, { method: 'DELETE' })
      setApiKeys((prev) => prev.filter((k) => k.id !== id))
    } catch (error) {
      console.error('Failed to delete API key:', error)
    }
  }

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedKey(id)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-royal-50">
      {/* Navigation - Glass style */}
      <nav className="border-b border-royal-200 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4 sm:gap-6">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity" />
                  <div className="relative w-9 h-9 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-lg">
                    <Sparkles className="w-5 h-5 text-gray-900" />
                  </div>
                </div>
                <span className="text-lg sm:text-xl font-bold text-gray-900 hidden sm:block">Fomoa AI</span>
              </Link>
              <div className="hidden md:flex items-center gap-1">
                <Link href="/chat" className="flex items-center gap-2 px-4 py-2 min-h-[40px] text-slate-500 hover:text-gray-900 hover:bg-royal-100 rounded-xl transition-all text-sm font-medium">
                  <MessageSquare className="w-4 h-4" />
                  Chat
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Credits Badge */}
              <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-accent-lime/10 to-accent-lime/5 rounded-xl border border-accent-lime/20">
                <Wallet className="w-4 h-4 text-accent-lime" />
                <span className="text-sm font-semibold text-gray-900">{formatCurrency(user.credits)}</span>
              </div>
              <button
                onClick={logout}
                className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Tabs - Modern pill style with scrollable on mobile */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 sm:mb-8 p-1.5 bg-royal-100/50 backdrop-blur-sm rounded-2xl overflow-x-auto scrollbar-hide -mx-2 px-2 sm:mx-0 sm:px-1.5 border border-royal-200">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'keys', label: 'API Keys', icon: Key },
            { id: 'usage', label: 'Usage', icon: Activity },
            { id: 'logs', label: 'Logs', icon: FileText },
            { id: 'billing', label: 'Billing', icon: CreditCard },
            ...(user.role === 'admin' ? [{ id: 'admin', label: 'Admin', icon: Shield }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                'flex items-center gap-2 px-3 sm:px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap flex-shrink-0',
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-gray-900 shadow-lg shadow-primary-500/25'
                  : 'text-slate-500 hover:text-gray-900 hover:bg-royal-100'
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Credits Card */}
              <div className="card-glass rounded-2xl p-5 sm:p-6 border border-accent-lime/20 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-lime/5 to-transparent pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-slate-500 text-sm font-medium">Credits Balance</h3>
                    <div className="w-10 h-10 rounded-xl bg-accent-lime/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Wallet className="w-5 h-5 text-accent-lime" />
                    </div>
                  </div>
                  <p className="text-3xl sm:text-4xl font-bold text-gray-900">{formatCurrency(user.credits)}</p>
                  <p className="text-xs text-slate-400 mt-2">Available for API calls</p>
                </div>
              </div>

              {/* Requests Card */}
              <div className="card-glass rounded-2xl p-5 sm:p-6 border border-primary-500/20 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-slate-500 text-sm font-medium">Total Requests (30d)</h3>
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Activity className="w-5 h-5 text-primary-400" />
                    </div>
                  </div>
                  <p className="text-3xl sm:text-4xl font-bold text-gray-900">
                    {formatNumber(usageData?.totals.requests || 0)}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">API calls this month</p>
                </div>
              </div>

              {/* Tokens Card */}
              <div className="card-glass rounded-2xl p-5 sm:p-6 border border-accent-violet/20 relative overflow-hidden group sm:col-span-2 lg:col-span-1">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-violet/5 to-transparent pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-slate-500 text-sm font-medium">Tokens Used (30d)</h3>
                    <div className="w-10 h-10 rounded-xl bg-accent-violet/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <BarChart3 className="w-5 h-5 text-accent-violet" />
                    </div>
                  </div>
                  <p className="text-3xl sm:text-4xl font-bold text-gray-900">
                    {formatNumber(usageData?.totals.totalTokens || 0)}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">Input + Output tokens</p>
                </div>
              </div>
            </div>

            {/* Quick Start Code */}
            <div className="card-glass rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Quick Start</h3>
                <span className="text-xs text-slate-400 px-2 py-1 bg-royal-100 rounded-lg">cURL</span>
              </div>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 via-accent-violet/5 to-accent-fuchsia/5 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-white/80 backdrop-blur-sm rounded-xl p-4 overflow-x-auto border border-royal-200">
                  <pre className="text-sm text-slate-600 font-mono">
                    <code>{`curl -X POST https://fomoa.cloud/api/v1/chat \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "fomoa-vision-1.5",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* API Keys Tab */}
        {activeTab === 'keys' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">API Keys</h2>
                <p className="text-slate-500 text-sm mt-1">
                  Manage your API keys for programmatic access
                </p>
              </div>
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-gray-900 font-semibold rounded-xl shadow-lg hover:shadow-glow-cyan transition-all duration-300"
              >
                <Plus className="w-4 h-4" />
                Create Key
              </button>
            </div>

            {/* New Key Modal */}
            {(showCreateForm || newKey) && (
              <div className="card-glass rounded-2xl p-5 sm:p-6 border border-primary-500/30 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent pointer-events-none" />
                <div className="relative">
                  {newKey ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-accent-lime">
                        <div className="w-8 h-8 rounded-lg bg-accent-lime/20 flex items-center justify-center">
                          <Check className="w-5 h-5" />
                        </div>
                        <span className="font-semibold">API Key Created Successfully!</span>
                      </div>
                      <p className="text-slate-500 text-sm">
                        Make sure to copy your API key now. You won&apos;t be able to see it again!
                      </p>
                      <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-royal-200">
                        <code className="flex-1 text-sm text-gray-900 font-mono break-all">{newKey}</code>
                        <button
                          onClick={() => copyToClipboard(newKey, 'new')}
                          className="p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-gray-900 hover:bg-royal-100 rounded-lg transition-all"
                        >
                          {copiedKey === 'new' ? (
                            <Check className="w-4 h-4 text-accent-lime" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          setNewKey(null)
                          setShowCreateForm(false)
                        }}
                        className="px-4 py-2.5 min-h-[44px] bg-royal-100 hover:bg-royal-200 text-gray-900 rounded-xl transition-all border border-royal-200"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900">Create New API Key</h3>
                      <div>
                        <label className="block text-sm text-slate-500 mb-2 font-medium">Key Name</label>
                        <input
                          type="text"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          placeholder="e.g., Production, Development"
                          className="w-full px-4 py-3 min-h-[48px] bg-white/80 backdrop-blur-sm border border-royal-200 rounded-xl text-gray-900 placeholder:text-slate-400 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 transition-all"
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={createApiKey}
                          disabled={!newKeyName.trim() || isCreating}
                          className="px-4 py-2.5 min-h-[44px] bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-400 hover:to-primary-500 text-gray-900 font-semibold rounded-xl shadow-lg hover:shadow-glow-cyan transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCreating ? 'Creating...' : 'Create Key'}
                        </button>
                        <button
                          onClick={() => setShowCreateForm(false)}
                          className="px-4 py-2.5 min-h-[44px] bg-royal-100 hover:bg-royal-200 text-slate-600 hover:text-gray-900 rounded-xl transition-all border border-royal-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Keys List */}
            <div className="space-y-3">
              {apiKeys.length === 0 ? (
                <div className="card-glass rounded-2xl text-center py-12 px-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-royal-100 flex items-center justify-center">
                    <Key className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500 font-medium">No API keys yet</p>
                  <p className="text-slate-400 text-sm mt-1">
                    Create your first API key to get started
                  </p>
                </div>
              ) : (
                apiKeys.map((key) => (
                  <div
                    key={key.id}
                    className={cn(
                      'card-glass rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300',
                      key.isActive ? 'border border-accent-lime/20 hover:border-accent-lime/30' : 'border border-royal-200'
                    )}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h4 className="font-semibold text-gray-900">{key.name}</h4>
                        <span
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-xs font-medium',
                            key.isActive
                              ? 'bg-accent-lime/10 text-accent-lime'
                              : 'bg-royal-100 text-slate-500'
                          )}
                        >
                          {key.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-slate-500">
                        <code className="font-mono text-slate-600 bg-royal-100 px-2 py-0.5 rounded">{key.key}</code>
                        <span className="hidden sm:inline">•</span>
                        <span>Created {formatDate(key.createdAt)}</span>
                        {key.lastUsedAt && (
                          <>
                            <span className="hidden sm:inline">•</span>
                            <span>Last used {timeAgo(key.lastUsedAt)}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteApiKey(key.id)}
                      className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all self-end sm:self-auto"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Usage Tab */}
        {activeTab === 'usage' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Usage Statistics</h2>
              <p className="text-slate-500 text-sm mt-1">
                View your API usage over the last 30 days
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="card-glass rounded-xl sm:rounded-2xl p-4 sm:p-5">
                <p className="text-slate-500 text-xs sm:text-sm font-medium">Total Requests</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                  {formatNumber(usageData?.totals.requests || 0)}
                </p>
              </div>
              <div className="card-glass rounded-xl sm:rounded-2xl p-4 sm:p-5">
                <p className="text-slate-500 text-xs sm:text-sm font-medium">Input Tokens</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                  {formatNumber(usageData?.totals.promptTokens || 0)}
                </p>
              </div>
              <div className="card-glass rounded-xl sm:rounded-2xl p-4 sm:p-5">
                <p className="text-slate-500 text-xs sm:text-sm font-medium">Output Tokens</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                  {formatNumber(usageData?.totals.outputTokens || 0)}
                </p>
              </div>
              <div className="card-glass rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-primary-500/20">
                <p className="text-slate-500 text-xs sm:text-sm font-medium">Total Cost</p>
                <p className="text-xl sm:text-2xl font-bold text-primary-400 mt-1">
                  {formatCurrency(usageData?.totals.cost || 0)}
                </p>
              </div>
            </div>

            <div className="card-glass rounded-2xl p-4 sm:p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="text-left text-slate-500 text-xs sm:text-sm border-b border-royal-200">
                      <th className="pb-3 px-4 sm:px-0 font-medium">Time</th>
                      <th className="pb-3 font-medium">Model</th>
                      <th className="pb-3 font-medium hidden sm:table-cell">Endpoint</th>
                      <th className="pb-3 font-medium text-right">Tokens</th>
                      <th className="pb-3 pr-4 sm:pr-0 font-medium text-right">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {usageData?.usageLogs.slice(0, 20).map((log) => (
                      <tr key={log.id} className="border-b border-royal-200 hover:bg-royal-100 transition-colors">
                        <td className="py-3 px-4 sm:px-0 text-slate-600">{timeAgo(log.createdAt)}</td>
                        <td className="py-3">
                          <span className="px-2 py-1 bg-primary-500/10 text-primary-400 rounded-lg text-xs font-medium">
                            {log.model.replace('fomoa-', '')}
                          </span>
                        </td>
                        <td className="py-3 text-slate-500 font-mono text-xs hidden sm:table-cell">/{log.endpoint}</td>
                        <td className="py-3 text-right text-slate-600">
                          {formatNumber(log.totalTokens)}
                        </td>
                        <td className="py-3 pr-4 sm:pr-0 text-right text-slate-600">
                          {formatCurrency(log.cost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* API Logs Tab */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">API Request Logs</h2>
              <p className="text-slate-500 text-sm mt-1">
                Detailed logs of all your API requests
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-primary-400" />
                  <p className="text-slate-500 text-sm">Requests Today</p>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {usageData?.usageLogs.filter(log => {
                    const today = new Date().toDateString()
                    return new Date(log.createdAt).toDateString() === today
                  }).length || 0}
                </p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-primary-400" />
                  <p className="text-slate-500 text-sm">Avg Response Time</p>
                </div>
                <p className="text-2xl font-bold text-gray-900">~1.5s</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-4 h-4 text-green-400" />
                  <p className="text-slate-500 text-sm">Success Rate</p>
                </div>
                <p className="text-2xl font-bold text-green-400">99.9%</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-primary-400" />
                  <p className="text-slate-500 text-sm">Total Cost Today</p>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(usageData?.usageLogs.filter(log => {
                    const today = new Date().toDateString()
                    return new Date(log.createdAt).toDateString() === today
                  }).reduce((acc, log) => acc + log.cost, 0) || 0)}
                </p>
              </div>
            </div>

            {/* Detailed Logs Table */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Request History</h3>
                <span className="text-sm text-slate-500 hidden sm:inline">Last 50 requests</span>
              </div>
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="text-left text-slate-500 text-sm border-b border-royal-200">
                      <th className="pb-3 font-medium">Time</th>
                      <th className="pb-3 font-medium">Model</th>
                      <th className="pb-3 font-medium hidden lg:table-cell">Endpoint</th>
                      <th className="pb-3 font-medium text-right hidden md:table-cell">In</th>
                      <th className="pb-3 font-medium text-right hidden md:table-cell">Out</th>
                      <th className="pb-3 font-medium text-right">Tokens</th>
                      <th className="pb-3 font-medium text-right">Cost</th>
                      <th className="pb-3 font-medium text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {usageData?.usageLogs.slice(0, 50).map((log) => (
                      <tr key={log.id} className="border-b border-royal-200/50 hover:bg-royal-100/30 transition-colors">
                        <td className="py-3 text-slate-600">
                          <div className="flex flex-col">
                            <span className="text-xs sm:text-sm">{new Date(log.createdAt).toLocaleDateString()}</span>
                            <span className="text-slate-400 text-xs">
                              {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-1 bg-primary-500/10 text-primary-400 rounded text-xs font-medium whitespace-nowrap">
                            {log.model.replace('fomoa-', '')}
                          </span>
                        </td>
                        <td className="py-3 text-slate-500 font-mono text-xs hidden lg:table-cell">
                          /{log.endpoint}
                        </td>
                        <td className="py-3 text-right text-slate-600 hidden md:table-cell">
                          {formatNumber(log.promptTokens)}
                        </td>
                        <td className="py-3 text-right text-slate-600 hidden md:table-cell">
                          {formatNumber(log.outputTokens)}
                        </td>
                        <td className="py-3 text-right text-gray-900 font-medium">
                          {formatNumber(log.totalTokens)}
                        </td>
                        <td className="py-3 text-right text-slate-600">
                          {formatCurrency(log.cost)}
                        </td>
                        <td className="py-3 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-500/10 text-green-400 rounded text-xs">
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                            200
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!usageData?.usageLogs || usageData.usageLogs.length === 0) && (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-500">No API requests yet</p>
                    <p className="text-slate-400 text-sm mt-1">
                      Make your first API call to see logs here
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* API Usage Tips */}
            <div className="card bg-royal-100/50 border-royal-200">
              <h4 className="text-slate-700 font-medium mb-3">Understanding Your Logs</h4>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-primary-400 font-medium mb-1">Models</p>
                  <p className="text-slate-500">
                    <code className="text-xs bg-slate-700 text-slate-100 px-1 py-0.5 rounded">fomoa-vision-1.5</code> - Vision & Text
                  </p>
                </div>
                <div>
                  <p className="text-primary-400 font-medium mb-1">Endpoints</p>
                  <p className="text-slate-500">
                    <code className="text-xs bg-slate-700 text-slate-100 px-1 py-0.5 rounded">/v1/chat</code> - API requests
                  </p>
                </div>
                <div>
                  <p className="text-primary-400 font-medium mb-1">Pricing</p>
                  <p className="text-slate-500">
                    ₹49 per million tokens
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === 'billing' && (
          <BillingSection user={user} onCreditsUpdate={(newCredits) => {
            // Force refresh to update credits
            window.location.reload()
          }} />
        )}

        {/* Admin Tab */}
        {activeTab === 'admin' && user.role === 'admin' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Vibe Beta Access Requests</h2>
              <p className="text-slate-500 text-sm mt-1">
                Manage user requests for early beta access to Vibe Coder
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <Clock4 className="w-4 h-4 text-amber-400" />
                  <p className="text-slate-500 text-sm">Pending</p>
                </div>
                <p className="text-2xl font-bold text-amber-400">{vibeRequestCounts.pending}</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  <p className="text-slate-500 text-sm">Approved</p>
                </div>
                <p className="text-2xl font-bold text-green-400">{vibeRequestCounts.approved}</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <p className="text-slate-500 text-sm">Rejected</p>
                </div>
                <p className="text-2xl font-bold text-red-400">{vibeRequestCounts.rejected}</p>
              </div>
              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-primary-400" />
                  <p className="text-slate-500 text-sm">Total Requests</p>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {vibeRequestCounts.pending + vibeRequestCounts.approved + vibeRequestCounts.rejected}
                </p>
              </div>
            </div>

            {/* Pending Requests */}
            {vibeRequests.filter(r => r.status === 'pending').length > 0 && (
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <Clock4 className="w-5 h-5 text-amber-400" />
                  Pending Requests
                </h3>
                <div className="space-y-3">
                  {vibeRequests.filter(r => r.status === 'pending').map((request) => (
                    <div key={request.id} className="flex items-start justify-between p-4 bg-royal-100 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">{request.user.email}</span>
                          {request.user.name && (
                            <span className="text-slate-500 text-sm">({request.user.name})</span>
                          )}
                        </div>
                        {request.reason && (
                          <p className="text-slate-500 text-sm mb-2">&quot;{request.reason}&quot;</p>
                        )}
                        <p className="text-slate-400 text-xs">
                          Requested {timeAgo(request.createdAt)} • Account created {formatDate(request.user.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => handleVibeRequest(request.id, 'approve')}
                          disabled={processingRequest === request.id}
                          className="px-3 py-1.5 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                          {processingRequest === request.id ? '...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleVibeRequest(request.id, 'reject')}
                          disabled={processingRequest === request.id}
                          className="px-3 py-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                          {processingRequest === request.id ? '...' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Requests */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">All Requests</h3>
              {vibeRequests.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-500">No access requests yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-slate-500 text-sm border-b border-royal-200">
                        <th className="pb-3 font-medium">User</th>
                        <th className="pb-3 font-medium">Reason</th>
                        <th className="pb-3 font-medium">Requested</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {vibeRequests.map((request) => (
                        <tr key={request.id} className="border-b border-royal-200/50">
                          <td className="py-3">
                            <div>
                              <span className="text-gray-900">{request.user.email}</span>
                              {request.user.name && (
                                <span className="text-slate-400 text-xs block">{request.user.name}</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 text-slate-500 max-w-xs truncate">
                            {request.reason || '-'}
                          </td>
                          <td className="py-3 text-slate-500">
                            {timeAgo(request.createdAt)}
                          </td>
                          <td className="py-3">
                            <span className={cn(
                              'px-2 py-1 rounded text-xs font-medium',
                              request.status === 'pending' && 'bg-amber-500/10 text-amber-400',
                              request.status === 'approved' && 'bg-green-500/10 text-green-400',
                              request.status === 'rejected' && 'bg-red-500/10 text-red-400'
                            )}>
                              {request.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {request.status === 'pending' && (
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleVibeRequest(request.id, 'approve')}
                                  disabled={processingRequest === request.id}
                                  className="p-1.5 text-green-400 hover:bg-green-500/10 rounded transition-colors disabled:opacity-50"
                                  title="Approve"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleVibeRequest(request.id, 'reject')}
                                  disabled={processingRequest === request.id}
                                  className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-colors disabled:opacity-50"
                                  title="Reject"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
