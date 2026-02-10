import PptxGenJS from 'pptxgenjs'
import { getTemplateById, getDefaultTemplate, type PptTemplate } from './ppt-templates'

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface TitleSlide {
  layout: 'title'
  title: string
  subtitle?: string
}

interface ContentSlide {
  layout: 'content'
  title: string
  bullets: string[]
}

interface TwoColumnSlide {
  layout: 'two-column'
  title: string
  leftColumn: string[]
  rightColumn: string[]
}

interface AgendaSlide {
  layout: 'agenda'
  title: string
  items: string[]
}

interface TimelineSlide {
  layout: 'timeline'
  title: string
  events: Array<{ year: string; text: string }>
}

interface StatsSlide {
  layout: 'stats'
  title: string
  stats: Array<{ value: string; label: string }>
}

interface QuoteSlide {
  layout: 'quote'
  title: string
  quote: string
  author: string
}

interface ComparisonSlide {
  layout: 'comparison'
  title: string
  left: { heading: string; points: string[] }
  right: { heading: string; points: string[] }
}

interface ConclusionSlide {
  layout: 'conclusion'
  title: string
  bullets: string[]
}

interface ImageSlide {
  layout: 'image'
  title: string
  imageUrl?: string
  caption?: string
}

interface BarChartSlide {
  layout: 'chart-bar'
  title: string
  data: Array<{ label: string; value: number }>
}

interface PieChartSlide {
  layout: 'chart-pie'
  title: string
  data: Array<{ label: string; value: number }>
}

interface LineChartSlide {
  layout: 'chart-line'
  title: string
  data: Array<{ label: string; value: number }>
}

interface TableSlide {
  layout: 'table'
  title: string
  headers: string[]
  rows: string[][]
}

// NEW LAYOUTS FOR INDUSTRIAL-GRADE PPTs
interface ProcessSlide {
  layout: 'process'
  title: string
  steps: Array<{ title: string; description: string }>
}

interface SwotSlide {
  layout: 'swot'
  title: string
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
  threats: string[]
}

interface TeamSlide {
  layout: 'team'
  title: string
  members: Array<{ name: string; role: string; bio?: string }>
}

interface PricingSlide {
  layout: 'pricing'
  title: string
  plans: Array<{ name: string; price: string; features: string[]; highlighted?: boolean }>
}

interface ContactSlide {
  layout: 'contact'
  title: string
  email?: string
  phone?: string
  website?: string
  address?: string
  social?: Array<{ platform: string; handle: string }>
}

interface KpiDashboardSlide {
  layout: 'kpi-dashboard'
  title: string
  kpis: Array<{ label: string; value: string; change?: string; positive?: boolean }>
}

interface FunnelSlide {
  layout: 'funnel'
  title: string
  stages: Array<{ name: string; value: string; percentage?: number }>
}

interface ImageLeftSlide {
  layout: 'image-left'
  title: string
  bullets: string[]
  imageCaption?: string
}

interface ImageRightSlide {
  layout: 'image-right'
  title: string
  bullets: string[]
  imageCaption?: string
}

type SlideContent =
  | TitleSlide
  | ContentSlide
  | TwoColumnSlide
  | AgendaSlide
  | TimelineSlide
  | StatsSlide
  | QuoteSlide
  | ComparisonSlide
  | ConclusionSlide
  | ImageSlide
  | BarChartSlide
  | PieChartSlide
  | LineChartSlide
  | TableSlide
  | ProcessSlide
  | SwotSlide
  | TeamSlide
  | PricingSlide
  | ContactSlide
  | KpiDashboardSlide
  | FunnelSlide
  | ImageLeftSlide
  | ImageRightSlide

interface PresentationData {
  title: string
  author?: string
  style?: string
  sector?: string
  templateId?: string
  slides: SlideContent[]
}

// ============================================================================
// STYLE-SPECIFIC COLOR PALETTES
// ============================================================================

interface ColorPalette {
  primary: string
  secondary: string
  accent: string
  background: string[]  // Gradient colors
  surface: string
  text: string
  textMuted: string
  chartColors: string[]
}

const STYLE_COLORS: Record<string, ColorPalette> = {
  professional: {
    primary: '1e40af',    // Deep Blue
    secondary: '3b82f6',  // Blue
    accent: '06b6d4',     // Cyan
    background: ['0f172a', '1e293b'],  // Dark Navy gradient
    surface: '334155',
    text: 'ffffff',
    textMuted: '94a3b8',
    chartColors: ['3b82f6', '06b6d4', '8b5cf6', '10b981', 'f59e0b']
  },
  creative: {
    primary: '7c3aed',    // Purple
    secondary: 'ec4899',  // Pink
    accent: 'f59e0b',     // Amber
    background: ['1e1b4b', '312e81'],  // Deep Purple gradient
    surface: '4c1d95',
    text: 'ffffff',
    textMuted: 'a5b4fc',
    chartColors: ['ec4899', 'f59e0b', '7c3aed', '10b981', '06b6d4']
  },
  minimal: {
    primary: '18181b',    // Near Black
    secondary: '3f3f46',  // Dark Gray
    accent: '06b6d4',     // Cyan accent
    background: ['ffffff', 'f4f4f5'],  // White/Light Gray
    surface: 'e4e4e7',
    text: '18181b',
    textMuted: '71717a',
    chartColors: ['18181b', '3f3f46', '71717a', '06b6d4', 'a1a1aa']
  },
  '3d-modern': {
    primary: '0891b2',    // Cyan
    secondary: '0ea5e9',  // Sky Blue
    accent: '22d3ee',     // Light Cyan
    background: ['042f2e', '0f766e'],  // Teal gradient
    surface: '115e59',
    text: 'ffffff',
    textMuted: '99f6e4',
    chartColors: ['0ea5e9', '22d3ee', '10b981', '6366f1', 'f59e0b']
  },
  interactive: {
    primary: '059669',    // Green
    secondary: '10b981',  // Emerald
    accent: 'fbbf24',     // Yellow
    background: ['022c22', '064e3b'],  // Dark Green gradient
    surface: '065f46',
    text: 'ffffff',
    textMuted: 'a7f3d0',
    chartColors: ['10b981', 'fbbf24', '06b6d4', 'f472b6', '8b5cf6']
  }
}

