'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Folder, Clock, Code2, Sparkles, Globe, Braces, Loader2, ArrowRight, Zap, Layers, Send, CheckCircle2, XCircle, Clock4 } from 'lucide-react'

interface Project {
  id: string
  name: string
  description: string | null
  language: string
  updatedAt: string
}

interface AccessStatus {
  hasAccess: boolean
  status: 'none' | 'pending' | 'approved' | 'rejected'
  canRequest?: boolean
  isAdmin?: boolean
  requestedAt?: string
  reviewedAt?: string
}

const templates = [
  { id: 'html', name: 'Web App', icon: Globe, color: 'from-blue-500 to-cyan-500', description: 'HTML, CSS & JavaScript' },
  { id: 'react', name: 'React', icon: Layers, color: 'from-cyan-500 to-blue-500', description: 'React with JSX' },
  { id: 'typescript', name: 'TypeScript', icon: Braces, color: 'from-blue-600 to-indigo-600', description: 'Type-safe JavaScript' },
  { id: 'python', name: 'Python', icon: Code2, color: 'from-yellow-500 to-green-500', description: 'Python scripts' },
]

export default function VibePage() {
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState<string | null>(null)
  const [accessStatus, setAccessStatus] = useState<AccessStatus | null>(null)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  useEffect(() => {
    checkAccess()
  }, [])

  const checkAccess = async () => {
    try {
      const res = await fetch('/api/vibe/access')
      if (res.status === 401) {
        router.push('/login?redirect=/vibe')
        return
      }
      const data = await res.json()
      setAccessStatus(data)

      // If user has access, fetch projects
      if (data.hasAccess) {
        fetchProjects()
      } else {
        setLoading(false)
      }
    } catch (error) {
      console.error('Failed to check access:', error)
      setLoading(false)
    }
  }

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/vibe/projects')
      if (res.status === 401) {
        router.push('/login?redirect=/vibe')
        return
      }
      const data = await res.json()
      setProjects(data.projects || [])
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const submitRequest = async () => {
    if (submitting) return
    setSubmitting(true)

    try {
      const res = await fetch('/api/vibe/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })

      if (res.ok) {
        setSubmitSuccess(true)
        setAccessStatus({ hasAccess: false, status: 'pending' })
      }
    } catch (error) {
      console.error('Failed to submit request:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const createProject = async (templateId: string, language: string) => {
    if (creating) return
    setCreating(templateId)

    try {
      const res = await fetch('/api/vibe/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template: templateId, language }),
      })

      if (res.status === 401) {
        router.push('/login?redirect=/vibe')
        return
      }

      const data = await res.json()
      if (data.project?.id) {
        router.push(`/vibe/${data.project.id}`)
      }
    } catch (error) {
      console.error('Failed to create project:', error)
      setCreating(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-royal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-violet to-accent-fuchsia rounded-2xl blur-xl opacity-50 animate-pulse" />
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-violet to-accent-fuchsia flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-slate-800" />
            </div>
          </div>
          <p className="text-slate-500 text-sm mt-4">Loading...</p>
        </div>
      </div>
    )
  }

  // Show beta request page if no access
  if (!accessStatus?.hasAccess) {
    return (
      <div className="min-h-screen bg-royal-50">
        {/* Header - Glass style */}
        <header className="border-b border-royal-200 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-3 sm:gap-4">
                <Link href="/" className="flex items-center gap-2.5 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-accent-violet to-accent-fuchsia rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity" />
                    <div className="relative w-9 h-9 bg-gradient-to-br from-accent-violet to-accent-fuchsia rounded-xl flex items-center justify-center shadow-lg">
                      <Sparkles className="w-5 h-5 text-slate-800" />
                    </div>
                  </div>
                  <span className="text-lg font-bold text-slate-800 hidden sm:block">Fomoa</span>
                </Link>
                <div className="h-5 w-px bg-white/10" />
                <span className="text-slate-500 font-medium">Vibe</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <Link href="/chat" className="px-3 sm:px-4 py-2 min-h-[40px] flex items-center text-sm text-slate-500 hover:text-slate-800 hover:bg-royal-100 rounded-xl transition-all">
                  Chat
                </Link>
                <Link href="/dashboard" className="px-3 sm:px-4 py-2 min-h-[40px] flex items-center text-sm text-slate-500 hover:text-slate-800 hover:bg-royal-100 rounded-xl transition-all">
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-6 py-20">
          {/* Beta Badge */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm mb-6">
              <Zap className="w-4 h-4" />
              Early Beta
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
              Vibe Coder
            </h1>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              AI-powered code generation platform. Describe what you want to build and watch it come to life.
            </p>
          </div>

          {/* Status Card */}
          <div className="bg-[#0f0f15] border border-royal-200 rounded-2xl p-8">
            {accessStatus?.status === 'pending' || submitSuccess ? (
              // Pending Request
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Clock4 className="w-8 h-8 text-amber-400" />
                </div>
                <h2 className="text-xl font-semibold text-slate-800 mb-2">Request Pending</h2>
                <p className="text-slate-500 mb-6">
                  Your request for early beta access has been submitted. We&apos;ll review it and notify you once approved.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 rounded-xl text-amber-400 text-sm">
                  <Clock4 className="w-4 h-4" />
                  Awaiting Review
                </div>
              </div>
            ) : accessStatus?.status === 'rejected' ? (
              // Rejected
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <XCircle className="w-8 h-8 text-red-400" />
                </div>
                <h2 className="text-xl font-semibold text-slate-800 mb-2">Request Not Approved</h2>
                <p className="text-slate-500">
                  Unfortunately, your request for early beta access was not approved at this time. Please try again later.
                </p>
              </div>
            ) : (
              // Request Form
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-violet-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-800 mb-2">Request Early Access</h2>
                  <p className="text-slate-500">
                    Vibe Coder is currently in early beta. Submit a request to get access.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">
                      Why do you want access? (optional)
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Tell us about your use case or what you want to build..."
                      rows={4}
                      className="w-full bg-royal-100/50 border border-royal-200 rounded-xl px-4 py-3 text-slate-800 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 resize-none"
                    />
                  </div>

                  <button
                    onClick={submitRequest}
                    disabled={submitting}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-slate-800 font-medium rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Submit Request
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Features Preview */}
          <div className="mt-12 grid grid-cols-3 gap-4">
            {[
              { icon: Zap, label: 'AI Code Generation' },
              { icon: Globe, label: 'Live Preview' },
              { icon: Code2, label: 'Multi-File Projects' },
            ].map((feature, i) => (
              <div key={i} className="bg-[#0f0f15] border border-royal-200 rounded-xl p-4 text-center">
                <feature.icon className="w-6 h-6 text-zinc-600 mx-auto mb-2" />
                <span className="text-xs text-slate-500">{feature.label}</span>
              </div>
            ))}
          </div>
        </main>
      </div>
    )
  }

  // User has access - show normal page
  return (
    <div className="min-h-screen bg-royal-50">
      {/* Header */}
      <header className="border-b border-royal-200 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/25 group-hover:shadow-violet-500/40 transition-shadow">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-semibold text-slate-800">Fomoa</span>
              </Link>
              <div className="h-5 w-px bg-royal-200" />
              <span className="text-slate-500 font-medium">Vibe</span>
              <div className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-600 text-xs font-medium">
                Beta
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/chat" className="px-4 py-2 text-sm text-slate-500 hover:text-slate-800 transition-colors">
                Chat
              </Link>
              <Link href="/dashboard" className="px-4 py-2 text-sm text-slate-500 hover:text-slate-800 transition-colors">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 text-sm mb-6">
            <Zap className="w-4 h-4" />
            AI-Powered Development
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Build anything with
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent"> Vibe</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Describe what you want to build and watch AI generate production-ready code in seconds
          </p>
        </div>

        {/* Create New Section */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-800">Start a New Project</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => createProject(template.id, template.id === 'python' ? 'python' : 'typescript')}
                disabled={creating !== null}
                className="relative group p-6 bg-white border border-royal-200 rounded-2xl hover:border-primary-400 hover:shadow-lg transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${template.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center mb-4 shadow-lg`}>
                  {creating === template.id ? (
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  ) : (
                    <template.icon className="w-6 h-6 text-white" />
                  )}
                </div>
                <h3 className="text-base font-semibold text-slate-800 mb-1">{template.name}</h3>
                <p className="text-sm text-slate-500">{template.description}</p>
                <ArrowRight className="absolute bottom-6 right-6 w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
              </button>
            ))}
          </div>
        </section>

        {/* Recent Projects */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-slate-800">Recent Projects</h2>
            {projects.length > 0 && (
              <span className="text-sm text-slate-500">{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="bg-white border border-royal-200 rounded-2xl p-16 text-center">
              <div className="w-20 h-20 bg-royal-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Folder className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">No projects yet</h3>
              <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                Create your first project and start building with AI
              </p>
              <button
                onClick={() => createProject('html', 'typescript')}
                disabled={creating !== null}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all disabled:opacity-50"
              >
                {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                Create Project
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/vibe/${project.id}`}
                  className="group bg-white border border-royal-200 rounded-2xl p-5 hover:border-primary-400 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-11 h-11 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-xl flex items-center justify-center">
                      <Code2 className="w-5 h-5 text-violet-500" />
                    </div>
                    <span className="text-xs px-2.5 py-1 bg-royal-100 rounded-lg text-slate-500 font-medium">
                      {project.language}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-1 group-hover:text-primary-600 transition-colors">
                    {project.name}
                  </h3>
                  {project.description && (
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{project.description}</p>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(project.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
