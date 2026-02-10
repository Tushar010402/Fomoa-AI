/**
 * Production OCR API Route
 * ========================
 * High-accuracy OCR for sales receipts with multi-provider support.
 *
 * Features:
 * - Multiple OCR providers (OpenAI, Anthropic, Google, Local)
 * - Automatic provider fallback
 * - Brand name validation
 * - Number validation and cross-checking
 */

import { NextRequest, NextResponse } from 'next/server';

// Configuration
const OCR_PROVIDERS = {
  openai: {
    name: 'OpenAI GPT-4V',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    priority: 1,
  },
  anthropic: {
    name: 'Anthropic Claude',
    endpoint: 'https://api.anthropic.com/v1/messages',
    model: 'claude-sonnet-4-20250514',
    priority: 2,
  },
  gcp_ollama: {
    name: 'Local Ollama (GPU)',
    endpoint: 'http://localhost:11434/api/generate',
    model: 'qwen2.5vl:latest',
    priority: 3,
  },
  local: {
    name: 'Local Ollama',
    endpoint: 'http://localhost:11434/api/generate',
    model: 'qwen2.5vl:7b',
    priority: 4,
  },
};

// Known brands database for fuzzy matching
const KNOWN_BRANDS = [
  'Royal Stag', 'Imperial Blue', 'Blenders Pride', 'Signature', "McDowell's",
  'Haywards', 'Old Monk', 'Bagpiper', "Director's Special", 'DSP Black',
  'Royal Challenge', 'Antiquity Blue', 'Black Dog', "Teacher's", '100 Pipers',
  'Smirnoff', 'Absolut', 'Grey Goose', 'Magic Moments', 'Romanov', 'Fuel',
  'Kingfisher', 'Budweiser', 'Heineken', 'Corona', 'Tuborg', 'Carlsberg',
  "Jack Daniel's", 'Jim Beam', 'Glenfiddich', 'Glenlivet', 'Macallan',
  'Breezer', 'Bacardi Breezer', 'One More', 'Very Old', 'White Mischief',
  "Officer's Choice", '8PM', 'After Dark', 'All Seasons', 'Amrut',
];

interface OCRItem {
  serial: number;
  brand_name: string;
  opening: number;
  sale: number;
  rate: number;
  amount: number;
  closing: number;
  confidence?: number;
  issues?: string[];
}

interface OCRResult {
  metadata: {
    shop_name?: string;
    date?: string;
    receipt_ref?: string;
  };
  items: OCRItem[];
  provider: string;
  confidence: number;
  processing_time: number;
}

// Fuzzy string matching
function similarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  if (longer.length === 0) return 1.0;

  const editDistance = (str1: string, str2: string): number => {
    const matrix: number[][] = [];
    for (let i = 0; i <= str1.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= str2.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= str1.length; i++) {
      for (let j = 1; j <= str2.length; j++) {
        if (str1[i - 1] === str2[j - 1]) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[str1.length][str2.length];
  };

  return (longer.length - editDistance(longer, shorter)) / longer.length;
}

// Correct brand name using fuzzy matching
function correctBrandName(extracted: string): { name: string; confidence: number } {
  if (!extracted) return { name: extracted, confidence: 0 };

  const extractedLower = extracted.toLowerCase().trim();

  // Exact match first
  for (const brand of KNOWN_BRANDS) {
    if (brand.toLowerCase() === extractedLower) {
      return { name: brand, confidence: 1.0 };
    }
  }

  // Fuzzy match
  let bestMatch = extracted;
  let bestScore = 0;

  for (const brand of KNOWN_BRANDS) {
    const score = similarity(extractedLower, brand.toLowerCase());
    if (score > bestScore) {
      bestScore = score;
      bestMatch = brand;
    }
  }

  return {
    name: bestScore >= 0.7 ? bestMatch : extracted,
    confidence: bestScore,
  };
}

// Validate item numbers
function validateItem(item: OCRItem): OCRItem {
  const issues: string[] = [];

  // Check opening - sale = closing
  const expectedClosing = item.opening - item.sale;
  if (item.closing !== expectedClosing) {
    issues.push(`closing mismatch: expected ${expectedClosing}, got ${item.closing}`);
    // Auto-correct if possible
    if (expectedClosing >= 0) {
      item.closing = expectedClosing;
    }
  }

  // Check amount = sale * rate
  const expectedAmount = item.sale * item.rate;
  if (Math.abs(item.amount - expectedAmount) > 0.5) {
    issues.push(`amount mismatch: expected ${expectedAmount}, got ${item.amount}`);
    item.amount = expectedAmount;
  }

  item.issues = issues;
  return item;
}

// OCR with OpenAI
async function ocrWithOpenAI(imageBase64: string): Promise<OCRResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const startTime = Date.now();

  const prompt = `You are a precise OCR system for sales receipts. Extract ALL data from this image.

Return ONLY valid JSON:
{
  "metadata": {"shop_name": "", "date": "", "receipt_ref": ""},
  "items": [{"serial": 1, "brand_name": "", "opening": 0, "sale": 0, "rate": 0, "amount": 0, "closing": 0}]
}

RULES:
1. Read EVERY number exactly as shown
2. For crossed-out numbers, use the corrected value
3. opening - sale = closing
4. amount = sale × rate`;

  try {
    const response = await fetch(OCR_PROVIDERS.openai.endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OCR_PROVIDERS.openai.model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                  detail: 'high',
                },
              },
            ],
          },
        ],
        max_tokens: 4096,
        temperature: 0.1,
      }),
    });

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content || '';

    return parseOCRResponse(content, 'openai', Date.now() - startTime);
  } catch (error) {
    console.error('OpenAI OCR error:', error);
    return null;
  }
}

