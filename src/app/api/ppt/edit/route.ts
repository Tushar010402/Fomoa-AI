import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_DEFAULT_MODEL || 'fomoa2.0:latest'

interface EditCommand {
  action: string
  slideIndex?: number
  field?: string
  value?: string
  newSlide?: Record<string, unknown>
}

// Parse user's natural language edit command
async function parseEditCommand(userMessage: string, currentContent: Record<string, unknown>): Promise<EditCommand | null> {
  try {
    const slides = currentContent.slides as Array<{ layout: string }> || []
    const slideInfo = slides.map((s, i) => `Slide ${i + 1}: ${s.layout}`).join(', ')

    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a presentation editing assistant. Parse the user's request into a structured edit command.

Current presentation has ${slides.length} slides: ${slideInfo}

Return ONLY valid JSON in this exact format:
{
  "action": "update_title" | "update_slide" | "add_slide" | "delete_slide" | "reorder_slides" | "update_style" | "update_bullets" | "update_chart_data" | "add_team_member" | "update_pricing" | "update_swot" | "update_kpis" | "add_process_step" | "unknown",
  "slideIndex": <0-based index if applicable>,
  "field": "<field to update: title, subtitle, bullets, data, members, plans, etc>",
  "value": "<new value as string or JSON string for complex values>",
  "newSlide": <slide object if adding new slide>
}

Examples:
- "Change slide 3 title to Introduction" -> {"action":"update_title","slideIndex":2,"value":"Introduction"}
- "Update slide 1 subtitle to Welcome" -> {"action":"update_slide","slideIndex":0,"field":"subtitle","value":"Welcome"}
- "Add more points to slide 2" -> {"action":"update_bullets","slideIndex":1,"field":"bullets"}
- "Delete slide 4" -> {"action":"delete_slide","slideIndex":3}
- "Add a conclusion slide" -> {"action":"add_slide","newSlide":{"layout":"conclusion","title":"Conclusion"}}
- "Move slide 2 to position 4" -> {"action":"reorder_slides","slideIndex":1,"value":"3"}
- "Add a team slide" -> {"action":"add_slide","newSlide":{"layout":"team","title":"Our Team","members":[{"name":"John Doe","role":"CEO"},{"name":"Jane Smith","role":"CTO"}]}}
- "Add a SWOT slide" -> {"action":"add_slide","newSlide":{"layout":"swot","title":"SWOT Analysis","strengths":["Strong brand"],"weaknesses":["Limited reach"],"opportunities":["New markets"],"threats":["Competition"]}}
- "Add a pricing slide" -> {"action":"add_slide","newSlide":{"layout":"pricing","title":"Pricing Plans","plans":[{"name":"Basic","price":"$9/mo","features":["Feature 1","Feature 2"]},{"name":"Pro","price":"$29/mo","features":["All Basic","Priority support"],"highlighted":true}]}}
- "Add team member to slide 5" -> {"action":"add_team_member","slideIndex":4,"value":""}
- "Update chart data on slide 3" -> {"action":"update_chart_data","slideIndex":2}
- "Add a process slide" -> {"action":"add_slide","newSlide":{"layout":"process","title":"Our Process","steps":[{"title":"Step 1","description":"First step"}]}}
- "Add a timeline slide" -> {"action":"add_slide","newSlide":{"layout":"timeline","title":"Our Journey","events":[{"year":"2020","text":"Founded"},{"year":"2023","text":"10K users"}]}}
- "Add a pie chart slide" -> {"action":"add_slide","newSlide":{"layout":"chart-pie","title":"Market Share","data":[{"label":"Product A","value":40},{"label":"Product B","value":30},{"label":"Others","value":30}]}}
- "Add a bar chart slide" -> {"action":"add_slide","newSlide":{"layout":"chart-bar","title":"Sales by Region","data":[{"label":"North","value":150},{"label":"South","value":120}]}}
- "Add contact slide" -> {"action":"add_slide","newSlide":{"layout":"contact","title":"Contact Us","email":"hello@company.com","phone":"+1-555-0123","website":"www.company.com"}}
- "Add KPI dashboard" -> {"action":"add_slide","newSlide":{"layout":"kpi-dashboard","title":"Key Metrics","kpis":[{"label":"Revenue","value":"$2.5M","change":"12%","positive":true}]}}

Return ONLY the JSON object, no markdown or explanation.`
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        stream: false,
        options: { temperature: 0.1, num_predict: 800 }
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.message?.content || ''

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Parse edit command error:', error)
    return null
  }
}

// Generate new content for a slide update
async function generateSlideContent(
  action: string,
  currentSlide: Record<string, unknown>,
  instruction: string,
  presentationTopic: string
): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a presentation content generator. The presentation topic is: "${presentationTopic}"

Current slide content:
${JSON.stringify(currentSlide, null, 2)}

Generate updated content based on the user's instruction. Return ONLY valid JSON matching the slide format.
Maintain the same layout type unless specifically asked to change it.

Common slide fields:
- layout: string (title, content, stats, quote, comparison, timeline, etc.)
- title: string
- subtitle: string (optional)
- bullets: string[] (for content slides)
- stats: [{value: string, label: string}] (for stats slides)
- quote, author: string (for quote slides)
- events: [{year: string, text: string}] (for timeline)

Return ONLY the JSON object for the updated slide.`
          },
          {
            role: 'user',
            content: instruction
          }
        ],
        stream: false,
        options: { temperature: 0.5, num_predict: 1000 }
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.message?.content || ''

    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Generate slide content error:', error)
    return null
  }
}

