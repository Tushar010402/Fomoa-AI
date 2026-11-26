const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434'

export interface OllamaMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  images?: string[] // base64 encoded images
}

export interface OllamaGenerateRequest {
  model: string
  prompt: string
  images?: string[]
  stream?: boolean
  options?: {
    temperature?: number
    top_p?: number
    num_predict?: number
  }
}

export interface OllamaChatRequest {
  model: string
  messages: OllamaMessage[]
  stream?: boolean
  options?: {
    temperature?: number
    top_p?: number
    num_predict?: number
  }
}

export interface OllamaModel {
  name: string
  model: string
  size: number
  digest: string
  details: {
    family: string
    parameter_size: string
    quantization_level: string
  }
}

export async function getModels(): Promise<OllamaModel[]> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/tags`)
    if (!response.ok) throw new Error('Failed to fetch models')
    const data = await response.json()
    return data.models || []
  } catch (error) {
    console.error('Error fetching models:', error)
    return []
  }
}

export async function generateCompletion(request: OllamaGenerateRequest) {
  const response = await fetch(`${OLLAMA_HOST}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.statusText}`)
  }

  return response
}

export async function chatCompletion(request: OllamaChatRequest) {
  const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.statusText}`)
  }

  return response
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_HOST}/api/tags`)
    return response.ok
  } catch {
    return false
  }
}

// Model pricing configuration (per million tokens)
export const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'qwen2.5vl:7b': { input: 0.25, output: 0.50 },  // Vision model
  'qwen2.5:7b': { input: 0.15, output: 0.30 },    // Text-only model
  'default': { input: 0.25, output: 0.50 },       // Default pricing
}

// Get pricing for a model
export function getModelPricing(model: string): { input: number; output: number } {
  return MODEL_PRICING[model] || MODEL_PRICING['default']
}

// Estimate tokens (rough approximation: ~4 chars per token for English)
// More accurate estimation considering different content types
export function estimateTokens(text: string): number {
  if (!text) return 0

  // Count words and special characters
  const words = text.split(/\s+/).filter(Boolean).length
  const specialChars = (text.match(/[^\w\s]/g) || []).length

  // Approximate: 1 word ≈ 1.3 tokens, special chars add extra tokens
  const wordTokens = Math.ceil(words * 1.3)
  const charTokens = Math.ceil(specialChars * 0.5)

  // Minimum based on character count
  const charBasedEstimate = Math.ceil(text.length / 4)

  return Math.max(wordTokens + charTokens, charBasedEstimate)
}

// Calculate cost based on tokens with separate input/output pricing
export function calculateCost(
  tokens: number,
  pricePerMillion: number = 0.5
): number {
  return (tokens / 1_000_000) * pricePerMillion
}

// Calculate detailed cost with separate input/output
export function calculateDetailedCost(
  promptTokens: number,
  outputTokens: number,
  model: string = 'qwen2.5vl:7b'
): { inputCost: number; outputCost: number; totalCost: number } {
  const pricing = getModelPricing(model)

  const inputCost = (promptTokens / 1_000_000) * pricing.input
  const outputCost = (outputTokens / 1_000_000) * pricing.output

  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost
  }
}

// Format cost for display
export function formatCost(cost: number): string {
  if (cost < 0.0001) {
    return `$${cost.toFixed(6)}`
  } else if (cost < 0.01) {
    return `$${cost.toFixed(4)}`
  } else {
    return `$${cost.toFixed(2)}`
  }
}

// Format tokens for display
export function formatTokens(tokens: number): string {
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(1)}M`
  } else if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(1)}K`
  }
  return tokens.toString()
}