// Sector-specific color palettes (override style colors when sector is specified)
const SECTOR_COLORS: Record<string, ColorPalette> = {
  tech: {
    primary: '6366f1',    // Indigo
    secondary: '8b5cf6',  // Purple
    accent: '22d3ee',     // Cyan
    background: ['0f172a', '1e1b4b'],  // Dark gradient
    surface: '312e81',
    text: 'ffffff',
    textMuted: 'a5b4fc',
    chartColors: ['6366f1', '22d3ee', '8b5cf6', '10b981', 'f59e0b']
  },
  healthcare: {
    primary: '10b981',    // Emerald
    secondary: '06b6d4',  // Cyan
    accent: '34d399',     // Light Emerald
    background: ['ffffff', 'f0fdf4'],  // Clean white/light green
    surface: 'd1fae5',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['10b981', '06b6d4', '3b82f6', 'f59e0b', 'ec4899']
  },
  finance: {
    primary: '1e40af',    // Deep Blue
    secondary: '3b82f6',  // Blue
    accent: 'f59e0b',     // Gold
    background: ['ffffff', 'f8fafc'],  // Clean white
    surface: 'e2e8f0',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['1e40af', '3b82f6', 'f59e0b', '10b981', 'ec4899']
  },
  education: {
    primary: '7c3aed',    // Purple
    secondary: 'a855f7',  // Light Purple
    accent: 'f472b6',     // Pink
    background: ['fefce8', 'fef3c7'],  // Warm cream
    surface: 'fde68a',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['7c3aed', 'f472b6', '06b6d4', '10b981', 'f59e0b']
  },
  marketing: {
    primary: 'ec4899',    // Pink
    secondary: 'f43f5e',  // Rose
    accent: 'fb923c',     // Orange
    background: ['ffffff', 'fdf2f8'],  // White/Light Pink
    surface: 'fce7f3',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['ec4899', 'fb923c', 'f43f5e', '8b5cf6', '06b6d4']
  },
  'real-estate': {
    primary: '059669',    // Green
    secondary: '0d9488',  // Teal
    accent: 'f59e0b',     // Gold
    background: ['ffffff', 'f0fdf4'],  // White/Light Green
    surface: 'd1fae5',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['059669', 'f59e0b', '0d9488', '3b82f6', 'ec4899']
  },
  legal: {
    primary: '1f2937',    // Charcoal
    secondary: '4b5563',  // Gray
    accent: 'b45309',     // Bronze
    background: ['fffbeb', 'fef3c7'],  // Warm paper
    surface: 'fde68a',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['1f2937', 'b45309', '4b5563', '059669', '3b82f6']
  },
  manufacturing: {
    primary: 'dc2626',    // Red
    secondary: 'ea580c',  // Orange
    accent: 'fbbf24',     // Yellow
    background: ['ffffff', 'fef2f2'],  // White/Light Red
    surface: 'fee2e2',
    text: '1e293b',
    textMuted: '64748b',
    chartColors: ['dc2626', 'fbbf24', 'ea580c', '3b82f6', '10b981']
  }
}

// Get colors based on sector, template, or style (priority: template > sector > style)
function getColors(style?: string, sector?: string, templateId?: string): ColorPalette {
  // Check if template has custom colors
  if (templateId) {
    const template = getTemplateById(templateId)
    if (template) {
      const scheme = template.colorScheme
      return {
        primary: scheme.primary.replace('#', ''),
        secondary: scheme.secondary.replace('#', ''),
        accent: scheme.accent.replace('#', ''),
        background: [scheme.background.replace('#', ''), scheme.background.replace('#', '')],
        surface: scheme.textLight.replace('#', ''),
        text: scheme.text.replace('#', ''),
        textMuted: scheme.textLight.replace('#', ''),
        chartColors: [
          scheme.primary.replace('#', ''),
          scheme.accent.replace('#', ''),
          scheme.secondary.replace('#', ''),
          '10b981', 'f59e0b'
        ]
      }
    }
  }

  // Check sector colors
  if (sector && SECTOR_COLORS[sector]) {
    return SECTOR_COLORS[sector]
  }

  // Fall back to style colors
  return STYLE_COLORS[style || 'professional'] || STYLE_COLORS.professional
}

// ============================================================================
// MAIN GENERATION FUNCTION
// ============================================================================

export async function generatePresentation(data: PresentationData): Promise<Buffer> {
  const pptx = new PptxGenJS()
  const colors = getColors(data.style, data.sector, data.templateId)

  // Set presentation properties
  pptx.author = data.author || 'Fomoa AI'
  pptx.title = data.title
  pptx.subject = 'AI Generated Presentation'
  pptx.company = 'Fomoa AI'
  pptx.layout = 'LAYOUT_16x9'

  // Define slide master with gradient background
  pptx.defineSlideMaster({
    title: 'FOMOA_MASTER',
    background: { color: colors.background[0] },
  })

  // Generate slides
  for (let i = 0; i < data.slides.length; i++) {
    const slideContent = data.slides[i]
    const slide = pptx.addSlide({ masterName: 'FOMOA_MASTER' })

    // Apply gradient background (simulated with solid for compatibility)
    slide.background = { color: colors.background[0] }

    // Add decorative corner accent
    addCornerAccent(slide, colors)

    // Route to appropriate layout function
    switch (slideContent.layout) {
      case 'title':
        addTitleSlide(slide, slideContent, colors)
        break
      case 'content':
        addContentSlide(slide, slideContent, colors)
        break
      case 'two-column':
        addTwoColumnSlide(slide, slideContent, colors)
        break
      case 'agenda':
        addAgendaSlide(slide, slideContent, colors)
        break
      case 'timeline':
        addTimelineSlide(slide, slideContent, colors)
        break
      case 'stats':
        addStatsSlide(slide, slideContent, colors)
        break
      case 'quote':
        addQuoteSlide(slide, slideContent, colors)
        break
      case 'comparison':
        addComparisonSlide(slide, slideContent, colors)
        break
      case 'conclusion':
        addConclusionSlide(slide, slideContent, colors)
        break
      case 'image':
        addImageSlide(slide, slideContent, colors)
        break
      case 'chart-bar':
        addBarChartSlide(slide, slideContent, colors)
        break
      case 'chart-pie':
        addPieChartSlide(slide, slideContent, colors)
        break
      case 'chart-line':
        addLineChartSlide(slide, slideContent, colors)
        break
      case 'table':
        addTableSlide(slide, slideContent, colors)
        break
      // NEW INDUSTRIAL-GRADE LAYOUTS
      case 'process':
        addProcessSlide(slide, slideContent as ProcessSlide, colors)
        break
      case 'swot':
        addSwotSlide(slide, slideContent as SwotSlide, colors)
        break
      case 'team':
        addTeamSlide(slide, slideContent as TeamSlide, colors)
        break
      case 'pricing':
        addPricingSlide(slide, slideContent as PricingSlide, colors)
        break
      case 'contact':
        addContactSlide(slide, slideContent as ContactSlide, colors)
        break
      case 'kpi-dashboard':
        addKpiDashboardSlide(slide, slideContent as KpiDashboardSlide, colors)
        break
      case 'funnel':
        addFunnelSlide(slide, slideContent as FunnelSlide, colors)
        break
      case 'image-left':
        addImageLeftSlide(slide, slideContent as ImageLeftSlide, colors)
        break
      case 'image-right':
        addImageRightSlide(slide, slideContent as ImageRightSlide, colors)
        break
      default:
        // Fallback: treat as content slide
        if ('bullets' in slideContent) {
          const contentData: ContentSlide = {
            layout: 'content',
            title: (slideContent as any).title || '',
            bullets: (slideContent as any).bullets || []
          }
          addContentSlide(slide, contentData, colors)
        } else {
          // Last resort fallback - create a basic content slide
          const contentData: ContentSlide = {
            layout: 'content',
            title: (slideContent as any).title || 'Slide',
            bullets: []
          }
          addContentSlide(slide, contentData, colors)
        }
    }

    // Add footer with slide number
    addFooter(slide, colors, i + 1, data.slides.length)
  }

  const buffer = await pptx.write({ outputType: 'nodebuffer' })
  return buffer as Buffer
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function addCornerAccent(slide: PptxGenJS.Slide, colors: ColorPalette) {
  // Top-right decorative shape
  slide.addShape('rect', {
    x: 8.5,
    y: 0,
    w: 1.5,
    h: 0.08,
    fill: { color: colors.accent },
  })
  // Left vertical accent
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 0.08,
    h: 0.8,
    fill: { color: colors.primary },
  })
}

function addFooter(slide: PptxGenJS.Slide, colors: ColorPalette, current: number, total: number) {
  // Footer line
  slide.addShape('rect', {
    x: 0.5,
    y: 5.15,
    w: 9,
    h: 0.01,
    fill: { color: colors.surface },
  })

  // Brand name
  slide.addText('Fomoa AI', {
    x: 0.5,
    y: 5.2,
    w: 2,
    h: 0.25,
    fontSize: 9,
    color: colors.textMuted,
    fontFace: 'Arial',
  })

  // Slide number
  slide.addText(`${current} / ${total}`, {
    x: 7.5,
    y: 5.2,
    w: 2,
    h: 0.25,
    fontSize: 9,
    color: colors.textMuted,
    fontFace: 'Arial',
    align: 'right',
  })
}