// OCR with Anthropic
async function ocrWithAnthropic(imageBase64: string): Promise<OCRResult | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const startTime = Date.now();

  const prompt = `You are a precise OCR system for sales receipts. Extract ALL data from this image.

Return ONLY valid JSON:
{
  "metadata": {"shop_name": "", "date": "", "receipt_ref": ""},
  "items": [{"serial": 1, "brand_name": "", "opening": 0, "sale": 0, "rate": 0, "amount": 0, "closing": 0}]
}`;

  try {
    const response = await fetch(OCR_PROVIDERS.anthropic.endpoint, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: OCR_PROVIDERS.anthropic.model,
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: imageBase64,
                },
              },
              { type: 'text', text: prompt },
            ],
          },
        ],
      }),
    });

    const result = await response.json();
    const content = result.content?.[0]?.text || '';

    return parseOCRResponse(content, 'anthropic', Date.now() - startTime);
  } catch (error) {
    console.error('Anthropic OCR error:', error);
    return null;
  }
}

// OCR with Ollama (GCP or local)
async function ocrWithOllama(imageBase64: string, useGcp = true): Promise<OCRResult | null> {
  const startTime = Date.now();
  const config = useGcp ? OCR_PROVIDERS.gcp_ollama : OCR_PROVIDERS.local;

  const prompt = `Extract ALL data from this sales receipt. Return ONLY valid JSON:
{
  "metadata": {"shop_name": "", "date": ""},
  "items": [{"serial": 1, "brand_name": "", "opening": 0, "sale": 0, "rate": 0, "amount": 0, "closing": 0}]
}
Read every number exactly. opening - sale = closing. amount = sale × rate.`;

  try {
    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.model,
        prompt,
        images: [imageBase64],
        stream: false,
        options: { temperature: 0.1, num_predict: 4096 },
      }),
    });

    const result = await response.json();
    const content = result.response || '';

    return parseOCRResponse(content, useGcp ? 'gcp_ollama' : 'local', Date.now() - startTime);
  } catch (error) {
    console.error(`Ollama OCR error (${config.name}):`, error);
    return null;
  }
}

// Parse OCR response
function parseOCRResponse(content: string, provider: string, elapsed: number): OCRResult | null {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const data = JSON.parse(jsonMatch[0]);

    const items: OCRItem[] = (data.items || []).map((item: OCRItem) => {
      // Correct brand name
      const { name, confidence } = correctBrandName(item.brand_name);
      item.brand_name = name;
      item.confidence = confidence;

      // Validate numbers
      return validateItem(item);
    });

    const validItems = items.filter((i) => !i.issues?.length);

    return {
      metadata: data.metadata || {},
      items,
      provider,
      confidence: validItems.length / items.length || 0,
      processing_time: elapsed / 1000,
    };
  } catch (error) {
    console.error('Parse error:', error);
    return null;
  }
}

// Main OCR function with provider fallback
async function processOCR(imageBase64: string, preferredProvider?: string): Promise<OCRResult> {
  const providers = [
    { name: 'openai', fn: () => ocrWithOpenAI(imageBase64) },
    { name: 'anthropic', fn: () => ocrWithAnthropic(imageBase64) },
    { name: 'gcp_ollama', fn: () => ocrWithOllama(imageBase64, true) },
    { name: 'local', fn: () => ocrWithOllama(imageBase64, false) },
  ];

  // Reorder if preferred provider specified
  if (preferredProvider) {
    const idx = providers.findIndex((p) => p.name === preferredProvider);
    if (idx > 0) {
      const preferred = providers.splice(idx, 1)[0];
      providers.unshift(preferred);
    }
  }

  // Try each provider
  for (const provider of providers) {
    console.log(`Trying OCR provider: ${provider.name}`);
    try {
      const result = await provider.fn();
      if (result && result.items.length > 0) {
        console.log(`Success with ${provider.name}: ${result.items.length} items`);
        return result;
      }
    } catch (error) {
      console.error(`Provider ${provider.name} failed:`, error);
    }
  }

  // Return empty result if all failed
  return {
    metadata: {},
    items: [],
    provider: 'none',
    confidence: 0,
    processing_time: 0,
  };
}

// POST handler
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    let imageBase64 = data.image;
    const imageUrl = data.image_url;
    const provider = data.provider;

    // Download image if URL provided
    if (!imageBase64 && imageUrl) {
      const response = await fetch(imageUrl);
      const buffer = await response.arrayBuffer();
      imageBase64 = Buffer.from(buffer).toString('base64');
    }

    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Process OCR
    const result = await processOCR(imageBase64, provider);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('OCR API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET handler for health check
export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    version: '3.0.0',
    providers: {
      openai: !!process.env.OPENAI_API_KEY,
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      gcp_ollama: true,
      local: true,
    },
  });
}