// Generate a new slide
async function generateNewSlide(
  instruction: string,
  presentationTopic: string,
  existingSlides: unknown[]
): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a presentation content generator. Create a new slide for a presentation about: "${presentationTopic}"

Existing slides: ${existingSlides.length}

Available layouts and their JSON formats:

Basic:
- Content: {"layout":"content","title":"Key Points","bullets":["Point 1","Point 2","Point 3"]}
- Stats: {"layout":"stats","title":"Key Metrics","stats":[{"value":"85%","label":"Success Rate"},{"value":"2M+","label":"Users"}]}
- Quote: {"layout":"quote","title":"Expert Opinion","quote":"The quote text","author":"Author Name"}
- Conclusion: {"layout":"conclusion","title":"Key Takeaways","bullets":["Takeaway 1","Takeaway 2"]}
- Two-column: {"layout":"two-column","title":"Comparison","leftColumn":["Point 1","Point 2"],"rightColumn":["Point 1","Point 2"]}

Charts:
- Bar chart: {"layout":"chart-bar","title":"Sales by Region","data":[{"label":"North","value":150},{"label":"South","value":120},{"label":"East","value":90}]}
- Pie chart: {"layout":"chart-pie","title":"Market Share","data":[{"label":"Product A","value":45},{"label":"Product B","value":30},{"label":"Others","value":25}]}
- Line chart: {"layout":"chart-line","title":"Growth Trend","data":[{"label":"Q1","value":100},{"label":"Q2","value":150},{"label":"Q3","value":200}]}

Strategic:
- Timeline: {"layout":"timeline","title":"Our Journey","events":[{"year":"2020","text":"Company founded"},{"year":"2022","text":"Series A funding"},{"year":"2024","text":"10K customers"}]}
- Process: {"layout":"process","title":"Our Process","steps":[{"title":"Research","description":"Understand needs"},{"title":"Design","description":"Create solution"},{"title":"Deliver","description":"Launch product"}]}
- SWOT: {"layout":"swot","title":"SWOT Analysis","strengths":["Strong brand","Expert team"],"weaknesses":["Limited reach"],"opportunities":["New markets","Partnerships"],"threats":["Competition","Market changes"]}
- Comparison: {"layout":"comparison","title":"Before vs After","left":{"heading":"Before","points":["Manual process","Errors","Slow"]},"right":{"heading":"After","points":["Automated","Accurate","Fast"]}}

Business:
- Team: {"layout":"team","title":"Our Team","members":[{"name":"John Doe","role":"CEO","bio":"15 years experience"},{"name":"Jane Smith","role":"CTO","bio":"Ex-Google engineer"}]}
- Pricing: {"layout":"pricing","title":"Pricing Plans","plans":[{"name":"Starter","price":"$9/mo","features":["5 users","10GB storage"]},{"name":"Pro","price":"$29/mo","features":["25 users","100GB storage","Priority support"],"highlighted":true},{"name":"Enterprise","price":"Custom","features":["Unlimited users","Custom features"]}]}
- Contact: {"layout":"contact","title":"Get in Touch","email":"hello@company.com","phone":"+1-555-0123","website":"www.company.com","address":"123 Main St, City"}
- KPI Dashboard: {"layout":"kpi-dashboard","title":"Key Metrics","kpis":[{"label":"Revenue","value":"$2.5M","change":"12%","positive":true},{"label":"Users","value":"50K","change":"25%","positive":true},{"label":"Churn","value":"2.1%","change":"0.5%","positive":false}]}
- Funnel: {"layout":"funnel","title":"Sales Funnel","stages":[{"name":"Leads","value":"10,000"},{"name":"Qualified","value":"2,500"},{"name":"Proposals","value":"500"},{"name":"Closed","value":"100"}]}