function addSlideTitle(slide: PptxGenJS.Slide, title: string, colors: ColorPalette) {
  slide.addText(title, {
    x: 0.5,
    y: 0.4,
    w: 9,
    h: 0.7,
    fontSize: 32,
    bold: true,
    color: colors.text,
    fontFace: 'Arial',
  })

  // Accent underline
  slide.addShape('rect', {
    x: 0.5,
    y: 1.05,
    w: 1.5,
    h: 0.06,
    fill: { color: colors.accent },
  })
}

// ============================================================================
// SLIDE LAYOUT FUNCTIONS
// ============================================================================

function addTitleSlide(slide: PptxGenJS.Slide, content: TitleSlide, colors: ColorPalette) {
  // Large centered title
  slide.addText(content.title, {
    x: 0.5,
    y: 1.8,
    w: 9,
    h: 1.2,
    fontSize: 48,
    bold: true,
    color: colors.text,
    align: 'center',
    fontFace: 'Arial',
  })

  // Decorative line under title
  slide.addShape('rect', {
    x: 3,
    y: 3.1,
    w: 4,
    h: 0.08,
    fill: { color: colors.accent },
  })

  // Subtitle
  if (content.subtitle) {
    slide.addText(content.subtitle, {
      x: 0.5,
      y: 3.4,
      w: 9,
      h: 0.8,
      fontSize: 24,
      color: colors.textMuted,
      align: 'center',
      fontFace: 'Arial',
    })
  }

  // Decorative bottom accent
  slide.addShape('rect', {
    x: 0,
    y: 5.35,
    w: 10,
    h: 0.15,
    fill: { color: colors.primary },
  })
}

function addContentSlide(slide: PptxGenJS.Slide, content: ContentSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const bullets = (content.bullets || []).slice(0, 5).map(bullet => ({
    text: bullet,
    options: {
      bullet: { type: 'bullet' as const, color: colors.accent },
      color: colors.text,
      fontSize: 22,
      fontFace: 'Arial',
      paraSpaceAfter: 14,
    },
  }))

  slide.addText(bullets, {
    x: 0.7,
    y: 1.4,
    w: 8.5,
    h: 3.5,
    valign: 'top',
  })
}

function addAgendaSlide(slide: PptxGenJS.Slide, content: AgendaSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const items = (content.items || []).slice(0, 6)

  items.forEach((item, idx) => {
    const yPos = 1.5 + (idx * 0.6)

    // Number circle
    slide.addShape('ellipse', {
      x: 0.6,
      y: yPos,
      w: 0.45,
      h: 0.45,
      fill: { color: colors.accent },
    })

    slide.addText(`${idx + 1}`, {
      x: 0.6,
      y: yPos,
      w: 0.45,
      h: 0.45,
      fontSize: 16,
      bold: true,
      color: colors.background[0],
      align: 'center',
      valign: 'middle',
      fontFace: 'Arial',
    })

    // Item text
    slide.addText(item, {
      x: 1.3,
      y: yPos + 0.05,
      w: 8,
      h: 0.4,
      fontSize: 20,
      color: colors.text,
      fontFace: 'Arial',
    })
  })
}

function addTimelineSlide(slide: PptxGenJS.Slide, content: TimelineSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const events = (content.events || []).slice(0, 5)
  const startX = 0.8
  const spacing = 8 / Math.max(events.length, 1)
  const lineY = 2.8

  // Timeline line
  slide.addShape('rect', {
    x: startX,
    y: lineY,
    w: 8.4,
    h: 0.04,
    fill: { color: colors.surface },
  })

  events.forEach((event, idx) => {
    const xPos = startX + (idx * spacing) + (spacing / 2)

    // Circle marker
    slide.addShape('ellipse', {
      x: xPos - 0.15,
      y: lineY - 0.15,
      w: 0.35,
      h: 0.35,
      fill: { color: colors.accent },
    })

    // Year/label above
    slide.addText(event.year, {
      x: xPos - 0.8,
      y: lineY - 0.8,
      w: 1.6,
      h: 0.5,
      fontSize: 14,
      bold: true,
      color: colors.accent,
      align: 'center',
      fontFace: 'Arial',
    })

    // Description below
    slide.addText(event.text, {
      x: xPos - 0.8,
      y: lineY + 0.4,
      w: 1.6,
      h: 1.2,
      fontSize: 12,
      color: colors.textMuted,
      align: 'center',
      fontFace: 'Arial',
      valign: 'top',
    })
  })
}

function addStatsSlide(slide: PptxGenJS.Slide, content: StatsSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const stats = (content.stats || []).slice(0, 4)
  const spacing = 9 / Math.max(stats.length, 1)

  stats.forEach((stat, idx) => {
    const xPos = 0.5 + (idx * spacing)

    // Stat value (big number)
    slide.addText(stat.value, {
      x: xPos,
      y: 2,
      w: spacing - 0.3,
      h: 1.2,
      fontSize: 52,
      bold: true,
      color: colors.accent,
      align: 'center',
      fontFace: 'Arial',
    })

    // Stat label
    slide.addText(stat.label, {
      x: xPos,
      y: 3.3,
      w: spacing - 0.3,
      h: 0.6,
      fontSize: 16,
      color: colors.textMuted,
      align: 'center',
      fontFace: 'Arial',
    })

    // Decorative line under stat
    slide.addShape('rect', {
      x: xPos + (spacing - 0.3) / 4,
      y: 4,
      w: (spacing - 0.3) / 2,
      h: 0.04,
      fill: { color: colors.surface },
    })
  })
}

function addQuoteSlide(slide: PptxGenJS.Slide, content: QuoteSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Large quote mark
  slide.addText('"', {
    x: 0.5,
    y: 1.3,
    w: 1,
    h: 1,
    fontSize: 72,
    color: colors.accent,
    fontFace: 'Georgia',
  })

  // Quote text
  slide.addText(content.quote, {
    x: 1.2,
    y: 1.8,
    w: 7.5,
    h: 2,
    fontSize: 24,
    italic: true,
    color: colors.text,
    fontFace: 'Georgia',
    valign: 'top',
  })

  // Author attribution
  slide.addText(`— ${content.author}`, {
    x: 1.2,
    y: 4,
    w: 7.5,
    h: 0.5,
    fontSize: 16,
    color: colors.textMuted,
    fontFace: 'Arial',
  })
}

