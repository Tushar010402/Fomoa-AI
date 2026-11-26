'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import {
  Presentation,
  Download,
  Loader2,
  Sparkles,
  Layout,
  Palette,
  FileSliders,
  Eye,
  RefreshCw,
  CheckCircle2,
  ChevronDown,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  BarChart3,
  PieChart,
  TrendingUp,
  Table2,
  Quote,
  GitCompare,
  Clock,
  ListOrdered,
  Target,
  Laptop,
  Heart,
  TrendingUp as Finance,
  GraduationCap,
  Megaphone,
  Home,
  Scale,
  Factory,
  Users,
  DollarSign,
  Mail,
  Workflow,
  Grid3X3,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import PPTChat from './PPTChat'

interface PPTGeneratorProps {
  className?: string
  isExpanded?: boolean
  onToggleExpand?: () => void
}

type StyleType = 'professional' | 'creative' | 'minimal' | '3d-modern' | 'interactive'
type SectorType = 'general' | 'tech' | 'healthcare' | 'finance' | 'education' | 'marketing' | 'real-estate' | 'legal' | 'manufacturing'
type AudienceType = 'general' | 'executives' | 'technical' | 'investors' | 'sales'
type PurposeType = 'general' | 'pitch' | 'report' | 'training' | 'proposal' | 'overview'

// Audience configurations
const AUDIENCES: { id: AudienceType; name: string; icon: React.ReactNode; description: string; promptHint: string }[] = [
  { id: 'general', name: 'General', icon: <Users className="w-4 h-4" />, description: 'Mixed audience', promptHint: 'Keep language accessible, avoid jargon' },
  { id: 'executives', name: 'Executives', icon: <Target className="w-4 h-4" />, description: 'C-suite, board', promptHint: 'Focus on ROI, strategic impact, high-level metrics' },
  { id: 'technical', name: 'Technical', icon: <Laptop className="w-4 h-4" />, description: 'Engineers, developers', promptHint: 'Include technical details, architecture, implementation' },
  { id: 'investors', name: 'Investors', icon: <Finance className="w-4 h-4" />, description: 'VCs, angels', promptHint: 'Emphasize growth metrics, market opportunity, traction' },
  { id: 'sales', name: 'Sales/Marketing', icon: <Megaphone className="w-4 h-4" />, description: 'Sales teams', promptHint: 'Focus on benefits, competitive advantages, use cases' },
]

// Purpose configurations
const PURPOSES: { id: PurposeType; name: string; icon: React.ReactNode; description: string }[] = [
  { id: 'general', name: 'General', icon: <Layout className="w-4 h-4" />, description: 'Any purpose' },
  { id: 'pitch', name: 'Pitch Deck', icon: <Target className="w-4 h-4" />, description: 'Startup/product pitch' },
  { id: 'report', name: 'Report', icon: <BarChart3 className="w-4 h-4" />, description: 'Status or quarterly' },
  { id: 'training', name: 'Training', icon: <GraduationCap className="w-4 h-4" />, description: 'Educational content' },
  { id: 'proposal', name: 'Proposal', icon: <DollarSign className="w-4 h-4" />, description: 'Business proposal' },
  { id: 'overview', name: 'Overview', icon: <Workflow className="w-4 h-4" />, description: 'Company intro' },
]

// Sector configurations
const SECTORS: { id: SectorType; name: string; icon: React.ReactNode; description: string }[] = [
  { id: 'general', name: 'General', icon: <Layout className="w-4 h-4" />, description: 'Any topic' },
  { id: 'tech', name: 'Technology', icon: <Laptop className="w-4 h-4" />, description: 'Tech & IT' },
  { id: 'healthcare', name: 'Healthcare', icon: <Heart className="w-4 h-4" />, description: 'Medical & Health' },
  { id: 'finance', name: 'Finance', icon: <Finance className="w-4 h-4" />, description: 'Business & Finance' },
  { id: 'education', name: 'Education', icon: <GraduationCap className="w-4 h-4" />, description: 'Learning & Training' },
  { id: 'marketing', name: 'Marketing', icon: <Megaphone className="w-4 h-4" />, description: 'Campaigns & Branding' },
  { id: 'real-estate', name: 'Real Estate', icon: <Home className="w-4 h-4" />, description: 'Property & Housing' },
  { id: 'legal', name: 'Legal', icon: <Scale className="w-4 h-4" />, description: 'Law & Compliance' },
  { id: 'manufacturing', name: 'Manufacturing', icon: <Factory className="w-4 h-4" />, description: 'Production & Operations' },
]

// Extended slide types for all layouts
interface SlidePreview {
  layout: string
  title: string
  subtitle?: string
  bullets?: string[]
  leftColumn?: string[]
  rightColumn?: string[]
  items?: string[]
  events?: Array<{ year: string; text: string }>
  stats?: Array<{ value: string; label: string }>
  quote?: string
  author?: string
  left?: { heading: string; points: string[] }
  right?: { heading: string; points: string[] }
  data?: Array<{ label: string; value: number }>
  headers?: string[]
  rows?: string[][]
  caption?: string
  // New layout fields
  steps?: Array<{ title: string; description: string }>
  strengths?: string[]
  weaknesses?: string[]
  opportunities?: string[]
  threats?: string[]
  members?: Array<{ name: string; role: string; bio?: string }>
  plans?: Array<{ name: string; price: string; features: string[]; highlighted?: boolean }>
  email?: string
  phone?: string
  website?: string
  address?: string
  kpis?: Array<{ label: string; value: string; change?: string; positive?: boolean }>
  stages?: Array<{ name: string; value: string }>
  imageCaption?: string
}

interface PresentationPreview {
  title: string
  style?: string
  slides: SlidePreview[]
}

