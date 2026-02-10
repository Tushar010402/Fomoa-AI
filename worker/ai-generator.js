/**
 * Background AI Generation Worker
 *
 * This worker runs independently and processes pending AI generation jobs.
 * Even if the user closes their browser tab, the generation continues.
 *
 * Updated for FOMOA5 Multimodal System with:
 * - Streaming vision endpoint support
 * - Circuit breaker awareness
 * - Request queue handling
 * - Retry with exponential backoff
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Configuration
const POLL_INTERVAL = 500; // Check for new jobs every 500ms
const FOMOA4_API_URL = process.env.FOMOA4_API_URL || 'http://localhost:28100';
const FOMOA4_API_KEY = process.env.FOMOA4_API_KEY || '';
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:21434';
const VISION_MODEL = 'qwen2.5vl:latest';
const TEXT_MODEL = 'fomoa5:latest';

// Retry configuration
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second
const REQUEST_TIMEOUT = 120000; // 2 minutes

// Extract base64 from image data (handles both raw base64 and data URLs)
function extractBase64(imageData) {
  if (!imageData) return null;
  // If it has the data URL prefix (data:image/...;base64,), extract just the base64 part
  if (imageData.includes(',')) {
    return imageData.split(',')[1];
  }
  // Otherwise, assume it's already raw base64
  return imageData;
}

// Token estimation
function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

// Calculate cost based on tokens
function calculateCost(tokens) {
  const pricePerMToken = 0.50;
  return (tokens / 1_000_000) * pricePerMToken;
}

// Sleep utility
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Fetch with timeout
async function fetchWithTimeout(url, options, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

// Check if error is retryable (circuit breaker open, queue full, rate limited)
function isRetryableError(status, errorBody) {
  // 503 = Service Unavailable (circuit breaker open or queue full)
  // 429 = Too Many Requests (rate limited)
  // 502/504 = Gateway errors
  if ([429, 502, 503, 504].includes(status)) {
    return true;
  }
  // Check error body for specific messages
  if (errorBody) {
    const retryableMessages = ['circuit', 'queue full', 'rate limit', 'overloaded'];
    return retryableMessages.some(msg => errorBody.toLowerCase().includes(msg));
  }
  return false;
}

// Generate AI response using fomoa4 API with retry
async function generateWithFomoa4(messages, model, retryCount = 0) {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (FOMOA4_API_KEY) {
      headers['Authorization'] = `Bearer ${FOMOA4_API_KEY}`;
    }
    const response = await fetchWithTimeout(`${FOMOA4_API_URL}/v1/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: model || TEXT_MODEL,
        messages: messages,
        stream: false,
        temperature: 0.7,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();

      // Check if we should retry
      if (isRetryableError(response.status, errorText) && retryCount < MAX_RETRIES) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, retryCount);
        console.log(`[Worker] Retryable error (${response.status}), waiting ${delay}ms before retry ${retryCount + 1}/${MAX_RETRIES}`);
        await sleep(delay);
        return generateWithFomoa4(messages, model, retryCount + 1);
      }

      throw new Error(`Fomoa4 API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || '',
      promptTokens: data.usage?.prompt_tokens || 0,
      completionTokens: data.usage?.completion_tokens || 0,
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - server took too long to respond');
    }
    throw error;
  }
}

// Generate AI response using Ollama for vision with retry
async function generateWithOllama(messages, image, retryCount = 0) {
  const ollamaMessages = messages.map(m => ({
    role: m.role,
    content: m.content,
    images: m.role === 'user' && image ? [extractBase64(image)] : undefined,
  }));

  try {
    const response = await fetchWithTimeout(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: VISION_MODEL,
        messages: ollamaMessages,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();

      if (isRetryableError(response.status, errorText) && retryCount < MAX_RETRIES) {
        const delay = INITIAL_RETRY_DELAY * Math.pow(2, retryCount);
        console.log(`[Worker] Retryable error (${response.status}), waiting ${delay}ms before retry ${retryCount + 1}/${MAX_RETRIES}`);
        await sleep(delay);
        return generateWithOllama(messages, image, retryCount + 1);
      }

      throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return {
      content: data.message?.content || '',
      promptTokens: data.prompt_eval_count || 0,
      completionTokens: data.eval_count || 0,
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Vision request timeout - image processing took too long');
    }
    throw error;
  }
}

// Streaming generation with periodic saves
async function generateWithStreaming(messages, model, messageId, hasImage, retryCount = 0) {
  let fullResponse = '';
  let lastSaved = '';
  let saveInterval;

  try {
    // Set up periodic saving (every 300ms)
    saveInterval = setInterval(async () => {
      if (fullResponse && fullResponse !== lastSaved) {
        try {
          await prisma.message.update({
            where: { id: messageId },
            data: { content: fullResponse },
          });
          lastSaved = fullResponse;
        } catch (e) {
          // Ignore save errors
        }
      }
    }, 300);

    if (hasImage) {
      // Use Ollama for vision - ALWAYS use vision model for images
      console.log(`[Worker] Processing image with vision model: ${VISION_MODEL}`);
      const ollamaMessages = messages.map(m => ({
        role: m.role,
        content: m.content,
        images: m.role === 'user' && m.imageUrl ? [extractBase64(m.imageUrl)] : undefined,
      }));

      const response = await fetchWithTimeout(`${OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: VISION_MODEL,
          messages: ollamaMessages,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();

        if (isRetryableError(response.status, errorText) && retryCount < MAX_RETRIES) {
          clearInterval(saveInterval);
          const delay = INITIAL_RETRY_DELAY * Math.pow(2, retryCount);
          console.log(`[Worker] Retryable error (${response.status}), waiting ${delay}ms before retry ${retryCount + 1}/${MAX_RETRIES}`);
          await sleep(delay);
          return generateWithStreaming(messages, model, messageId, hasImage, retryCount + 1);
        }

        throw new Error(`Vision API error: ${response.status} - ${errorText}`);
      }

      if (!response.body) {
        throw new Error('No response body from Vision API');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) {
              fullResponse += json.message.content;
            }
            // Check for errors in stream
            if (json.error) {
              throw new Error(`Stream error: ${json.error}`);
            }
          } catch (e) {
            if (e.message?.startsWith('Stream error')) throw e;
            // Skip invalid JSON lines
          }
        }
      }
    } else {
      // Use fomoa4/fomoa5 API for text
      console.log(`[Worker] Processing text with model: ${model || TEXT_MODEL}`);
      const textHeaders = { 'Content-Type': 'application/json' };
      if (FOMOA4_API_KEY) {
        textHeaders['Authorization'] = `Bearer ${FOMOA4_API_KEY}`;
      }
      const response = await fetchWithTimeout(`${FOMOA4_API_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: textHeaders,
        body: JSON.stringify({
          model: model || TEXT_MODEL,
          messages: messages,
          stream: true,
          temperature: 0.7,
          max_tokens: 4096,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();

        if (isRetryableError(response.status, errorText) && retryCount < MAX_RETRIES) {
          clearInterval(saveInterval);
          const delay = INITIAL_RETRY_DELAY * Math.pow(2, retryCount);
          console.log(`[Worker] Retryable error (${response.status}), waiting ${delay}ms before retry ${retryCount + 1}/${MAX_RETRIES}`);
          await sleep(delay);
          return generateWithStreaming(messages, model, messageId, hasImage, retryCount + 1);
        }

        throw new Error(`Text API error: ${response.status} - ${errorText}`);
      }

      if (!response.body) {
        throw new Error('No response body from Text API');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n').filter(line => line.startsWith('data: '));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content;
            if (content) {
              fullResponse += content;
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }

    return {
      content: fullResponse,
      promptTokens: estimateTokens(messages.map(m => m.content).join(' ')),
      completionTokens: estimateTokens(fullResponse),
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - generation took too long');
    }
    throw error;
  } finally {
    if (saveInterval) {
      clearInterval(saveInterval);
    }
  }
}

// Process a single pending message
async function processMessage(message) {
  console.log(`[Worker] Processing message ${message.id}`);

  try {
    // Mark as generating
    await prisma.message.update({
      where: { id: message.id },
      data: { status: 'generating' },
    });

    // Get conversation with all messages
    const conversation = await prisma.conversation.findUnique({
      where: { id: message.conversationId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        user: true,
      },
    });

    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // Build message history (exclude the pending assistant message)
    const messageHistory = conversation.messages
      .filter(m => m.id !== message.id)
      .map(m => ({
        role: m.role,
        content: m.content,
        imageUrl: m.imageUrl,
      }));

    // Check if any message has an image
    const hasImage = messageHistory.some(m => m.imageUrl);

    // Generate response with streaming
    const result = await generateWithStreaming(
      messageHistory,
      conversation.model,
      message.id,
      hasImage
    );

    // Calculate tokens and cost
    const totalTokens = result.promptTokens + result.completionTokens;
    const cost = calculateCost(totalTokens);

    // Update message as completed
    await prisma.message.update({
      where: { id: message.id },
      data: {
        content: result.content,
        tokens: result.completionTokens,
        status: 'completed',
      },
    });

    // Update user credits
    await prisma.user.update({
      where: { id: conversation.userId },
      data: {
        credits: {
          decrement: cost,
        },
      },
    });

    // Log usage
    await prisma.usageLog.create({
      data: {
        userId: conversation.userId,
        model: hasImage ? VISION_MODEL : (conversation.model || TEXT_MODEL),
        promptTokens: result.promptTokens,
        outputTokens: result.completionTokens,
        totalTokens: totalTokens,
        cost: cost,
        endpoint: hasImage ? 'vision' : 'chat',
      },
    });

    // Update conversation title if first response
    if (conversation.messages.filter(m => m.role === 'assistant' && m.status === 'completed').length === 0) {
      const userMessage = messageHistory.find(m => m.role === 'user');
      if (userMessage) {
        const title = userMessage.content.slice(0, 50) + (userMessage.content.length > 50 ? '...' : '');
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: { title },
        });
      }
    }

    console.log(`[Worker] Completed message ${message.id} (${result.completionTokens} tokens)`);
  } catch (error) {
    console.error(`[Worker] Error processing message ${message.id}:`, error);

    // Mark as failed with helpful error message
    let errorMessage = error.message;
    if (errorMessage.includes('circuit')) {
      errorMessage = 'Service temporarily unavailable. Please try again in a moment.';
    } else if (errorMessage.includes('queue full')) {
      errorMessage = 'Server is busy. Please try again shortly.';
    } else if (errorMessage.includes('timeout')) {
      errorMessage = 'Request timed out. Please try with a shorter message or smaller image.';
    }

    await prisma.message.update({
      where: { id: message.id },
      data: {
        status: 'failed',
        content: `Generation failed: ${errorMessage}`,
      },
    });
  }
}

// Main worker loop
async function runWorker() {
  console.log('[Worker] AI Generation Worker started (FOMOA5 Optimized)');
  console.log(`[Worker] Polling interval: ${POLL_INTERVAL}ms`);
  console.log(`[Worker] Fomoa4 API: ${FOMOA4_API_URL}`);
  console.log(`[Worker] Fomoa4 API Key: ${FOMOA4_API_KEY ? 'configured' : 'NOT SET'}`);
  console.log(`[Worker] Ollama: ${OLLAMA_URL}`);
  console.log(`[Worker] Vision Model: ${VISION_MODEL}`);
  console.log(`[Worker] Text Model: ${TEXT_MODEL}`);
  console.log(`[Worker] Max retries: ${MAX_RETRIES}, Timeout: ${REQUEST_TIMEOUT}ms`);

  while (true) {
    try {
      // Find pending messages
      const pendingMessages = await prisma.message.findMany({
        where: {
          status: 'pending',
          role: 'assistant',
        },
        orderBy: { createdAt: 'asc' },
        take: 1, // Process one at a time
      });

      if (pendingMessages.length > 0) {
        await processMessage(pendingMessages[0]);
      }

      // Also check for "stuck" generating messages (older than 5 minutes)
      const stuckMessages = await prisma.message.findMany({
        where: {
          status: 'generating',
          role: 'assistant',
          createdAt: {
            lt: new Date(Date.now() - 5 * 60 * 1000),
          },
        },
        take: 1,
      });

      if (stuckMessages.length > 0) {
        console.log(`[Worker] Retrying stuck message ${stuckMessages[0].id}`);
        await prisma.message.update({
          where: { id: stuckMessages[0].id },
          data: { status: 'pending' },
        });
      }
    } catch (error) {
      console.error('[Worker] Error in main loop:', error);
    }

    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL));
  }
}

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  console.log('[Worker] Shutting down...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('[Worker] Shutting down...');
  await prisma.$disconnect();
  process.exit(0);
});

// Start the worker
runWorker().catch(console.error);