function addComparisonSlide(slide: PptxGenJS.Slide, content: ComparisonSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Left column header
  slide.addShape('roundRect', {
    x: 0.5,
    y: 1.4,
    w: 4,
    h: 0.5,
    fill: { color: colors.primary },
  })
  slide.addText(content.left?.heading || 'Option A', {
    x: 0.5,
    y: 1.4,
    w: 4,
    h: 0.5,
    fontSize: 16,
    bold: true,
    color: colors.text,
    align: 'center',
    valign: 'middle',
    fontFace: 'Arial',
  })

  // Right column header
  slide.addShape('roundRect', {
    x: 5.5,
    y: 1.4,
    w: 4,
    h: 0.5,
    fill: { color: colors.accent },
  })
  slide.addText(content.right?.heading || 'Option B', {
    x: 5.5,
    y: 1.4,
    w: 4,
    h: 0.5,
    fontSize: 16,
    bold: true,
    color: colors.background[0],
    align: 'center',
    valign: 'middle',
    fontFace: 'Arial',
  })

  // VS divider
  slide.addText('VS', {
    x: 4.5,
    y: 2.5,
    w: 1,
    h: 0.6,
    fontSize: 18,
    bold: true,
    color: colors.textMuted,
    align: 'center',
    fontFace: 'Arial',
  })

  // Left points
  const leftPoints = (content.left?.points || []).slice(0, 4).map(point => ({
    text: point,
    options: {
      bullet: { type: 'bullet' as const, color: colors.primary },
      color: colors.text,
      fontSize: 16,
      fontFace: 'Arial',
      paraSpaceAfter: 10,
    },
  }))
  slide.addText(leftPoints, {
    x: 0.6,
    y: 2.1,
    w: 3.8,
    h: 2.8,
    valign: 'top',
  })

  // Right points
  const rightPoints = (content.right?.points || []).slice(0, 4).map(point => ({
    text: point,
    options: {
      bullet: { type: 'bullet' as const, color: colors.accent },
      color: colors.text,
      fontSize: 16,
      fontFace: 'Arial',
      paraSpaceAfter: 10,
    },
  }))
  slide.addText(rightPoints, {
    x: 5.6,
    y: 2.1,
    w: 3.8,
    h: 2.8,
    valign: 'top',
  })
}

function addConclusionSlide(slide: PptxGenJS.Slide, content: ConclusionSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Summary icon/decoration
  slide.addShape('rect', {
    x: 4.25,
    y: 1.4,
    w: 1.5,
    h: 0.08,
    fill: { color: colors.accent },
  })

  const bullets = (content.bullets || []).slice(0, 4).map((bullet, idx) => ({
    text: bullet,
    options: {
      bullet: { code: '✓', color: colors.accent },
      color: colors.text,
      fontSize: 22,
      fontFace: 'Arial',
      paraSpaceAfter: 16,
    },
  }))

  slide.addText(bullets, {
    x: 0.7,
    y: 1.8,
    w: 8.5,
    h: 3,
    valign: 'top',
  })

  // Thank you message
  slide.addText('Thank you!', {
    x: 0.5,
    y: 4.3,
    w: 9,
    h: 0.6,
    fontSize: 24,
    bold: true,
    color: colors.accent,
    align: 'center',
    fontFace: 'Arial',
  })
}

function addTwoColumnSlide(slide: PptxGenJS.Slide, content: TwoColumnSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Left column
  const leftBullets = (content.leftColumn || []).slice(0, 5).map(bullet => ({
    text: bullet,
    options: {
      bullet: { type: 'bullet' as const, color: colors.accent },
      color: colors.text,
      fontSize: 18,
      fontFace: 'Arial',
      paraSpaceAfter: 10,
    },
  }))
  slide.addText(leftBullets, {
    x: 0.5,
    y: 1.4,
    w: 4.2,
    h: 3.5,
    valign: 'top',
  })

  // Divider
  slide.addShape('rect', {
    x: 4.9,
    y: 1.5,
    w: 0.02,
    h: 3.2,
    fill: { color: colors.surface },
  })

  // Right column
  const rightBullets = (content.rightColumn || []).slice(0, 5).map(bullet => ({
    text: bullet,
    options: {
      bullet: { type: 'bullet' as const, color: colors.primary },
      color: colors.text,
      fontSize: 18,
      fontFace: 'Arial',
      paraSpaceAfter: 10,
    },
  }))
  slide.addText(rightBullets, {
    x: 5.1,
    y: 1.4,
    w: 4.2,
    h: 3.5,
    valign: 'top',
  })
}

function addImageSlide(slide: PptxGenJS.Slide, content: ImageSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Image placeholder with styled border
  slide.addShape('roundRect', {
    x: 1.5,
    y: 1.5,
    w: 7,
    h: 3,
    fill: { color: colors.surface },
    line: { color: colors.accent, width: 2 },
  })

  slide.addText('Image', {
    x: 1.5,
    y: 2.6,
    w: 7,
    h: 0.5,
    fontSize: 18,
    color: colors.textMuted,
    align: 'center',
    fontFace: 'Arial',
  })

  if (content.caption) {
    slide.addText(content.caption, {
      x: 0.5,
      y: 4.6,
      w: 9,
      h: 0.4,
      fontSize: 14,
      italic: true,
      color: colors.textMuted,
      align: 'center',
      fontFace: 'Arial',
    })
  }
}

// ============================================================================
// NEW INDUSTRIAL-GRADE LAYOUTS
// ============================================================================

function addProcessSlide(slide: PptxGenJS.Slide, content: ProcessSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const steps = (content.steps || []).slice(0, 5)
  const stepWidth = 8 / Math.max(steps.length, 1)

  steps.forEach((step, idx) => {
    const xPos = 0.5 + (idx * stepWidth)

    // Step circle
    slide.addShape('ellipse', {
      x: xPos + (stepWidth / 2) - 0.3,
      y: 1.6,
      w: 0.6,
      h: 0.6,
      fill: { color: colors.accent },
    })

    // Step number
    slide.addText(`${idx + 1}`, {
      x: xPos + (stepWidth / 2) - 0.3,
      y: 1.6,
      w: 0.6,
      h: 0.6,
      fontSize: 18,
      bold: true,
      color: colors.background[0],
      align: 'center',
      valign: 'middle',
      fontFace: 'Arial',
    })

    // Arrow between steps
    if (idx < steps.length - 1) {
      slide.addShape('rect', {
        x: xPos + (stepWidth / 2) + 0.4,
        y: 1.85,
        w: stepWidth - 0.8,
        h: 0.1,
        fill: { color: colors.surface },
      })
    }

    // Step title
    slide.addText(step.title, {
      x: xPos,
      y: 2.4,
      w: stepWidth - 0.1,
      h: 0.5,
      fontSize: 14,
      bold: true,
      color: colors.text,
      align: 'center',
      fontFace: 'Arial',
    })

    // Step description
    slide.addText(step.description, {
      x: xPos,
      y: 2.9,
      w: stepWidth - 0.1,
      h: 1.5,
      fontSize: 11,
      color: colors.textMuted,
      align: 'center',
      fontFace: 'Arial',
      valign: 'top',
    })
  })
}

function addSwotSlide(slide: PptxGenJS.Slide, content: SwotSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const quadrants = [
    { label: 'Strengths', items: content.strengths || [], color: '10b981', x: 0.5, y: 1.4 },
    { label: 'Weaknesses', items: content.weaknesses || [], color: 'ef4444', x: 4.75, y: 1.4 },
    { label: 'Opportunities', items: content.opportunities || [], color: '3b82f6', x: 0.5, y: 3.1 },
    { label: 'Threats', items: content.threats || [], color: 'f59e0b', x: 4.75, y: 3.1 },
  ]

  quadrants.forEach(quad => {
    // Quadrant header
    slide.addShape('rect', {
      x: quad.x,
      y: quad.y,
      w: 4.1,
      h: 0.4,
      fill: { color: quad.color },
    })

    slide.addText(quad.label, {
      x: quad.x,
      y: quad.y,
      w: 4.1,
      h: 0.4,
      fontSize: 14,
      bold: true,
      color: 'ffffff',
      align: 'center',
      valign: 'middle',
      fontFace: 'Arial',
    })

    // Quadrant content
    const bullets = quad.items.slice(0, 3).map(item => ({
      text: item,
      options: {
        bullet: { type: 'bullet' as const, color: quad.color },
        color: colors.text,
        fontSize: 11,
        fontFace: 'Arial',
        paraSpaceAfter: 4,
      },
    }))

    slide.addText(bullets, {
      x: quad.x + 0.1,
      y: quad.y + 0.5,
      w: 3.9,
      h: 1.1,
      valign: 'top',
    })
  })
}