// Style configurations with matching colors from ppt-generator.ts
const STYLES: { id: StyleType; name: string; description: string; icon: React.ReactNode; gradient: string; bgGradient: string; accent: string }[] = [
  { id: 'professional', name: 'Professional', description: 'Clean, corporate design', icon: <Layout className="w-4 h-4" />, gradient: 'from-blue-500 to-indigo-600', bgGradient: 'from-slate-900 to-slate-800', accent: 'cyan-400' },
  { id: 'creative', name: 'Creative', description: 'Bold colors and layouts', icon: <Palette className="w-4 h-4" />, gradient: 'from-pink-500 to-purple-600', bgGradient: 'from-indigo-950 to-purple-900', accent: 'amber-400' },
  { id: 'minimal', name: 'Minimal', description: 'Simple and elegant', icon: <FileSliders className="w-4 h-4" />, gradient: 'from-gray-600 to-zinc-700', bgGradient: 'from-white to-gray-100', accent: 'cyan-500' },
  { id: '3d-modern', name: '3D Modern', description: 'Depth and dimension', icon: <Sparkles className="w-4 h-4" />, gradient: 'from-cyan-500 to-teal-600', bgGradient: 'from-teal-950 to-teal-800', accent: 'cyan-300' },
  { id: 'interactive', name: 'Interactive', description: 'Animated elements', icon: <RefreshCw className="w-4 h-4" />, gradient: 'from-green-500 to-emerald-600', bgGradient: 'from-green-950 to-emerald-900', accent: 'yellow-400' },
]

// Get layout icon
function getLayoutIcon(layout: string) {
  switch (layout) {
    case 'title': return <Target className="w-4 h-4" />
    case 'agenda': return <ListOrdered className="w-4 h-4" />
    case 'content': return <Layout className="w-4 h-4" />
    case 'two-column': return <GitCompare className="w-4 h-4" />
    case 'stats': return <BarChart3 className="w-4 h-4" />
    case 'quote': return <Quote className="w-4 h-4" />
    case 'comparison': return <GitCompare className="w-4 h-4" />
    case 'timeline': return <Clock className="w-4 h-4" />
    case 'conclusion': return <CheckCircle2 className="w-4 h-4" />
    case 'chart-bar': return <BarChart3 className="w-4 h-4" />
    case 'chart-pie': return <PieChart className="w-4 h-4" />
    case 'chart-line': return <TrendingUp className="w-4 h-4" />
    case 'table': return <Table2 className="w-4 h-4" />
    case 'process': return <Workflow className="w-4 h-4" />
    case 'swot': return <Grid3X3 className="w-4 h-4" />
    case 'team': return <Users className="w-4 h-4" />
    case 'pricing': return <DollarSign className="w-4 h-4" />
    case 'contact': return <Mail className="w-4 h-4" />
    case 'kpi-dashboard': return <BarChart3 className="w-4 h-4" />
    case 'funnel': return <TrendingUp className="w-4 h-4" />
    case 'image-left': return <Layout className="w-4 h-4" />
    case 'image-right': return <Layout className="w-4 h-4" />
    default: return <Layout className="w-4 h-4" />
  }
}

// Mini slide preview component
function SlideCard({ slide, index, isActive, onClick, style }: {
  slide: SlidePreview
  index: number
  isActive: boolean
  onClick: () => void
  style: StyleType
}) {
  const styleConfig = STYLES.find(s => s.id === style)

  const getLayoutLabel = () => {
    const labels: Record<string, string> = {
      'title': 'Title',
      'agenda': 'Agenda',
      'content': 'Content',
      'two-column': '2-Column',
      'stats': 'Stats',
      'quote': 'Quote',
      'comparison': 'Compare',
      'timeline': 'Timeline',
      'conclusion': 'Summary',
      'chart-bar': 'Bar Chart',
      'chart-pie': 'Pie Chart',
      'chart-line': 'Line Chart',
      'table': 'Table',
      'image': 'Image',
      'process': 'Process',
      'swot': 'SWOT',
      'team': 'Team',
      'pricing': 'Pricing',
      'contact': 'Contact',
      'kpi-dashboard': 'KPIs',
      'funnel': 'Funnel',
      'image-left': 'Image Left',
      'image-right': 'Image Right',
    }
    return labels[slide.layout] || slide.layout
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full p-3 rounded-xl text-left transition-all duration-300',
        'border hover:shadow-lg',
        isActive
          ? 'bg-primary-500/20 border-primary-500/50 shadow-lg shadow-primary-500/10'
          : 'bg-royal-100/50 border-royal-200 hover:border-white/20 hover:bg-royal-100'
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className={cn('text-white/70', isActive && 'text-primary-400')}>
          {getLayoutIcon(slide.layout)}
        </span>
        <span className="text-xs font-medium text-slate-500">Slide {index + 1}</span>
        <span className={cn(
          'ml-auto text-[10px] px-2 py-0.5 rounded-full font-medium',
          isActive ? 'bg-primary-500/30 text-primary-300' : 'bg-royal-100 text-slate-400'
        )}>
          {getLayoutLabel()}
        </span>
      </div>
      <h4 className="text-sm font-semibold text-white truncate">{slide.title}</h4>
    </button>
  )
}

