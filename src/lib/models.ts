/**
 * Fomoa AI - Model Configuration & Branding
 * Maps internal Ollama models to Fomoa AI branded names
 */

// Internal to External model mapping
export const MODEL_MAPPING: Record<string, string> = {
  'qwen3-vl:latest': 'fomoa-vision-2.0',
  'qwen3-vl': 'fomoa-vision-2.0',
  'qwen2.5vl:7b': 'fomoa-vision-1.5',
  'qwen2.5:7b': 'fomoa-1.5',
  'qwen2.5:3b': 'fomoa-lite',
  'qwen2.5:14b': 'fomoa-pro',
}

// Vibe Coder model (uses vision model internally)
export const VIBE_CODER_MODEL = 'vibe-coder-2.0'
export const VIBE_CODER_INTERNAL = 'fomoa4.0:latest'

// External to Internal model mapping (reverse)
export const INTERNAL_MODEL_MAPPING: Record<string, string> = {
  'fomoa-vision-2.0': 'fomoa4.0:latest',
  'fomoa-vision-1.5': 'fomoa4.0:latest',
  'fomoa-1.5': 'fomoa4.0:latest',
  'fomoa-lite': 'fomoa4.0:latest',
  'fomoa-pro': 'fomoa4.0:latest',
  'vibe-coder-2.0': 'fomoa4.0:latest',
  'vibe-coder-1.5': 'fomoa4.0:latest',
}

// Model metadata for API responses
export const MODEL_INFO: Record<string, ModelInfo> = {
  'fomoa-vision-1.5': {
    id: 'fomoa-vision-1.5',
    object: 'model',
    created: 1704067200,
    owned_by: 'fomoa',
    description: 'Fomoa AI Vision model with image understanding capabilities',
    context_length: 128000,
    capabilities: ['text', 'vision', 'code'],
    pricing: {
      input: 0.25,
      output: 0.50,
    },
  },
  'fomoa-1.5': {
    id: 'fomoa-1.5',
    object: 'model',
    created: 1704067200,
    owned_by: 'fomoa',
    description: 'Fomoa AI base model for general text tasks',
    context_length: 32000,
    capabilities: ['text', 'code'],
    pricing: {
      input: 0.15,
      output: 0.30,
    },
  },
  'vibe-coder-1.5': {
    id: 'vibe-coder-1.5',
    object: 'model',
    created: 1704067200,
    owned_by: 'fomoa',
    description: 'Vibe Coder - AI-powered code generation for web applications',
    context_length: 128000,
    capabilities: ['text', 'code', 'web-development'],
    pricing: {
      input: 0.25,
      output: 0.50,
    },
  },
}

export interface ModelInfo {
  id: string
  object: string
  created: number
  owned_by: string
  description: string
  context_length: number
  capabilities: string[]
  pricing: {
    input: number
    output: number
  }
}

// Convert external model name to internal
export function toInternalModel(externalModel: string): string {
  return INTERNAL_MODEL_MAPPING[externalModel] || externalModel
}

// Convert internal model name to external
export function toExternalModel(internalModel: string): string {
  return MODEL_MAPPING[internalModel] || internalModel
}

// Get model info
export function getModelInfo(modelId: string): ModelInfo | null {
  const externalId = MODEL_MAPPING[modelId] || modelId
  return MODEL_INFO[externalId] || null
}

// Get all available models for API
export function getAvailableModels(): ModelInfo[] {
  return Object.values(MODEL_INFO)
}

// Default model
export const DEFAULT_MODEL = 'fomoa-vision-2.0'
export const DEFAULT_INTERNAL_MODEL = 'fomoa4.0:latest'