function addTeamSlide(slide: PptxGenJS.Slide, content: TeamSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const members = (content.members || []).slice(0, 4)
  const cardWidth = 8.5 / Math.max(members.length, 1)

  members.forEach((member, idx) => {
    const xPos = 0.5 + (idx * cardWidth)

    // Profile placeholder circle
    slide.addShape('ellipse', {
      x: xPos + (cardWidth / 2) - 0.5,
      y: 1.5,
      w: 1,
      h: 1,
      fill: { color: colors.surface },
      line: { color: colors.accent, width: 2 },
    })

    // Initials
    const initials = member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    slide.addText(initials, {
      x: xPos + (cardWidth / 2) - 0.5,
      y: 1.5,
      w: 1,
      h: 1,
      fontSize: 20,
      bold: true,
      color: colors.accent,
      align: 'center',
      valign: 'middle',
      fontFace: 'Arial',
    })

    // Name
    slide.addText(member.name, {
      x: xPos,
      y: 2.7,
      w: cardWidth - 0.1,
      h: 0.4,
      fontSize: 14,
      bold: true,
      color: colors.text,
      align: 'center',
      fontFace: 'Arial',
    })

    // Role
    slide.addText(member.role, {
      x: xPos,
      y: 3.1,
      w: cardWidth - 0.1,
      h: 0.35,
      fontSize: 11,
      color: colors.accent,
      align: 'center',
      fontFace: 'Arial',
    })

    // Bio
    if (member.bio) {
      slide.addText(member.bio, {
        x: xPos,
        y: 3.5,
        w: cardWidth - 0.1,
        h: 1,
        fontSize: 10,
        color: colors.textMuted,
        align: 'center',
        fontFace: 'Arial',
        valign: 'top',
      })
    }
  })
}

function addPricingSlide(slide: PptxGenJS.Slide, content: PricingSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const plans = (content.plans || []).slice(0, 3)
  const cardWidth = 8.5 / Math.max(plans.length, 1)

  plans.forEach((plan, idx) => {
    const xPos = 0.5 + (idx * cardWidth)
    const isHighlighted = plan.highlighted

    // Card background
    slide.addShape('roundRect', {
      x: xPos + 0.1,
      y: 1.4,
      w: cardWidth - 0.2,
      h: 3.5,
      fill: { color: isHighlighted ? colors.primary : colors.surface },
      line: isHighlighted ? { color: colors.accent, width: 2 } : undefined,
    })

    // Plan name
    slide.addText(plan.name, {
      x: xPos + 0.1,
      y: 1.6,
      w: cardWidth - 0.2,
      h: 0.4,
      fontSize: 16,
      bold: true,
      color: isHighlighted ? 'ffffff' : colors.text,
      align: 'center',
      fontFace: 'Arial',
    })

    // Price
    slide.addText(plan.price, {
      x: xPos + 0.1,
      y: 2.1,
      w: cardWidth - 0.2,
      h: 0.5,
      fontSize: 28,
      bold: true,
      color: isHighlighted ? colors.accent : colors.accent,
      align: 'center',
      fontFace: 'Arial',
    })

    // Features
    const features = (plan.features || []).slice(0, 4).map(feature => ({
      text: feature,
      options: {
        bullet: { code: '✓', color: isHighlighted ? colors.accent : colors.primary },
        color: isHighlighted ? 'ffffff' : colors.text,
        fontSize: 11,
        fontFace: 'Arial',
        paraSpaceAfter: 4,
      },
    }))

    slide.addText(features, {
      x: xPos + 0.2,
      y: 2.7,
      w: cardWidth - 0.4,
      h: 2,
      valign: 'top',
    })
  })
}

function addContactSlide(slide: PptxGenJS.Slide, content: ContactSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  let yPos = 1.8

  // Email
  if (content.email) {
    slide.addText(`Email: ${content.email}`, {
      x: 2.5,
      y: yPos,
      w: 5,
      h: 0.5,
      fontSize: 18,
      color: colors.text,
      fontFace: 'Arial',
    })
    yPos += 0.6
  }

  // Phone
  if (content.phone) {
    slide.addText(`Phone: ${content.phone}`, {
      x: 2.5,
      y: yPos,
      w: 5,
      h: 0.5,
      fontSize: 18,
      color: colors.text,
      fontFace: 'Arial',
    })
    yPos += 0.6
  }

  // Website
  if (content.website) {
    slide.addText(`Web: ${content.website}`, {
      x: 2.5,
      y: yPos,
      w: 5,
      h: 0.5,
      fontSize: 18,
      color: colors.accent,
      fontFace: 'Arial',
    })
    yPos += 0.6
  }

  // Address
  if (content.address) {
    slide.addText(`Address: ${content.address}`, {
      x: 2.5,
      y: yPos,
      w: 5,
      h: 0.5,
      fontSize: 18,
      color: colors.text,
      fontFace: 'Arial',
    })
    yPos += 0.6
  }

  // Social links
  if (content.social && content.social.length > 0) {
    yPos += 0.3
    content.social.slice(0, 3).forEach(social => {
      slide.addText(`${social.platform}: ${social.handle}`, {
        x: 2.5,
        y: yPos,
        w: 5,
        h: 0.4,
        fontSize: 14,
        color: colors.textMuted,
        fontFace: 'Arial',
      })
      yPos += 0.45
    })
  }
}

function addKpiDashboardSlide(slide: PptxGenJS.Slide, content: KpiDashboardSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const kpis = (content.kpis || []).slice(0, 4)
  const kpiWidth = 8.5 / Math.max(kpis.length, 1)

  kpis.forEach((kpi, idx) => {
    const xPos = 0.5 + (idx * kpiWidth)

    // KPI card
    slide.addShape('roundRect', {
      x: xPos + 0.1,
      y: 1.5,
      w: kpiWidth - 0.2,
      h: 2.5,
      fill: { color: colors.surface },
      line: { color: colors.primary, width: 1 },
    })

    // KPI value
    slide.addText(kpi.value, {
      x: xPos + 0.1,
      y: 1.8,
      w: kpiWidth - 0.2,
      h: 0.9,
      fontSize: 36,
      bold: true,
      color: colors.accent,
      align: 'center',
      fontFace: 'Arial',
    })

    // KPI label
    slide.addText(kpi.label, {
      x: xPos + 0.1,
      y: 2.8,
      w: kpiWidth - 0.2,
      h: 0.5,
      fontSize: 14,
      color: colors.text,
      align: 'center',
      fontFace: 'Arial',
    })

    // Change indicator
    if (kpi.change) {
      const changeColor = kpi.positive ? '10b981' : 'ef4444'
      const arrow = kpi.positive ? '+' : '-'
      slide.addText(`${arrow}${kpi.change}`, {
        x: xPos + 0.1,
        y: 3.4,
        w: kpiWidth - 0.2,
        h: 0.4,
        fontSize: 14,
        bold: true,
        color: changeColor,
        align: 'center',
        fontFace: 'Arial',
      })
    }
  })
}

function addFunnelSlide(slide: PptxGenJS.Slide, content: FunnelSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const stages = (content.stages || []).slice(0, 5)
  const stageHeight = 3 / Math.max(stages.length, 1)

  stages.forEach((stage, idx) => {
    const yPos = 1.5 + (idx * stageHeight)
    const width = 8 - (idx * 1.2) // Decreasing width for funnel effect
    const xPos = 0.5 + (idx * 0.6)

    // Funnel segment
    slide.addShape('rect', {
      x: xPos,
      y: yPos,
      w: width,
      h: stageHeight - 0.1,
      fill: { color: colors.chartColors[idx % colors.chartColors.length] },
    })

    // Stage name and value
    slide.addText(`${stage.name}: ${stage.value}`, {
      x: xPos,
      y: yPos,
      w: width,
      h: stageHeight - 0.1,
      fontSize: 14,
      bold: true,
      color: 'ffffff',
      align: 'center',
      valign: 'middle',
      fontFace: 'Arial',
    })
  })
}

