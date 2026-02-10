import { NextRequest, NextResponse } from 'next/server'

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'

// Vision model priority list (supports various naming conventions)
// Note: moondream is prioritized for lower memory systems, minicpm-v for quality
const VISION_MODELS = [
  'moondream',      // Lightweight 1B model - best for low memory
  'minicpm-v',      // High quality, 7B params
  'qwen2.5vl',      // Qwen vision (no hyphen)
  'qwen2.5-vl',     // Qwen vision (with hyphen)
  'qwen2-vl',       // Older Qwen vision
  'llava',          // Standard llava
  'bakllava',       // BakLLaVA variant
  'llava-llama3',   // LLaVA with Llama3
]

export async function GET(request: NextRequest) {
  try {
    // Check if Ollama is running
    const response = await fetch(`${OLLAMA_HOST}/api/tags`, {
      signal: AbortSignal.timeout(5000), // 5 second timeout
    })

    if (!response.ok) {
      return NextResponse.json({
        available: false,
        error: 'Ollama service not available',
        models: [],
      })
    }

    const data = await response.json()
    const installedModels = data.models?.map((m: { name: string; size: number }) => ({
      name: m.name,
      size: m.size,
    })) || []

    // Find installed vision models
    const visionModels = installedModels.filter((model: { name: string }) => {
      const modelName = model.name.toLowerCase()
      return VISION_MODELS.some(vm => modelName.includes(vm))
    })

    // Get the recommended model
    let recommendedModel = null
    for (const vmBase of VISION_MODELS) {
      const found = visionModels.find((m: { name: string }) =>
        m.name.toLowerCase().includes(vmBase)
      )
      if (found) {
        recommendedModel = found.name
        break
      }
    }

    return NextResponse.json({
      available: visionModels.length > 0,
      recommendedModel,
      visionModels: visionModels.map((m: { name: string }) => m.name),
      allModels: installedModels.map((m: { name: string }) => m.name),
      installCommand: !recommendedModel ? 'ollama pull llava' : null,
    })
  } catch (error) {
    console.error('Vision check error:', error)
    return NextResponse.json({
      available: false,
      error: error instanceof Error ? error.message : 'Failed to check vision capabilities',
      models: [],
      installCommand: 'ollama pull llava',
    })
  }
}
