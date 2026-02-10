// Web Search Library - DuckDuckGo Instant Answer API + HTML Search Scraping

export interface SearchResult {
  title: string
  url: string
  snippet: string
}

export interface WebSearchResponse {
  query: string
  results: SearchResult[]
  timestamp: string
}

// DuckDuckGo Instant Answer API (for quick facts)
async function getDuckDuckGoInstant(query: string): Promise<string | null> {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`
    const response = await fetch(url, {
      headers: { 'User-Agent': 'FomoaAI/1.0' }
    })

    if (!response.ok) return null

    const data = await response.json()

    // Check for abstract (main answer)
    if (data.Abstract) {
      return `${data.Abstract} (Source: ${data.AbstractSource})`
    }

    // Check for answer (direct answer)
    if (data.Answer) {
      return data.Answer
    }

    // Check for definition
    if (data.Definition) {
      return `${data.Definition} (Source: ${data.DefinitionSource})`
    }

    return null
  } catch (error) {
    console.error('DuckDuckGo Instant API error:', error)
    return null
  }
}

// SearXNG Public Instance Search (for real web results)
async function searchSearXNG(query: string): Promise<SearchResult[]> {
  // List of public SearXNG instances
  const instances = [
    'https://searx.be',
    'https://search.bus-hit.me',
    'https://searx.tiekoetter.com'
  ]

  for (const instance of instances) {
    try {
      const url = `${instance}/search?q=${encodeURIComponent(query)}&format=json&categories=general`
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'FomoaAI/1.0',
          'Accept': 'application/json'
        },
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) continue

      const data = await response.json()

      if (data.results && data.results.length > 0) {
        return data.results.slice(0, 5).map((r: any) => ({
          title: r.title || 'No title',
          url: r.url || '',
          snippet: r.content || r.snippet || ''
        }))
      }
    } catch (error) {
      console.error(`SearXNG ${instance} error:`, error)
      continue
    }
  }

  return []
}

// Brave Search API (if API key provided)
async function searchBrave(query: string, apiKey?: string): Promise<SearchResult[]> {
  if (!apiKey) return []

  try {
    const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'X-Subscription-Token': apiKey
      }
    })

    if (!response.ok) return []

    const data = await response.json()

    if (data.web?.results) {
      return data.web.results.slice(0, 5).map((r: any) => ({
        title: r.title,
        url: r.url,
        snippet: r.description
      }))
    }

    return []
  } catch (error) {
    console.error('Brave Search error:', error)
    return []
  }
}

// Main search function - tries multiple sources
export async function webSearch(query: string): Promise<WebSearchResponse> {
  console.log(`[WebSearch] Searching for: ${query}`)

  const results: SearchResult[] = []

  // Try SearXNG first (best for web results)
  const searxResults = await searchSearXNG(query)
  if (searxResults.length > 0) {
    results.push(...searxResults)
  }

  // If no results, try DuckDuckGo Instant
  if (results.length === 0) {
    const instantAnswer = await getDuckDuckGoInstant(query)
    if (instantAnswer) {
      results.push({
        title: 'Quick Answer',
        url: `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
        snippet: instantAnswer
      })
    }
  }

  // Try Brave if API key is configured
  const braveApiKey = process.env.BRAVE_SEARCH_API_KEY
  if (results.length < 3 && braveApiKey) {
    const braveResults = await searchBrave(query, braveApiKey)
    results.push(...braveResults)
  }

  console.log(`[WebSearch] Found ${results.length} results`)

  return {
    query,
    results: results.slice(0, 5),
    timestamp: new Date().toISOString()
  }
}

// Format search results for LLM context
export function formatSearchResults(response: WebSearchResponse): string {
  if (response.results.length === 0) {
    return `No search results found for "${response.query}". Please provide information based on your knowledge or ask for more specific query.`
  }

  let formatted = `Web Search Results for "${response.query}" (searched at ${response.timestamp}):\n\n`

  response.results.forEach((result, index) => {
    formatted += `${index + 1}. ${result.title}\n`
    formatted += `   URL: ${result.url}\n`
    formatted += `   ${result.snippet}\n\n`
  })

  formatted += `\nPlease synthesize the above search results to answer the user's question. Cite sources where appropriate.`

  return formatted
}

// Tool definition for Ollama
export const WEB_SEARCH_TOOL = {
  type: 'function',
  function: {
    name: 'web_search',
    description: 'Search the web for current information, news, recent events, or any real-time data. Use this when users ask about current events, recent news, latest updates, or information that may have changed since your training.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query to find information on the web'
        }
      },
      required: ['query']
    }
  }
}