function addImageLeftSlide(slide: PptxGenJS.Slide, content: ImageLeftSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Left image placeholder
  slide.addShape('roundRect', {
    x: 0.5,
    y: 1.5,
    w: 4,
    h: 3,
    fill: { color: colors.surface },
    line: { color: colors.accent, width: 2 },
  })

  slide.addText(content.imageCaption || 'Image', {
    x: 0.5,
    y: 2.7,
    w: 4,
    h: 0.5,
    fontSize: 14,
    color: colors.textMuted,
    align: 'center',
    fontFace: 'Arial',
  })

  // Right content
  const bullets = (content.bullets || []).slice(0, 5).map(bullet => ({
    text: bullet,
    options: {
      bullet: { type: 'bullet' as const, color: colors.accent },
      color: colors.text,
      fontSize: 18,
      fontFace: 'Arial',
      paraSpaceAfter: 12,
    },
  }))

  slide.addText(bullets, {
    x: 4.8,
    y: 1.5,
    w: 4.5,
    h: 3,
    valign: 'top',
  })
}

function addImageRightSlide(slide: PptxGenJS.Slide, content: ImageRightSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  // Left content
  const bullets = (content.bullets || []).slice(0, 5).map(bullet => ({
    text: bullet,
    options: {
      bullet: { type: 'bullet' as const, color: colors.accent },
      color: colors.text,
      fontSize: 18,
      fontFace: 'Arial',
      paraSpaceAfter: 12,
    },
  }))

  slide.addText(bullets, {
    x: 0.5,
    y: 1.5,
    w: 4.5,
    h: 3,
    valign: 'top',
  })

  // Right image placeholder
  slide.addShape('roundRect', {
    x: 5.5,
    y: 1.5,
    w: 4,
    h: 3,
    fill: { color: colors.surface },
    line: { color: colors.accent, width: 2 },
  })

  slide.addText(content.imageCaption || 'Image', {
    x: 5.5,
    y: 2.7,
    w: 4,
    h: 0.5,
    fontSize: 14,
    color: colors.textMuted,
    align: 'center',
    fontFace: 'Arial',
  })
}

// ============================================================================
// CHART SLIDES
// ============================================================================

function addBarChartSlide(slide: PptxGenJS.Slide, content: BarChartSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const chartData = [{
    name: 'Data',
    labels: (content.data || []).map(d => d.label),
    values: (content.data || []).map(d => d.value),
  }]

  slide.addChart('bar', chartData, {
    x: 0.5,
    y: 1.4,
    w: 9,
    h: 3.5,
    showLegend: false,
    showValue: true,
    valAxisMaxVal: undefined,
    chartColors: colors.chartColors,
    barGapWidthPct: 40,
    valAxisLabelColor: colors.textMuted,
    catAxisLabelColor: colors.textMuted,
    valAxisLabelFontSize: 10,
    catAxisLabelFontSize: 11,
    dataLabelColor: colors.text,
    dataLabelFontSize: 12,
    dataLabelFontBold: true,
  })
}

function addPieChartSlide(slide: PptxGenJS.Slide, content: PieChartSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const chartData = [{
    name: 'Data',
    labels: (content.data || []).map(d => d.label),
    values: (content.data || []).map(d => d.value),
  }]

  slide.addChart('pie', chartData, {
    x: 1.5,
    y: 1.4,
    w: 7,
    h: 3.5,
    showLegend: true,
    legendPos: 'r',
    showPercent: true,
    chartColors: colors.chartColors,
    dataBorder: { pt: 1, color: colors.background[0] },
    showLeaderLines: true,
  })
}

function addLineChartSlide(slide: PptxGenJS.Slide, content: LineChartSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const chartData = [{
    name: 'Trend',
    labels: (content.data || []).map(d => d.label),
    values: (content.data || []).map(d => d.value),
  }]

  slide.addChart('line', chartData, {
    x: 0.5,
    y: 1.4,
    w: 9,
    h: 3.5,
    showLegend: false,
    showValue: true,
    lineSize: 3,
    lineSmooth: true,
    chartColors: [colors.accent],
    valAxisLabelColor: colors.textMuted,
    catAxisLabelColor: colors.textMuted,
    valAxisLabelFontSize: 10,
    catAxisLabelFontSize: 11,
    dataLabelColor: colors.text,
    dataLabelFontSize: 10,
  })
}

function addTableSlide(slide: PptxGenJS.Slide, content: TableSlide, colors: ColorPalette) {
  addSlideTitle(slide, content.title, colors)

  const headers = content.headers || []
  const rows = content.rows || []

  // Build table data with header row
  const tableData = [
    headers.map(h => ({ text: h, options: { bold: true, fill: { color: colors.primary }, color: colors.text } })),
    ...rows.map((row, idx) =>
      row.map(cell => ({
        text: cell,
        options: {
          fill: { color: idx % 2 === 0 ? colors.surface : colors.background[1] },
          color: colors.text
        }
      }))
    )
  ]

  slide.addTable(tableData, {
    x: 0.5,
    y: 1.4,
    w: 9,
    colW: headers.length > 0 ? 9 / headers.length : 3,
    fontSize: 14,
    fontFace: 'Arial',
    border: { pt: 0.5, color: colors.surface },
    align: 'center',
    valign: 'middle',
  })
}

// ============================================================================
// AI SYSTEM PROMPT - COMPREHENSIVE
// ============================================================================

const STYLE_INSTRUCTIONS: Record<string, string> = {
  professional: `STYLE: Professional/Corporate
- Use formal, business-appropriate language
- Focus on data, metrics, and outcomes
- Clear hierarchy and logical structure
- Conservative, trustworthy tone`,

  creative: `STYLE: Creative/Dynamic
- Use engaging, bold language with impact
- Include metaphors and vivid descriptions
- Varied layouts to maintain interest
- Energetic, inspiring tone`,

  minimal: `STYLE: Minimal/Clean
- Extremely concise text (fewer words)
- Maximum white space and simplicity
- One focal point per slide
- Calm, sophisticated tone`,

  '3d-modern': `STYLE: Modern/Tech-Forward
- Contemporary, innovative language
- Focus on future trends and technology
- Use statistics and forward-looking statements
- Dynamic, cutting-edge tone`,

  interactive: `STYLE: Interactive/Engaging
- Conversational, approachable tone
- Include questions and prompts
- Action-oriented content with clear CTAs
- Warm, inviting tone`
}