// Full slide preview component with all layout types
function SlidePreviewFull({ slide, style }: { slide: SlidePreview; style: StyleType }) {
  const styleConfig = STYLES.find(s => s.id === style)
  const isMinimal = style === 'minimal'

  return (
    <div className={cn(
      'aspect-video rounded-2xl overflow-hidden relative',
      isMinimal ? 'bg-gradient-to-br from-white to-gray-100' : `bg-gradient-to-br ${styleConfig?.bgGradient || 'from-slate-900 to-slate-800'}`,
      'border border-royal-200 shadow-2xl'
    )}>
      {/* Decorative accents */}
      <div className={cn(
        'absolute top-0 right-0 w-24 h-1 bg-gradient-to-r',
        styleConfig?.gradient || 'from-cyan-500 to-blue-600'
      )} />
      <div className={cn(
        'absolute top-0 left-0 w-1 h-12 bg-gradient-to-b',
        styleConfig?.gradient || 'from-blue-500 to-indigo-600'
      )} />

      <div className="absolute inset-0 p-4 md:p-6 flex flex-col">
        {/* Render based on layout type */}
        {slide.layout === 'title' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <h2 className={cn(
              'text-xl md:text-3xl font-bold mb-3 leading-tight',
              isMinimal ? 'text-gray-900' : 'text-white'
            )}>
              {slide.title}
            </h2>
            <div className={cn('w-20 h-1 rounded-full bg-gradient-to-r', styleConfig?.gradient)} />
            {slide.subtitle && (
              <p className={cn('text-sm md:text-lg mt-4', isMinimal ? 'text-gray-600' : 'text-gray-400')}>
                {slide.subtitle}
              </p>
            )}
          </div>
        )}

        {slide.layout === 'agenda' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg md:text-xl font-bold mb-4', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="space-y-2">
              {slide.items?.slice(0, 5).map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                    `bg-${styleConfig?.accent || 'cyan-400'}`,
                    isMinimal ? 'bg-cyan-500 text-white' : 'text-slate-900'
                  )}>
                    {i + 1}
                  </span>
                  <span className={cn('text-sm', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'content' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg md:text-xl font-bold mb-1', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className={cn('w-12 h-1 rounded-full mb-3 bg-gradient-to-r', styleConfig?.gradient)} />
            <div className="space-y-2">
              {slide.bullets?.slice(0, 4).map((bullet, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className={cn('w-2 h-2 mt-1.5 rounded-full flex-shrink-0', isMinimal ? 'bg-cyan-500' : 'bg-cyan-400')} />
                  <span className={cn('text-sm', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{bullet}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'stats' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg md:text-xl font-bold mb-4', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-3 gap-2">
              {slide.stats?.slice(0, 3).map((stat, i) => (
                <div key={i} className="text-center">
                  <div className={cn('text-2xl md:text-3xl font-bold', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>
                    {stat.value}
                  </div>
                  <div className={cn('text-xs mt-1', isMinimal ? 'text-gray-600' : 'text-gray-400')}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide.layout === 'quote' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex flex-col justify-center">
              <span className={cn('text-4xl mb-2', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>"</span>
              <p className={cn('text-sm md:text-base italic', isMinimal ? 'text-gray-700' : 'text-gray-200')}>
                {slide.quote}
              </p>
              <p className={cn('text-xs mt-3', isMinimal ? 'text-gray-500' : 'text-gray-400')}>
                — {slide.author}
              </p>
            </div>
          </div>
        )}

        {slide.layout === 'comparison' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div>
                <div className={cn('text-xs font-bold px-2 py-1 rounded mb-2', isMinimal ? 'bg-blue-100 text-blue-800' : 'bg-blue-600 text-white')}>
                  {slide.left?.heading || 'Option A'}
                </div>
                {slide.left?.points?.slice(0, 3).map((p, i) => (
                  <div key={i} className="flex items-start gap-1 mb-1">
                    <span className="w-1.5 h-1.5 mt-1 rounded-full bg-blue-400 flex-shrink-0" />
                    <span className={cn('text-xs', isMinimal ? 'text-gray-700' : 'text-gray-300')}>{p}</span>
                  </div>
                ))}
              </div>
              <div>
                <div className={cn('text-xs font-bold px-2 py-1 rounded mb-2', isMinimal ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-600 text-white')}>
                  {slide.right?.heading || 'Option B'}
                </div>
                {slide.right?.points?.slice(0, 3).map((p, i) => (
                  <div key={i} className="flex items-start gap-1 mb-1">
                    <span className="w-1.5 h-1.5 mt-1 rounded-full bg-cyan-400 flex-shrink-0" />
                    <span className={cn('text-xs', isMinimal ? 'text-gray-700' : 'text-gray-300')}>{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {slide.layout === 'timeline' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-4', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex items-center">
              <div className="relative w-full">
                <div className={cn('absolute top-3 left-0 right-0 h-0.5', isMinimal ? 'bg-gray-300' : 'bg-gray-600')} />
                <div className="flex justify-between">
                  {slide.events?.slice(0, 4).map((event, i) => (
                    <div key={i} className="text-center relative">
                      <div className={cn('w-6 h-6 rounded-full mx-auto mb-1', isMinimal ? 'bg-cyan-500' : 'bg-cyan-400')} />
                      <div className={cn('text-xs font-bold', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>{event.year}</div>
                      <div className={cn('text-[10px] mt-1 max-w-[60px]', isMinimal ? 'text-gray-600' : 'text-gray-400')}>{event.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {slide.layout === 'two-column' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div className="space-y-1">
                {slide.leftColumn?.slice(0, 4).map((item, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                    <span className={cn('text-xs', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{item}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                {slide.rightColumn?.slice(0, 4).map((item, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                    <span className={cn('text-xs', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {slide.layout === 'conclusion' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="space-y-2">
              {slide.bullets?.slice(0, 4).map((bullet, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className={cn('w-4 h-4 mt-0.5 flex-shrink-0', isMinimal ? 'text-cyan-600' : 'text-cyan-400')} />
                  <span className={cn('text-sm', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{bullet}</span>
                </div>
              ))}
            </div>
            <div className={cn('text-center mt-auto pt-4 text-lg font-bold', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>
              Thank you!
            </div>
          </div>
        )}

        {/* Bar Chart with SVG */}
        {slide.layout === 'chart-bar' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex flex-col">
              <svg viewBox="0 0 280 120" className="flex-1 w-full">
                {(() => {
                  const data = slide.data?.slice(0, 6) || []
                  const maxVal = Math.max(...data.map(d => d.value), 1)
                  const barWidth = 280 / (data.length * 2 || 1)
                  const chartHeight = 85
                  const colors = isMinimal
                    ? ['#06b6d4', '#0891b2', '#0e7490', '#155e75', '#164e63', '#083344']
                    : ['#22d3ee', '#06b6d4', '#0891b2', '#0e7490', '#155e75', '#164e63']

                  return data.map((item, i) => {
                    const barHeight = (item.value / maxVal) * chartHeight
                    const x = i * barWidth * 2 + barWidth / 2
                    const y = chartHeight - barHeight + 5
                    return (
                      <g key={i}>
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          fill={colors[i % colors.length]}
                          rx="2"
                        />
                        <text
                          x={x + barWidth / 2}
                          y={y - 3}
                          textAnchor="middle"
                          fontSize="8"
                          fill={isMinimal ? '#374151' : '#d1d5db'}
                          fontWeight="bold"
                        >
                          {item.value}
                        </text>
                        <text
                          x={x + barWidth / 2}
                          y="105"
                          textAnchor="middle"
                          fontSize="7"
                          fill={isMinimal ? '#6b7280' : '#9ca3af'}
                        >
                          {item.label.length > 8 ? item.label.slice(0, 8) + '..' : item.label}
                        </text>
                      </g>
                    )
                  })
                })()}
              </svg>
            </div>
          </div>
        )}

        {/* Pie Chart with SVG */}
        {slide.layout === 'chart-pie' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex items-center justify-center gap-3">
              <svg viewBox="0 0 100 100" className="w-24 h-24">
                {(() => {
                  const data = slide.data?.slice(0, 5) || []
                  const total = data.reduce((sum, d) => sum + d.value, 0) || 1
                  const colors = isMinimal
                    ? ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316']
                    : ['#22d3ee', '#60a5fa', '#a78bfa', '#f472b6', '#fb923c']
                  let cumulativeAngle = 0

                  return data.map((item, i) => {
                    const percentage = item.value / total
                    const startAngle = cumulativeAngle
                    const endAngle = cumulativeAngle + percentage * 360
                    cumulativeAngle = endAngle

                    const startRad = (startAngle - 90) * Math.PI / 180
                    const endRad = (endAngle - 90) * Math.PI / 180
                    const largeArc = percentage > 0.5 ? 1 : 0

                    const x1 = 50 + 40 * Math.cos(startRad)
                    const y1 = 50 + 40 * Math.sin(startRad)
                    const x2 = 50 + 40 * Math.cos(endRad)
                    const y2 = 50 + 40 * Math.sin(endRad)

                    const d = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`

                    // Calculate label position
                    const midAngle = (startAngle + endAngle) / 2
                    const midRad = (midAngle - 90) * Math.PI / 180
                    const labelX = 50 + 25 * Math.cos(midRad)
                    const labelY = 50 + 25 * Math.sin(midRad)

                    return (
                      <g key={i}>
                        <path d={d} fill={colors[i % colors.length]} />
                        {percentage > 0.08 && (
                          <text
                            x={labelX}
                            y={labelY}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize="7"
                            fill="white"
                            fontWeight="bold"
                          >
                            {Math.round(percentage * 100)}%
                          </text>
                        )}
                      </g>
                    )
                  })
                })()}
              </svg>
              <div className="space-y-1">
                {slide.data?.slice(0, 5).map((item, i) => {
                  const colors = isMinimal
                    ? ['bg-cyan-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500']
                    : ['bg-cyan-400', 'bg-blue-400', 'bg-purple-400', 'bg-pink-400', 'bg-orange-400']
                  const total = slide.data?.reduce((sum, d) => sum + d.value, 0) || 1
                  const pct = Math.round((item.value / total) * 100)
                  return (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className={cn('w-2 h-2 rounded-full', colors[i % colors.length])} />
                      <span className={cn('text-[9px]', isMinimal ? 'text-gray-700' : 'text-gray-300')}>
                        {item.label} ({pct}%)
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Line Chart with SVG */}
        {slide.layout === 'chart-line' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex flex-col">
              <svg viewBox="0 0 280 120" className="flex-1 w-full">
                {(() => {
                  const data = slide.data?.slice(0, 8) || []
                  if (data.length === 0) return null

                  const maxVal = Math.max(...data.map(d => d.value), 1)
                  const minVal = Math.min(...data.map(d => d.value), 0)
                  const range = maxVal - minVal || 1
                  const chartHeight = 80
                  const chartWidth = 250
                  const padding = 15

                  const points = data.map((item, i) => {
                    const x = padding + (i / (data.length - 1 || 1)) * chartWidth
                    const y = 5 + chartHeight - ((item.value - minVal) / range) * chartHeight
                    return { x, y, value: item.value, label: item.label }
                  })

                  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
                  const lineColor = isMinimal ? '#06b6d4' : '#22d3ee'

                  return (
                    <>
                      {/* Grid lines */}
                      {[0, 1, 2, 3].map(i => (
                        <line
                          key={i}
                          x1={padding}
                          y1={5 + (i * chartHeight / 3)}
                          x2={padding + chartWidth}
                          y2={5 + (i * chartHeight / 3)}
                          stroke={isMinimal ? '#e5e7eb' : '#374151'}
                          strokeWidth="0.5"
                        />
                      ))}
                      {/* Line path */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={lineColor}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Data points and labels */}
                      {points.map((p, i) => (
                        <g key={i}>
                          <circle cx={p.x} cy={p.y} r="3" fill={lineColor} />
                          <text
                            x={p.x}
                            y={p.y - 6}
                            textAnchor="middle"
                            fontSize="7"
                            fill={isMinimal ? '#374151' : '#d1d5db'}
                            fontWeight="bold"
                          >
                            {p.value}
                          </text>
                          <text
                            x={p.x}
                            y="108"
                            textAnchor="middle"
                            fontSize="6"
                            fill={isMinimal ? '#6b7280' : '#9ca3af'}
                          >
                            {p.label.length > 6 ? p.label.slice(0, 6) : p.label}
                          </text>
                        </g>
                      ))}
                    </>
                  )
                })()}
              </svg>
            </div>
          </div>
        )}

        {slide.layout === 'table' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    {slide.headers?.map((h, i) => (
                      <th key={i} className={cn('px-2 py-1 text-left font-bold', isMinimal ? 'bg-blue-100 text-blue-800' : 'bg-blue-600 text-white')}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {slide.rows?.slice(0, 3).map((row, i) => (
                    <tr key={i} className={isMinimal ? (i % 2 === 0 ? 'bg-gray-100' : 'bg-white') : (i % 2 === 0 ? 'bg-slate-700' : 'bg-slate-800')}>
                      {row.map((cell, j) => (
                        <td key={j} className={cn('px-2 py-1', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Process Slide */}
        {slide.layout === 'process' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex items-center gap-1">
              {slide.steps?.slice(0, 5).map((step, i) => (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1',
                    isMinimal ? 'bg-cyan-500 text-white' : 'bg-cyan-400 text-slate-900'
                  )}>
                    {i + 1}
                  </div>
                  <div className={cn('text-[10px] font-semibold text-center', isMinimal ? 'text-gray-800' : 'text-white')}>
                    {step.title}
                  </div>
                  <div className={cn('text-[8px] text-center mt-0.5 line-clamp-2', isMinimal ? 'text-gray-600' : 'text-gray-400')}>
                    {step.description}
                  </div>
                  {i < (slide.steps?.length || 0) - 1 && (
                    <div className={cn('absolute w-4 h-0.5 top-4 -right-2', isMinimal ? 'bg-gray-300' : 'bg-gray-600')} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SWOT Slide */}
        {slide.layout === 'swot' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-2 gap-1">
              {[
                { label: 'Strengths', items: slide.strengths, color: isMinimal ? 'bg-green-100 text-green-800' : 'bg-green-600 text-white', borderColor: 'border-green-500' },
                { label: 'Weaknesses', items: slide.weaknesses, color: isMinimal ? 'bg-red-100 text-red-800' : 'bg-red-600 text-white', borderColor: 'border-red-500' },
                { label: 'Opportunities', items: slide.opportunities, color: isMinimal ? 'bg-blue-100 text-blue-800' : 'bg-blue-600 text-white', borderColor: 'border-blue-500' },
                { label: 'Threats', items: slide.threats, color: isMinimal ? 'bg-orange-100 text-orange-800' : 'bg-orange-600 text-white', borderColor: 'border-orange-500' },
              ].map((quad, i) => (
                <div key={i} className={cn('rounded-lg p-1.5 border', quad.borderColor, isMinimal ? 'bg-white' : 'bg-royal-100/50')}>
                  <div className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded mb-1 inline-block', quad.color)}>
                    {quad.label}
                  </div>
                  <div className="space-y-0.5">
                    {quad.items?.slice(0, 2).map((item, j) => (
                      <div key={j} className={cn('text-[8px] flex items-start gap-1', isMinimal ? 'text-gray-700' : 'text-gray-300')}>
                        <span className="mt-0.5">•</span>
                        <span className="line-clamp-1">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Team Slide */}
        {slide.layout === 'team' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex items-center justify-center gap-3">
              {slide.members?.slice(0, 4).map((member, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2',
                    isMinimal ? 'bg-gray-100 border-cyan-500 text-cyan-600' : 'bg-dark-700 border-cyan-400 text-cyan-400'
                  )}>
                    {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className={cn('text-[10px] font-semibold mt-1 text-center', isMinimal ? 'text-gray-800' : 'text-white')}>
                    {member.name}
                  </div>
                  <div className={cn('text-[8px] text-center', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>
                    {member.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pricing Slide */}
        {slide.layout === 'pricing' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex items-stretch gap-2">
              {slide.plans?.slice(0, 3).map((plan, i) => (
                <div key={i} className={cn(
                  'flex-1 rounded-lg p-2 flex flex-col border',
                  plan.highlighted
                    ? (isMinimal ? 'bg-cyan-50 border-cyan-500' : 'bg-cyan-900/30 border-cyan-400')
                    : (isMinimal ? 'bg-gray-50 border-gray-200' : 'bg-royal-100/50 border-gray-700')
                )}>
                  <div className={cn('text-[10px] font-bold text-center', isMinimal ? 'text-gray-800' : 'text-white')}>
                    {plan.name}
                  </div>
                  <div className={cn('text-base font-bold text-center my-1', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>
                    {plan.price}
                  </div>
                  <div className="space-y-0.5 flex-1">
                    {plan.features?.slice(0, 3).map((feat, j) => (
                      <div key={j} className={cn('text-[7px] flex items-center gap-0.5', isMinimal ? 'text-gray-600' : 'text-gray-400')}>
                        <span className={isMinimal ? 'text-green-500' : 'text-green-400'}>✓</span>
                        <span className="line-clamp-1">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Slide */}
        {slide.layout === 'contact' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex flex-col justify-center space-y-2">
              {slide.email && (
                <div className={cn('text-sm flex items-center gap-2', isMinimal ? 'text-gray-700' : 'text-gray-200')}>
                  <Mail className="w-4 h-4 text-cyan-500" />
                  {slide.email}
                </div>
              )}
              {slide.phone && (
                <div className={cn('text-sm flex items-center gap-2', isMinimal ? 'text-gray-700' : 'text-gray-200')}>
                  <span className="w-4 h-4 text-cyan-500">📞</span>
                  {slide.phone}
                </div>
              )}
              {slide.website && (
                <div className={cn('text-sm flex items-center gap-2', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>
                  <span className="w-4 h-4">🌐</span>
                  {slide.website}
                </div>
              )}
              {slide.address && (
                <div className={cn('text-xs flex items-center gap-2', isMinimal ? 'text-gray-600' : 'text-gray-400')}>
                  <span className="w-4 h-4">📍</span>
                  {slide.address}
                </div>
              )}
            </div>
          </div>
        )}

        {/* KPI Dashboard Slide */}
        {slide.layout === 'kpi-dashboard' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-2 gap-2">
              {slide.kpis?.slice(0, 4).map((kpi, i) => (
                <div key={i} className={cn(
                  'rounded-lg p-2 border flex flex-col items-center justify-center',
                  isMinimal ? 'bg-gray-50 border-gray-200' : 'bg-royal-100/50 border-gray-700'
                )}>
                  <div className={cn('text-xl font-bold', isMinimal ? 'text-cyan-600' : 'text-cyan-400')}>
                    {kpi.value}
                  </div>
                  <div className={cn('text-[9px] text-center', isMinimal ? 'text-gray-600' : 'text-gray-400')}>
                    {kpi.label}
                  </div>
                  {kpi.change && (
                    <div className={cn(
                      'text-[9px] font-semibold mt-0.5',
                      kpi.positive ? 'text-green-500' : 'text-red-500'
                    )}>
                      {kpi.positive ? '↑' : '↓'} {kpi.change}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Funnel Slide */}
        {slide.layout === 'funnel' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex flex-col justify-center space-y-1">
              {slide.stages?.slice(0, 5).map((stage, i) => {
                const width = 100 - (i * 15)
                return (
                  <div
                    key={i}
                    className={cn('mx-auto rounded py-1.5 text-center transition-all')}
                    style={{
                      width: `${width}%`,
                      backgroundColor: isMinimal
                        ? `hsl(${180 + i * 30}, 70%, 85%)`
                        : `hsl(${180 + i * 30}, 70%, 45%)`
                    }}
                  >
                    <div className={cn('text-[9px] font-semibold', isMinimal ? 'text-gray-800' : 'text-white')}>
                      {stage.name}: {stage.value}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Image Left Slide */}
        {slide.layout === 'image-left' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div className={cn(
                'rounded-lg flex items-center justify-center border-2 border-dashed',
                isMinimal ? 'bg-gray-100 border-gray-300' : 'bg-royal-100 border-gray-600'
              )}>
                <span className={cn('text-xs', isMinimal ? 'text-gray-500' : 'text-gray-500')}>
                  {slide.imageCaption || 'Image'}
                </span>
              </div>
              <div className="space-y-1">
                {slide.bullets?.slice(0, 4).map((bullet, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className={cn('w-1.5 h-1.5 mt-1 rounded-full flex-shrink-0', isMinimal ? 'bg-cyan-500' : 'bg-cyan-400')} />
                    <span className={cn('text-[10px]', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{bullet}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Image Right Slide */}
        {slide.layout === 'image-right' && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-2', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div className="space-y-1">
                {slide.bullets?.slice(0, 4).map((bullet, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className={cn('w-1.5 h-1.5 mt-1 rounded-full flex-shrink-0', isMinimal ? 'bg-cyan-500' : 'bg-cyan-400')} />
                    <span className={cn('text-[10px]', isMinimal ? 'text-gray-700' : 'text-gray-200')}>{bullet}</span>
                  </div>
                ))}
              </div>
              <div className={cn(
                'rounded-lg flex items-center justify-center border-2 border-dashed',
                isMinimal ? 'bg-gray-100 border-gray-300' : 'bg-royal-100 border-gray-600'
              )}>
                <span className={cn('text-xs', isMinimal ? 'text-gray-500' : 'text-gray-500')}>
                  {slide.imageCaption || 'Image'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Fallback for unknown layouts */}
        {!['title', 'agenda', 'content', 'stats', 'quote', 'comparison', 'timeline', 'two-column', 'conclusion', 'chart-bar', 'chart-pie', 'chart-line', 'table', 'process', 'swot', 'team', 'pricing', 'contact', 'kpi-dashboard', 'funnel', 'image-left', 'image-right'].includes(slide.layout) && (
          <div className="flex-1 flex flex-col">
            <h3 className={cn('text-lg font-bold mb-3', isMinimal ? 'text-gray-900' : 'text-white')}>{slide.title}</h3>
            <div className="flex-1 flex items-center justify-center">
              <span className={cn('text-sm', isMinimal ? 'text-gray-500' : 'text-gray-400')}>
                {slide.layout} slide
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className={cn('flex items-center justify-between pt-2 border-t', isMinimal ? 'border-gray-200' : 'border-royal-200')}>
          <span className={cn('text-[10px]', isMinimal ? 'text-gray-400' : 'text-gray-500')}>Fomoa AI</span>
          <span className={cn('text-[10px] capitalize', isMinimal ? 'text-gray-400' : 'text-gray-500')}>{slide.layout}</span>
        </div>
      </div>
    </div>
  )
}

export default function PPTGenerator({ className, isExpanded = false, onToggleExpand }: PPTGeneratorProps) {
  const [topic, setTopic] = useState('')
  const [slideCount, setSlideCount] = useState(6)
  const [style, setStyle] = useState<StyleType>('professional')
  const [sector, setSector] = useState<SectorType>('general')
  const [audience, setAudience] = useState<AudienceType>('general')
  const [purpose, setPurpose] = useState<PurposeType>('general')
  const [isGenerating, setIsGenerating] = useState(false)
  const [preview, setPreview] = useState<PresentationPreview | null>(null)
  const [activeSlideIndex, setActiveSlideIndex] = useState(0)
  const [error, setError] = useState('')
  const [showStyleDropdown, setShowStyleDropdown] = useState(false)
  const [showSectorDropdown, setShowSectorDropdown] = useState(false)
  const [showAudienceDropdown, setShowAudienceDropdown] = useState(false)
  const [showPurposeDropdown, setShowPurposeDropdown] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Touch handling for swipe gestures
  const touchStartX = useRef<number>(0)
  const touchEndX = useRef<number>(0)

  const selectedSector = SECTORS.find(s => s.id === sector)
  const selectedAudience = AUDIENCES.find(a => a.id === audience)
  const selectedPurpose = PURPOSES.find(p => p.id === purpose)

  // Swipe gesture handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (!preview) return
    const swipeDistance = touchStartX.current - touchEndX.current
    const minSwipeDistance = 50

    if (Math.abs(swipeDistance) > minSwipeDistance) {
      if (swipeDistance > 0 && activeSlideIndex < preview.slides.length - 1) {
        // Swipe left - next slide
        setActiveSlideIndex(prev => prev + 1)
      } else if (swipeDistance < 0 && activeSlideIndex > 0) {
        // Swipe right - previous slide
        setActiveSlideIndex(prev => prev - 1)
      }
    }
    touchStartX.current = 0
    touchEndX.current = 0
  }, [preview, activeSlideIndex])

  // Close fullscreen on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isFullscreen])

  const generatePPT = async (downloadOnly = false) => {
    if (!topic.trim()) {
      setError('Please enter a topic')
      return
    }

    if (downloadOnly) {
      setIsDownloading(true)
    } else {
      setIsGenerating(true)
    }
    setError('')

    try {
      if (downloadOnly) {
        const response = await fetch('/api/generate/ppt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic,
            slideCount,
            style,
            sector: sector !== 'general' ? sector : undefined,
            audience: audience !== 'general' ? audience : undefined,
            purpose: purpose !== 'general' ? purpose : undefined,
          }),
        })

        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.error || 'Generation failed')
        }

        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${topic.replace(/[^a-z0-9]/gi, '_')}_presentation.pptx`
        a.click()
        URL.revokeObjectURL(url)
      } else {
        const response = await fetch('/api/generate/ppt', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic,
            slideCount,
            style,
            sector: sector !== 'general' ? sector : undefined,
            audience: audience !== 'general' ? audience : undefined,
            purpose: purpose !== 'general' ? purpose : undefined,
          }),
        })

        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.error || 'Preview failed')
        }

        const data = await response.json()
        setPreview(data.preview)
        setActiveSlideIndex(0)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate')
    } finally {
      setIsGenerating(false)
      setIsDownloading(false)
    }
  }

  const downloadFromPreview = async () => {
    await generatePPT(true)
  }

  const resetGenerator = () => {
    setPreview(null)
    setActiveSlideIndex(0)
    setError('')
  }

  const selectedStyle = STYLES.find(s => s.id === style)

  const goToPrevSlide = () => {
    if (preview && activeSlideIndex > 0) {
      setActiveSlideIndex(activeSlideIndex - 1)
    }
  }

  const goToNextSlide = () => {
    if (preview && activeSlideIndex < preview.slides.length - 1) {
      setActiveSlideIndex(activeSlideIndex + 1)
    }
  }

  // Handle content updates from chat editing
  const handleContentUpdate = useCallback((newContent: Record<string, unknown>, slideIndex?: number) => {
    setPreview(newContent as unknown as PresentationPreview)
    if (slideIndex !== undefined) {
      setActiveSlideIndex(slideIndex)
    }
  }, [])

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goToPrevSlide()
    if (e.key === 'ArrowRight') goToNextSlide()
  }

  return (
    <div className={cn('flex flex-col h-full bg-white', className)} onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Header - Hidden on mobile (parent ChatInterface has close header) */}
      <div className="hidden sm:block p-4 border-b border-royal-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Presentation className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-white">PPT Generator</h2>
              <p className="text-xs text-slate-500">22+ layouts • 8 sectors</p>
            </div>
          </div>
          {onToggleExpand && (
            <button
              onClick={onToggleExpand}
              className="p-2 text-slate-500 hover:text-white hover:bg-royal-100 rounded-lg transition-all hidden lg:flex"
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {!preview ? (
          <div className="p-4 space-y-4">
            {/* Topic Input */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Presentation Topic
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Introduction to Machine Learning, Q4 Sales Report, Climate Change Solutions..."
                rows={3}
                className="w-full px-4 py-3 bg-royal-100 border border-royal-200 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 resize-none transition-all"
              />
            </div>

            {/* Slide Count */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Number of Slides: <span className="text-primary-400 font-bold">{slideCount}</span>
              </label>
              <input
                type="range"
                min="3"
                max="15"
                value={slideCount}
                onChange={(e) => setSlideCount(parseInt(e.target.value))}
                className="w-full h-2 bg-royal-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>3</span>
                <span>15</span>
              </div>
            </div>

            {/* Style Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Design Style
              </label>
              <div className="relative">
                <button
                  onClick={() => setShowStyleDropdown(!showStyleDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-royal-100 border border-royal-200 rounded-xl text-slate-700 hover:bg-royal-200 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br',
                      selectedStyle?.gradient
                    )}>
                      {selectedStyle?.icon}
                    </div>
                    <div className="text-left">
                      <span className="font-medium">{selectedStyle?.name}</span>
                      <span className="text-xs text-slate-500 ml-2">{selectedStyle?.description}</span>
                    </div>
                  </div>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', showStyleDropdown && 'rotate-180')} />
                </button>

                {showStyleDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-royal-100 border border-royal-200 rounded-xl overflow-hidden z-20 shadow-2xl">
                    {STYLES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setStyle(s.id)
                          setShowStyleDropdown(false)
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3 hover:bg-royal-200 transition-all text-left',
                          style === s.id && 'bg-primary-500/10'
                        )}
                      >
                        <div className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br',
                          s.gradient
                        )}>
                          {s.icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-800">{s.name}</div>
                          <div className="text-xs text-slate-500">{s.description}</div>
                        </div>
                        {style === s.id && <CheckCircle2 className="w-5 h-5 text-primary-400" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sector Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Industry Sector
              </label>
              <div className="relative">
                <button
                  onClick={() => setShowSectorDropdown(!showSectorDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-royal-100 border border-royal-200 rounded-xl text-slate-700 hover:bg-royal-200 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                      {selectedSector?.icon}
                    </div>
                    <div className="text-left">
                      <span className="font-medium">{selectedSector?.name}</span>
                      <span className="text-xs text-slate-500 ml-2">{selectedSector?.description}</span>
                    </div>
                  </div>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', showSectorDropdown && 'rotate-180')} />
                </button>

                {showSectorDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-royal-100 border border-royal-200 rounded-xl overflow-hidden z-20 shadow-2xl max-h-[300px] overflow-y-auto">
                    {SECTORS.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setSector(s.id)
                          setShowSectorDropdown(false)
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3 hover:bg-royal-200 transition-all text-left',
                          sector === s.id && 'bg-primary-500/10'
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                          {s.icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-800">{s.name}</div>
                          <div className="text-xs text-slate-500">{s.description}</div>
                        </div>
                        {sector === s.id && <CheckCircle2 className="w-5 h-5 text-primary-400" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Target Audience Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Target Audience
              </label>
              <div className="relative">
                <button
                  onClick={() => setShowAudienceDropdown(!showAudienceDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-royal-100 border border-royal-200 rounded-xl text-slate-700 hover:bg-royal-200 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                      {selectedAudience?.icon}
                    </div>
                    <div className="text-left">
                      <span className="font-medium">{selectedAudience?.name}</span>
                      <span className="text-xs text-slate-500 ml-2">{selectedAudience?.description}</span>
                    </div>
                  </div>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', showAudienceDropdown && 'rotate-180')} />
                </button>

                {showAudienceDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-royal-100 border border-royal-200 rounded-xl overflow-hidden z-20 shadow-2xl max-h-[300px] overflow-y-auto">
                    {AUDIENCES.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => {
                          setAudience(a.id)
                          setShowAudienceDropdown(false)
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3 hover:bg-royal-200 transition-all text-left',
                          audience === a.id && 'bg-primary-500/10'
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                          {a.icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-white">{a.name}</div>
                          <div className="text-xs text-slate-500">{a.description}</div>
                        </div>
                        {audience === a.id && <CheckCircle2 className="w-5 h-5 text-primary-400" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Presentation Purpose Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Presentation Purpose
              </label>
              <div className="relative">
                <button
                  onClick={() => setShowPurposeDropdown(!showPurposeDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-royal-100 border border-royal-200 rounded-xl text-slate-700 hover:bg-royal-200 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                      {selectedPurpose?.icon}
                    </div>
                    <div className="text-left">
                      <span className="font-medium">{selectedPurpose?.name}</span>
                      <span className="text-xs text-slate-500 ml-2">{selectedPurpose?.description}</span>
                    </div>
                  </div>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', showPurposeDropdown && 'rotate-180')} />
                </button>

                {showPurposeDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-royal-100 border border-royal-200 rounded-xl overflow-hidden z-20 shadow-2xl max-h-[300px] overflow-y-auto">
                    {PURPOSES.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setPurpose(p.id)
                          setShowPurposeDropdown(false)
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3 hover:bg-royal-200 transition-all text-left',
                          purpose === p.id && 'bg-primary-500/10'
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                          {p.icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-white">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.description}</div>
                        </div>
                        {purpose === p.id && <CheckCircle2 className="w-5 h-5 text-primary-400" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-2">
                <X className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {/* Preview Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary-400" />
                  {preview.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {preview.slides.length} slides • {selectedStyle?.name}
                </p>
              </div>
              <button
                onClick={resetGenerator}
                className="p-2 text-slate-500 hover:text-white hover:bg-royal-100 rounded-lg transition-all"
                title="Create new presentation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Current Slide Preview */}
            <div
              className="relative"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <SlidePreviewFull
                slide={preview.slides[activeSlideIndex]}
                style={style}
              />

              {/* Fullscreen button */}
              <button
                onClick={() => setIsFullscreen(true)}
                className="absolute top-2 right-2 p-2 rounded-lg bg-white/80 backdrop-blur-sm border border-royal-200 hover:bg-royal-100 hover:border-white/20 transition-all sm:hidden"
                title="Fullscreen"
              >
                <Maximize2 className="w-4 h-4 text-white" />
              </button>

              {preview.slides.length > 1 && (
                <>
                  <button
                    onClick={goToPrevSlide}
                    disabled={activeSlideIndex === 0}
                    className={cn(
                      'absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 backdrop-blur-sm border border-royal-200 transition-all',
                      activeSlideIndex === 0
                        ? 'opacity-30 cursor-not-allowed'
                        : 'hover:bg-royal-100 hover:border-white/20'
                    )}
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>
                  <button
                    onClick={goToNextSlide}
                    disabled={activeSlideIndex === preview.slides.length - 1}
                    className={cn(
                      'absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 backdrop-blur-sm border border-royal-200 transition-all',
                      activeSlideIndex === preview.slides.length - 1
                        ? 'opacity-30 cursor-not-allowed'
                        : 'hover:bg-royal-100 hover:border-white/20'
                    )}
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-white/80 backdrop-blur-sm rounded-full border border-royal-200">
                <span className="text-xs text-white font-medium">
                  {activeSlideIndex + 1} / {preview.slides.length}
                </span>
                <span className="text-xs text-slate-500 ml-2 hidden sm:inline">Swipe to navigate</span>
              </div>
            </div>

            {/* Slide Thumbnails */}
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider sticky top-0 bg-white py-1">
                All Slides
              </p>
              {preview.slides.map((slide, i) => (
                <SlideCard
                  key={i}
                  slide={slide}
                  index={i}
                  isActive={i === activeSlideIndex}
                  onClick={() => setActiveSlideIndex(i)}
                  style={style}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chat-based Editing (only shown when preview is available) */}
      {preview && (
        <PPTChat
          content={preview as unknown as Record<string, unknown>}
          onContentUpdate={handleContentUpdate}
        />
      )}

      {/* Actions */}
      <div className="p-4 border-t border-royal-200 space-y-2 bg-white">
        {preview ? (
          <>
            <button
              onClick={downloadFromPreview}
              disabled={isDownloading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-green-500/20"
            >
              {isDownloading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {isDownloading ? 'Generating PPTX...' : 'Download PPTX'}
            </button>
            <button
              onClick={resetGenerator}
              className="w-full text-sm text-slate-500 hover:text-white py-2.5 rounded-xl hover:bg-royal-100 transition-all"
            >
              Create New Presentation
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => generatePPT(false)}
              disabled={isGenerating || !topic.trim()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-500 hover:to-primary-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-primary-500/20"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Eye className="w-5 h-5" />
                  Preview Slides
                </>
              )}
            </button>
            <button
              onClick={() => generatePPT(true)}
              disabled={isGenerating || isDownloading || !topic.trim()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-royal-100 hover:bg-dark-700 text-slate-700 font-medium rounded-xl transition-all disabled:opacity-50 border border-royal-200"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Quick Download
            </button>
          </>
        )}
      </div>

      {/* Fullscreen Modal for Mobile */}
      {isFullscreen && preview && (
        <div className="fixed inset-0 z-50 bg-royal-50 flex flex-col">
          {/* Fullscreen Header */}
          <div className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm border-b border-royal-200">
            <div>
              <h3 className="text-sm font-semibold text-white truncate max-w-[200px]">
                {preview.title}
              </h3>
              <p className="text-xs text-slate-500">
                Slide {activeSlideIndex + 1} of {preview.slides.length}
              </p>
            </div>
            <button
              onClick={() => setIsFullscreen(false)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
            >
              <Minimize2 className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Fullscreen Slide Content */}
          <div
            className="flex-1 flex items-center justify-center p-4 overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="w-full max-w-3xl">
              <SlidePreviewFull
                slide={preview.slides[activeSlideIndex]}
                style={style}
              />
            </div>
          </div>

          {/* Fullscreen Navigation */}
          <div className="p-4 bg-white/80 backdrop-blur-sm border-t border-royal-200">
            {/* Navigation Dots */}
            <div className="flex items-center justify-center gap-2 mb-3">
              {preview.slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlideIndex(i)}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    i === activeSlideIndex
                      ? 'w-6 bg-primary-500'
                      : 'bg-white/30 hover:bg-royal-1000'
                  )}
                />
              ))}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={goToPrevSlide}
                disabled={activeSlideIndex === 0}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl transition-all',
                  activeSlideIndex === 0
                    ? 'opacity-30 cursor-not-allowed bg-royal-100'
                    : 'bg-white/10 hover:bg-white/20'
                )}
              >
                <ChevronLeft className="w-5 h-5 text-white" />
                <span className="text-sm text-white">Prev</span>
              </button>
              <button
                onClick={goToNextSlide}
                disabled={activeSlideIndex === preview.slides.length - 1}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl transition-all',
                  activeSlideIndex === preview.slides.length - 1
                    ? 'opacity-30 cursor-not-allowed bg-royal-100'
                    : 'bg-white/10 hover:bg-white/20'
                )}
              >
                <span className="text-sm text-white">Next</span>
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Swipe Hint */}
            <p className="text-center text-xs text-slate-400 mt-2">
              Swipe left/right to navigate slides
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