Generate content specific to the topic. Use real-looking data. Return ONLY the JSON object.`
          },
          {
            role: 'user',
            content: instruction
          }
        ],
        stream: false,
        options: { temperature: 0.6, num_predict: 1000 }
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.message?.content || ''

    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Generate new slide error:', error)
    return null
  }
}

// POST /api/ppt/edit - Process edit command
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { presentationId, message, content } = body

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Get presentation content - either from database or passed directly
    let presentationContent: Record<string, unknown>
    let presentation = null

    if (presentationId) {
      presentation = await prisma.presentation.findFirst({
        where: { id: presentationId, userId: user.id }
      })

      if (!presentation) {
        return NextResponse.json({ error: 'Presentation not found' }, { status: 404 })
      }

      presentationContent = typeof presentation.content === 'string'
        ? JSON.parse(presentation.content)
        : presentation.content as Record<string, unknown>
    } else if (content) {
      presentationContent = content
    } else {
      return NextResponse.json({ error: 'Presentation ID or content is required' }, { status: 400 })
    }

    // Parse the edit command
    const command = await parseEditCommand(message, presentationContent)

    if (!command || command.action === 'unknown') {
      return NextResponse.json({
        success: false,
        message: "I couldn't understand that command. Try something like:\n• \"Change slide 2 title to...\"\n• \"Add more bullet points to slide 3\"\n• \"Delete slide 4\"\n• \"Add a conclusion slide\"",
        content: presentationContent
      })
    }

    const slides = presentationContent.slides as Record<string, unknown>[]
    const topic = (presentationContent.title as string) || 'Presentation'
    let responseMessage = ''

    switch (command.action) {
      case 'update_title':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          slides[command.slideIndex].title = command.value
          responseMessage = `Updated slide ${command.slideIndex + 1} title to "${command.value}"`
        }
        break

      case 'update_slide':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length && command.field) {
          if (command.field === 'bullets' && command.value) {
            try {
              slides[command.slideIndex].bullets = JSON.parse(command.value)
            } catch {
              slides[command.slideIndex][command.field] = command.value
            }
          } else {
            slides[command.slideIndex][command.field] = command.value
          }
          responseMessage = `Updated slide ${command.slideIndex + 1} ${command.field}`
        }
        break

      case 'update_bullets':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const updatedSlide = await generateSlideContent(
            'update_bullets',
            slides[command.slideIndex],
            message,
            topic
          )
          if (updatedSlide) {
            slides[command.slideIndex] = { ...slides[command.slideIndex], ...updatedSlide }
            responseMessage = `Enhanced content for slide ${command.slideIndex + 1}`
          }
        }
        break

      case 'add_slide':
        const newSlide = command.newSlide || await generateNewSlide(message, topic, slides)
        if (newSlide) {
          slides.push(newSlide)
          responseMessage = `Added new ${newSlide.layout || 'content'} slide`
        }
        break

      case 'delete_slide':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length && slides.length > 1) {
          slides.splice(command.slideIndex, 1)
          responseMessage = `Deleted slide ${command.slideIndex + 1}`
        } else {
          responseMessage = 'Cannot delete the only slide or invalid slide number'
        }
        break

      case 'reorder_slides':
        if (command.slideIndex !== undefined && command.value) {
          const newIndex = parseInt(command.value)
          if (!isNaN(newIndex) && newIndex >= 0 && newIndex < slides.length) {
            const [movedSlide] = slides.splice(command.slideIndex, 1)
            slides.splice(newIndex, 0, movedSlide)
            responseMessage = `Moved slide from position ${command.slideIndex + 1} to ${newIndex + 1}`
          }
        }
        break

      case 'update_style':
        presentationContent.style = command.value
        responseMessage = `Updated presentation style to ${command.value}`
        break

      case 'update_chart_data':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const chartSlide = slides[command.slideIndex]
          if (chartSlide.layout && ['chart-bar', 'chart-pie', 'chart-line'].includes(chartSlide.layout as string)) {
            const updatedChart = await generateSlideContent(
              'update_chart_data',
              chartSlide,
              message,
              topic
            )
            if (updatedChart) {
              slides[command.slideIndex] = { ...chartSlide, ...updatedChart }
              responseMessage = `Updated chart data on slide ${command.slideIndex + 1}`
            }
          } else {
            responseMessage = `Slide ${command.slideIndex + 1} is not a chart slide`
          }
        }
        break

      case 'add_team_member':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const teamSlide = slides[command.slideIndex]
          if (teamSlide.layout === 'team') {
            const newMember = await generateSlideContent(
              'add_team_member',
              teamSlide,
              message,
              topic
            )
            if (newMember && newMember.members) {
              teamSlide.members = newMember.members
              responseMessage = `Added team member to slide ${command.slideIndex + 1}`
            }
          } else {
            responseMessage = `Slide ${command.slideIndex + 1} is not a team slide`
          }
        }
        break

      case 'update_pricing':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const pricingSlide = slides[command.slideIndex]
          if (pricingSlide.layout === 'pricing') {
            const updatedPricing = await generateSlideContent(
              'update_pricing',
              pricingSlide,
              message,
              topic
            )
            if (updatedPricing) {
              slides[command.slideIndex] = { ...pricingSlide, ...updatedPricing }
              responseMessage = `Updated pricing on slide ${command.slideIndex + 1}`
            }
          } else {
            responseMessage = `Slide ${command.slideIndex + 1} is not a pricing slide`
          }
        }
        break

      case 'update_swot':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const swotSlide = slides[command.slideIndex]
          if (swotSlide.layout === 'swot') {
            const updatedSwot = await generateSlideContent(
              'update_swot',
              swotSlide,
              message,
              topic
            )
            if (updatedSwot) {
              slides[command.slideIndex] = { ...swotSlide, ...updatedSwot }
              responseMessage = `Updated SWOT analysis on slide ${command.slideIndex + 1}`
            }
          } else {
            responseMessage = `Slide ${command.slideIndex + 1} is not a SWOT slide`
          }
        }
        break

      case 'update_kpis':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const kpiSlide = slides[command.slideIndex]
          if (kpiSlide.layout === 'kpi-dashboard') {
            const updatedKpis = await generateSlideContent(
              'update_kpis',
              kpiSlide,
              message,
              topic
            )
            if (updatedKpis) {
              slides[command.slideIndex] = { ...kpiSlide, ...updatedKpis }
              responseMessage = `Updated KPIs on slide ${command.slideIndex + 1}`
            }
          } else {
            responseMessage = `Slide ${command.slideIndex + 1} is not a KPI dashboard slide`
          }
        }
        break

      case 'add_process_step':
        if (command.slideIndex !== undefined && command.slideIndex < slides.length) {
          const processSlide = slides[command.slideIndex]
          if (processSlide.layout === 'process') {
            const updatedProcess = await generateSlideContent(
              'add_process_step',
              processSlide,
              message,
              topic
            )
            if (updatedProcess && updatedProcess.steps) {
              processSlide.steps = updatedProcess.steps
              responseMessage = `Added step to process on slide ${command.slideIndex + 1}`
            }
          } else {
            responseMessage = `Slide ${command.slideIndex + 1} is not a process slide`
          }
        }
        break

      default:
        responseMessage = "I couldn't process that command"
    }

    // Update in database if we have a presentation ID
    if (presentationId && presentation) {
      await prisma.presentation.update({
        where: { id: presentationId },
        data: {
          content: JSON.stringify(presentationContent),
          slideCount: slides.length
        }
      })

      // Save the message to history
      await prisma.presentationMessage.create({
        data: {
          presentationId,
          role: 'user',
          content: message,
          action: command.action,
          slideIndex: command.slideIndex
        }
      })

      await prisma.presentationMessage.create({
        data: {
          presentationId,
          role: 'assistant',
          content: responseMessage,
          action: command.action,
          slideIndex: command.slideIndex
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: responseMessage,
      action: command.action,
      slideIndex: command.slideIndex,
      content: presentationContent
    })
  } catch (error) {
    console.error('PPT edit error:', error)
    return NextResponse.json({ error: 'Failed to process edit' }, { status: 500 })
  }
}