// Sector-specific instructions
const SECTOR_INSTRUCTIONS: Record<string, string> = {
  tech: `SECTOR: Technology & IT
- Use technical terminology appropriately
- Include real tech metrics (MAU, DAU, ARR, MRR, churn rate)
- Reference actual tech companies and products
- Focus on scalability, innovation, disruption
- Include funding rounds, valuations for startups`,

  healthcare: `SECTOR: Healthcare
- Use proper medical terminology
- Include real clinical statistics (efficacy, p-values, CI)
- Reference actual medical studies and journals
- Follow HIPAA and regulatory considerations
- Focus on patient outcomes and safety`,

  finance: `SECTOR: Finance & Business
- Use financial metrics (ROI, EBITDA, P/E, market cap)
- Include real market data and trends
- Reference actual financial indices (S&P 500, NASDAQ)
- Focus on risk management and compliance
- Include regulatory considerations`,

  education: `SECTOR: Education & Training
- Use learning-focused terminology
- Include Bloom's taxonomy for objectives
- Reference actual educational standards
- Focus on learning outcomes and assessment
- Include engagement and retention metrics`,

  marketing: `SECTOR: Marketing
- Use marketing metrics (CTR, CPM, CPC, ROAS, CAC, LTV)
- Include real campaign benchmarks
- Reference actual platforms (Meta, Google, TikTok)
- Focus on conversion and engagement
- Include audience demographics`,

  'real-estate': `SECTOR: Real Estate
- Use real estate terminology (cap rate, NOI, GRM)
- Include actual market comparisons
- Reference real location data and school ratings
- Focus on property features and investment potential
- Include neighborhood demographics`,

  legal: `SECTOR: Legal
- Use proper legal terminology and citations
- Reference actual case law and statutes
- Follow legal formatting standards
- Focus on precedent and arguments
- Include risk assessment`,

  manufacturing: `SECTOR: Manufacturing
- Use operational metrics (OEE, cycle time, defect rate)
- Reference Six Sigma and Lean methodologies
- Include real industry benchmarks
- Focus on efficiency and quality
- Include safety metrics (LTI, TRIR)`
}

export function getSystemPrompt(style: string = 'professional', sector?: string, webData?: string, audience?: string, purpose?: string): string {
  // Simplified, focused prompt for better JSON generation
  const webDataSection = webData ? `\nUSE THIS REAL DATA:\n${webData.substring(0, 1500)}\n` : ''

  // Build a simple, clean prompt
  return `You are a presentation generator. Output ONLY valid JSON.

${webDataSection}
TASK: Create a presentation JSON with real, specific content. No placeholders.

JSON SCHEMA:
{
  "title": "string",
  "slides": [array of slide objects]
}

SLIDE LAYOUTS (pick appropriate ones):

1. Title: {"layout":"title","title":"Main Title","subtitle":"Tagline"}
2. Agenda: {"layout":"agenda","title":"Agenda","items":["Item 1","Item 2"]}
3. Content: {"layout":"content","title":"Title","bullets":["Point 1","Point 2"]}
4. Stats: {"layout":"stats","title":"Metrics","stats":[{"value":"85%","label":"Satisfaction"}]}
5. Chart Bar: {"layout":"chart-bar","title":"Sales","data":[{"label":"Q1","value":150},{"label":"Q2","value":200}]}
6. Chart Pie: {"layout":"chart-pie","title":"Share","data":[{"label":"A","value":45},{"label":"B","value":55}]}
7. Timeline: {"layout":"timeline","title":"Journey","events":[{"year":"2023","text":"Event"}]}
8. Comparison: {"layout":"comparison","title":"Compare","left":{"heading":"Before","points":["Old"]},"right":{"heading":"After","points":["New"]}}
9. Process: {"layout":"process","title":"Process","steps":[{"title":"Step 1","description":"Do this"}]}
10. Two-Column: {"layout":"two-column","title":"Title","leftColumn":["Left 1"],"rightColumn":["Right 1"]}
11. Quote: {"layout":"quote","title":"Quote","quote":"Text here","author":"Name"}
12. Conclusion: {"layout":"conclusion","title":"Takeaways","bullets":["Key point 1"]}
13. KPI Dashboard: {"layout":"kpi-dashboard","title":"KPIs","kpis":[{"label":"Revenue","value":"$2M","change":"12%","positive":true}]}
14. Team: {"layout":"team","title":"Team","members":[{"name":"John","role":"CEO"}]}
15. SWOT: {"layout":"swot","title":"Analysis","strengths":["S1"],"weaknesses":["W1"],"opportunities":["O1"],"threats":["T1"]}
16. Funnel: {"layout":"funnel","title":"Funnel","stages":[{"name":"Leads","value":"1000"}]}
17. Contact: {"layout":"contact","title":"Contact","email":"a@b.com","phone":"123-456"}
18. Pricing: {"layout":"pricing","title":"Plans","plans":[{"name":"Basic","price":"$9","features":["F1"]}]}

RULES:
- Start with "title" layout
- Use 4-6 different layouts for variety
- End with "conclusion" or "contact"
- Include 1-2 chart slides with NUMERIC values
- Keep bullets short (under 10 words)
- Max 4 bullets per slide
- Use real numbers, not "X%" placeholders
${audience ? `- Target audience: ${audience}` : ''}
${purpose ? `- Purpose: ${purpose}` : ''}
${sector ? `- Sector: ${sector}` : ''}
${style ? `- Style: ${style}` : ''}

IMPORTANT: Return ONLY the JSON object. No markdown code blocks. No explanations before or after.`
}

// Legacy export for backward compatibility
export const PPT_SYSTEM_PROMPT = getSystemPrompt('professional')

// ============================================================================
// PARSE AI RESPONSE - ROBUST ERROR RECOVERY
// ============================================================================

/**
 * Attempts to repair common JSON syntax errors
 */
function repairJSON(jsonStr: string): string {
  let repaired = jsonStr

  // Remove any leading/trailing whitespace and BOM
  repaired = repaired.replace(/^\uFEFF/, '').trim()

  // Remove markdown code blocks
  repaired = repaired.replace(/```json\s*/gi, '').replace(/```\s*/gi, '')

  // Remove any text before the first {
  const firstBrace = repaired.indexOf('{')
  if (firstBrace > 0) {
    repaired = repaired.substring(firstBrace)
  }

  // Remove any text after the last }
  const lastBrace = repaired.lastIndexOf('}')
  if (lastBrace !== -1 && lastBrace < repaired.length - 1) {
    repaired = repaired.substring(0, lastBrace + 1)
  }

  // Fix trailing commas before ] or }
  repaired = repaired.replace(/,(\s*[\]}])/g, '$1')

  // Fix missing commas between objects/arrays
  repaired = repaired.replace(/}(\s*){/g, '},{')
  repaired = repaired.replace(/](\s*)\[/g, '],[')
  repaired = repaired.replace(/"(\s*)"/g, '","')

  // Fix single quotes to double quotes (common LLM error)
  repaired = repaired.replace(/'/g, '"')

  // Fix unquoted property names
  repaired = repaired.replace(/(\{|\,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":')

  // Fix escaped newlines in strings
  repaired = repaired.replace(/\n/g, '\\n')
  repaired = repaired.replace(/\r/g, '\\r')
  repaired = repaired.replace(/\t/g, '\\t')

  // Fix unescaped quotes in strings (tricky but common)
  // This is a heuristic: look for " in middle of string values
  repaired = repaired.replace(/:(\s*)"([^"]*)"([^",}\]]*)"([^"]*)"(\s*[,}\]])/g, ':"$2\'$3\'$4"$5')

  return repaired
}

/**
 * Try multiple JSON parsing strategies
 */
