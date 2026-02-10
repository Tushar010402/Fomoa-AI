import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey } from '@/lib/auth'
import { getAvailableModels } from '@/lib/models'

export async function GET(request: NextRequest) {
  try {
    // Check API key (optional for models endpoint)
    const authHeader = request.headers.get('Authorization')
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const apiKey = authHeader.substring(7)
      const keyData = await validateApiKey(apiKey)
      if (!keyData) {
        return NextResponse.json(
          { error: { message: 'Invalid API key', type: 'invalid_api_key' } },
          { status: 401 }
        )
      }
    }

    // Get Fomoa AI branded models
    const models = getAvailableModels()

    // OpenAI-compatible format
    const response = {
      object: 'list',
      data: models.map((model) => ({
        id: model.id,
        object: 'model',
        created: model.created,
        owned_by: 'fomoa',
        permission: [],
        root: model.id,
        parent: null,
        capabilities: model.capabilities,
        context_length: model.context_length,
        description: model.description,
      })),
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Models error:', error)
    return NextResponse.json(
      { error: { message: 'Failed to fetch models', type: 'api_error' } },
      { status: 500 }
    )
  }
}