function tryParseJSON(response: string): any | null {
  const strategies = [
    // Strategy 1: Direct parse after basic cleanup
    () => {
      const cleaned = response.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim()
      return JSON.parse(cleaned)
    },
    // Strategy 2: Extract JSON object
    () => {
      const match = response.match(/\{[\s\S]*\}/)
      if (!match) throw new Error('No JSON object found')
      return JSON.parse(match[0])
    },
    // Strategy 3: Repair then parse
    () => {
      const repaired = repairJSON(response)
      return JSON.parse(repaired)
    },
    // Strategy 4: More aggressive repair
    () => {
      let repaired = repairJSON(response)
      // Remove control characters
      repaired = repaired.replace(/[\x00-\x1F\x7F]/g, ' ')
      // Normalize whitespace
      repaired = repaired.replace(/\s+/g, ' ')
      return JSON.parse(repaired)
    },
    // Strategy 5: Extract slides array manually
    () => {
      const titleMatch = response.match(/"title"\s*:\s*"([^"]+)"/)
      const slidesMatch = response.match(/"slides"\s*:\s*\[([\s\S]*)\]/)
      if (!titleMatch || !slidesMatch) throw new Error('Cannot extract structure')

      // Try to parse individual slides
      const slidesStr = slidesMatch[1]
      const slides: any[] = []
      const slideMatches = slidesStr.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g)

      if (slideMatches) {
        for (const slideStr of slideMatches) {
          try {
            slides.push(JSON.parse(repairJSON(slideStr)))
          } catch {
            // Skip unparseable slides
          }
        }
      }

      return {
        title: titleMatch[1],
        slides
      }
    }
  ]

  for (let i = 0; i < strategies.length; i++) {
    try {
      const result = strategies[i]()
      if (result && typeof result === 'object') {
        console.log(`[PPT Parser] Strategy ${i + 1} succeeded`)
        return result
      }
    } catch (err) {
      // Continue to next strategy
    }
  }

  return null
}

/**
 * Normalize a single slide ensuring all required fields exist
 */
function normalizeSlide(slide: any): any {
  if (!slide || typeof slide !== 'object') return null

  // Ensure layout exists
  if (!slide.layout) {
    if (slide.bullets) slide.layout = 'content'
    else if (slide.items) slide.layout = 'agenda'
    else if (slide.stats) slide.layout = 'stats'
    else if (slide.data) slide.layout = 'chart-bar'
    else slide.layout = 'content'
  }

  // Ensure title exists
  if (!slide.title) {
    slide.title = 'Slide'
  }

  // Normalize by layout type
  const layout = slide.layout

  switch (layout) {
    case 'title':
      slide.subtitle = slide.subtitle || ''
      break
    case 'content':
    case 'conclusion':
      slide.bullets = Array.isArray(slide.bullets) ? slide.bullets : []
      break
    case 'agenda':
      slide.items = Array.isArray(slide.items) ? slide.items : []
      break
    case 'two-column':
      slide.leftColumn = Array.isArray(slide.leftColumn) ? slide.leftColumn : []
      slide.rightColumn = Array.isArray(slide.rightColumn) ? slide.rightColumn : []
      break
    case 'timeline':
      slide.events = Array.isArray(slide.events) ? slide.events : []
      // Ensure events have required fields
      slide.events = slide.events.map((e: any) => ({
        year: e?.year || e?.date || 'TBD',
        text: e?.text || e?.description || ''
      }))
      break
    case 'stats':
      slide.stats = Array.isArray(slide.stats) ? slide.stats : []
      // Ensure stats have required fields
      slide.stats = slide.stats.map((s: any) => ({
        value: String(s?.value || '0'),
        label: s?.label || s?.name || 'Metric'
      }))
      break
    case 'quote':
      slide.quote = slide.quote || ''
      slide.author = slide.author || 'Unknown'
      break
    case 'comparison':
      slide.left = slide.left || { heading: 'Option A', points: [] }
      slide.right = slide.right || { heading: 'Option B', points: [] }
      slide.left.points = Array.isArray(slide.left.points) ? slide.left.points : []
      slide.right.points = Array.isArray(slide.right.points) ? slide.right.points : []
      break
    case 'chart-bar':
    case 'chart-pie':
    case 'chart-line':
      slide.data = Array.isArray(slide.data) ? slide.data : []
      // Ensure chart data has numeric values
      slide.data = slide.data.map((d: any) => ({
        label: d?.label || d?.name || 'Item',
        value: typeof d?.value === 'number' ? d.value : parseFloat(String(d?.value || '0').replace(/[^0-9.-]/g, '')) || 0
      }))
      // Generate sample data if empty
      if (slide.data.length === 0) {
        slide.data = [
          { label: 'Category A', value: 35 },
          { label: 'Category B', value: 28 },
          { label: 'Category C', value: 22 },
          { label: 'Category D', value: 15 }
        ]
      }
      break
    case 'table':
      slide.headers = Array.isArray(slide.headers) ? slide.headers : []
      slide.rows = Array.isArray(slide.rows) ? slide.rows : []
      break
    case 'process':
      slide.steps = Array.isArray(slide.steps) ? slide.steps : []
      slide.steps = slide.steps.map((s: any) => ({
        title: s?.title || s?.name || 'Step',
        description: s?.description || s?.text || ''
      }))
      break
    case 'swot':
      slide.strengths = Array.isArray(slide.strengths) ? slide.strengths : []
      slide.weaknesses = Array.isArray(slide.weaknesses) ? slide.weaknesses : []
      slide.opportunities = Array.isArray(slide.opportunities) ? slide.opportunities : []
      slide.threats = Array.isArray(slide.threats) ? slide.threats : []
      break
    case 'team':
      slide.members = Array.isArray(slide.members) ? slide.members : []
      slide.members = slide.members.map((m: any) => ({
        name: m?.name || 'Team Member',
        role: m?.role || m?.title || 'Role',
        bio: m?.bio || ''
      }))
      break
    case 'pricing':
      slide.plans = Array.isArray(slide.plans) ? slide.plans : []
      slide.plans = slide.plans.map((p: any) => ({
        name: p?.name || 'Plan',
        price: p?.price || '$0',
        features: Array.isArray(p?.features) ? p.features : [],
        highlighted: Boolean(p?.highlighted)
      }))
      break
    case 'contact':
      // All fields optional
      break
    case 'kpi-dashboard':
      slide.kpis = Array.isArray(slide.kpis) ? slide.kpis : []
      slide.kpis = slide.kpis.map((k: any) => ({
        label: k?.label || k?.name || 'KPI',
        value: String(k?.value || '0'),
        change: k?.change || undefined,
        positive: k?.positive !== false
      }))
      break
    case 'funnel':
      slide.stages = Array.isArray(slide.stages) ? slide.stages : []
      slide.stages = slide.stages.map((s: any) => ({
        name: s?.name || s?.label || 'Stage',
        value: String(s?.value || '0'),
        percentage: s?.percentage
      }))
      break
    case 'image-left':
    case 'image-right':
      slide.bullets = Array.isArray(slide.bullets) ? slide.bullets : []
      slide.imageCaption = slide.imageCaption || 'Image'
      break
    case 'image':
      slide.caption = slide.caption || ''
      break
  }

  return slide
}

export function parseAIResponse(response: string): PresentationData | null {
  console.log('[PPT Parser] Parsing response of length:', response.length)

  // Try to parse JSON
  const data = tryParseJSON(response)

  if (!data) {
    console.error('[PPT Parser] All parsing strategies failed')
    console.error('[PPT Parser] Raw response preview:', response.substring(0, 500))
    return null
  }

  // Validate structure
  if (!data.title && !data.slides) {
    console.error('[PPT Parser] Invalid structure - missing title and slides')
    return null
  }

  // Ensure title exists
  if (!data.title) {
    data.title = 'AI Generated Presentation'
  }

  // Ensure slides array exists
  if (!Array.isArray(data.slides)) {
    data.slides = []
  }

  // Normalize and filter slides
  data.slides = data.slides
    .map(normalizeSlide)
    .filter((slide: any) => slide !== null && slide.title)

  // If no valid slides, return null
  if (data.slides.length === 0) {
    console.error('[PPT Parser] No valid slides found')
    return null
  }

  console.log(`[PPT Parser] Successfully parsed ${data.slides.length} slides`)
  return data as PresentationData
}
