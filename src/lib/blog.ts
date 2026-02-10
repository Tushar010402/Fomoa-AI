// Static blog data - add new posts here
export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  content: string
  publishedAt: string
  updatedAt?: string
  author: string
  category: string
  tags: string[]
  readTime: number
  featured?: boolean
  seoTitle?: string
  seoDescription?: string
  relatedPosts?: string[] // slugs of related posts
}

export interface Category {
  slug: string
  name: string
  description: string
}

export const categories: Category[] = [
  {
    slug: 'guides',
    name: 'Guides',
    description: 'Step-by-step tutorials and how-to guides',
  },
  {
    slug: 'tutorials',
    name: 'Tutorials',
    description: 'Learn to build with AI',
  },
  {
    slug: 'news',
    name: 'News',
    description: 'Latest updates and announcements',
  },
  {
    slug: 'comparisons',
    name: 'Comparisons',
    description: 'Compare AI tools and services',
  },
]

export const posts: BlogPost[] = [
  {
    slug: 'getting-started-with-fomoa-ai-api',
    title: 'Getting Started with Fomoa AI API',
    excerpt: 'Learn how to integrate Fomoa AI into your applications with our comprehensive API guide. From authentication to your first request.',
    content: `
## Introduction

Fomoa AI provides a powerful API that allows you to integrate advanced AI capabilities into your applications. Whether you're building a chatbot, content generator, or any AI-powered feature, our API makes it simple.

## Prerequisites

Before you begin, make sure you have:
- A Fomoa AI account ([Sign up here](/register))
- An API key from your [Dashboard](/dashboard)
- Basic knowledge of REST APIs

## Authentication

All API requests require authentication using your API key. Include it in the header:

\`\`\`bash
curl https://fomoa.cloud/api/v1/chat \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"
\`\`\`

## Making Your First Request

Here's a simple example to get started:

\`\`\`javascript
const response = await fetch('https://fomoa.cloud/api/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [
      { role: 'user', content: 'Hello, how can you help me?' }
    ]
  })
});

const data = await response.json();
console.log(data.message);
\`\`\`

## Streaming Responses

For real-time responses, use our streaming endpoint:

\`\`\`javascript
const response = await fetch('https://fomoa.cloud/api/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [{ role: 'user', content: 'Tell me a story' }],
    stream: true
  })
});

const reader = response.body.getReader();
// Process streaming chunks...
\`\`\`

## Next Steps

- Explore our full [API Documentation](/docs)
- Try the [Chat Interface](/chat) to test prompts
- Check out [Vision AI capabilities](/blog/vision-ai-guide)

## Need Help?

If you have questions, reach out through our chat interface or check the documentation for detailed endpoint references.
    `,
    publishedAt: '2026-01-15',
    author: 'Fomoa Team',
    category: 'guides',
    tags: ['API', 'Getting Started', 'Integration', 'Tutorial'],
    readTime: 5,
    featured: true,
    seoTitle: 'Getting Started with Fomoa AI API - Complete Guide',
    seoDescription: 'Learn how to integrate Fomoa AI API into your applications. Step-by-step guide covering authentication, requests, and streaming responses.',
    relatedPosts: ['vision-ai-guide', 'ai-chatbot-best-practices'],
  },
  {
    slug: 'vision-ai-guide',
    title: 'Complete Guide to Vision AI: Image Processing with Fomoa',
    excerpt: 'Discover how to use Fomoa AI vision capabilities to analyze images, extract text, and build powerful visual AI applications.',
    content: `
## What is Vision AI?

Vision AI enables computers to understand and analyze visual content. Fomoa AI's vision capabilities allow you to:

- **Analyze images** - Understand what's in a photo
- **Extract text (OCR)** - Read text from images
- **Describe scenes** - Get detailed descriptions
- **Answer questions** - Ask questions about images

## How to Use Vision AI

### Uploading Images

You can send images to Fomoa AI in two ways:

1. **Base64 encoding** - Embed the image directly
2. **URL reference** - Provide a link to the image

### Example: Analyzing an Image

\`\`\`javascript
const response = await fetch('https://fomoa.cloud/api/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: 'What is in this image?' },
        { type: 'image_url', image_url: { url: 'https://example.com/image.jpg' } }
      ]
    }]
  })
});
\`\`\`

## Use Cases

### 1. Document Processing
Extract text from documents, receipts, or handwritten notes.

### 2. Product Recognition
Identify products in images for e-commerce applications.

### 3. Accessibility
Generate image descriptions for visually impaired users.

### 4. Content Moderation
Analyze images for appropriate content.

## Best Practices

1. **Use high-quality images** for better accuracy
2. **Be specific in prompts** - tell the AI what to look for
3. **Combine with text** for context-aware analysis

## Try It Now

Use our [Chat Interface](/chat) to test vision capabilities - just paste an image and ask questions about it!

## Related Resources

- [API Documentation](/docs) for technical details
- [Getting Started Guide](/blog/getting-started-with-fomoa-ai-api)
    `,
    publishedAt: '2026-01-14',
    author: 'Fomoa Team',
    category: 'guides',
    tags: ['Vision AI', 'Image Processing', 'OCR', 'Tutorial'],
    readTime: 6,
    featured: true,
    seoTitle: 'Vision AI Guide - Image Processing with Fomoa AI',
    seoDescription: 'Complete guide to using Vision AI for image analysis, OCR, and visual understanding. Learn to build powerful visual AI applications.',
    relatedPosts: ['getting-started-with-fomoa-ai-api', 'ai-chatbot-best-practices'],
  },
  {
    slug: 'ai-chatbot-best-practices',
    title: 'AI Chatbot Best Practices: Building Better Conversations',
    excerpt: 'Learn proven techniques for building effective AI chatbots. From prompt engineering to conversation design, master the art of AI interactions.',
    content: `
## Why Chatbot Design Matters

A well-designed AI chatbot can transform user experience. Poor design leads to frustration; great design creates engagement and value.

## Key Principles

### 1. Clear Purpose

Define what your chatbot should accomplish:
- Customer support
- Information retrieval
- Task automation
- Creative assistance

### 2. Effective Prompting

The way you prompt the AI determines response quality.

**Good prompt:**
\`\`\`
You are a helpful customer service agent for an e-commerce store.
Be friendly, concise, and always offer to help further.
\`\`\`

**Better prompt:**
\`\`\`
You are a customer service agent for TechStore, an electronics retailer.
Guidelines:
- Be friendly and professional
- Keep responses under 3 sentences when possible
- Always confirm understanding before providing solutions
- If unsure, ask clarifying questions
- End with an offer to help with anything else
\`\`\`

### 3. Context Management

Maintain conversation context for coherent interactions:

\`\`\`javascript
const messages = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'I need help with my order' },
  { role: 'assistant', content: 'I\\'d be happy to help! What\\'s your order number?' },
  { role: 'user', content: 'It\\'s #12345' },
  // Continue conversation...
];
\`\`\`

## Common Mistakes to Avoid

1. **Too much information** - Keep responses focused
2. **No personality** - Add appropriate tone
3. **Ignoring errors** - Handle edge cases gracefully
4. **No escalation path** - Provide human fallback

## Testing Your Chatbot

1. Test with real user scenarios
2. Check edge cases
3. Measure response quality
4. Gather user feedback

## Implementation with Fomoa AI

Use our [Chat API](/docs) to build your chatbot:

\`\`\`javascript
async function chat(userMessage, history = []) {
  const response = await fetch('https://fomoa.cloud/api/v1/chat', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [...history, { role: 'user', content: userMessage }]
    })
  });
  return response.json();
}
\`\`\`

## Next Steps

- Try our [Chat Interface](/chat) to experiment
- Read the [API Documentation](/docs)
- Explore [Vision AI capabilities](/blog/vision-ai-guide)
    `,
    publishedAt: '2026-01-13',
    author: 'Fomoa Team',
    category: 'tutorials',
    tags: ['Chatbot', 'Best Practices', 'Prompt Engineering', 'AI'],
    readTime: 7,
    seoTitle: 'AI Chatbot Best Practices - Build Better Conversations',
    seoDescription: 'Master AI chatbot development with proven techniques. Learn prompt engineering, conversation design, and implementation best practices.',
    relatedPosts: ['getting-started-with-fomoa-ai-api', 'prompt-engineering-tips'],
  },
  {
    slug: 'prompt-engineering-tips',
    title: '10 Prompt Engineering Tips for Better AI Results',
    excerpt: 'Master the art of prompt engineering with these proven techniques. Get better, more accurate responses from AI models.',
    content: `
## What is Prompt Engineering?

Prompt engineering is the practice of crafting effective instructions for AI models. Better prompts = better results.

## The 10 Essential Tips

### 1. Be Specific

❌ "Write about dogs"
✅ "Write a 200-word guide about caring for golden retriever puppies, focusing on nutrition and exercise"

### 2. Provide Context

Tell the AI who it should be:
\`\`\`
You are an expert veterinarian with 20 years of experience...
\`\`\`

### 3. Use Examples

Show the AI what you want:
\`\`\`
Format the output like this:
- **Name**: Golden Retriever
- **Size**: Large
- **Temperament**: Friendly
\`\`\`

### 4. Break Down Complex Tasks

Instead of one complex prompt, use a series of simpler ones:
1. First, outline the topic
2. Then, expand each section
3. Finally, review and refine

### 5. Set Constraints

Define boundaries:
- Word count limits
- Tone requirements
- Format specifications

### 6. Ask for Step-by-Step

For complex problems:
\`\`\`
Solve this step by step, showing your reasoning at each stage...
\`\`\`

### 7. Use Delimiters

Separate different parts clearly:
\`\`\`
Context: """
The user is asking about...
"""

Task: Summarize the above in 3 bullet points.
\`\`\`

### 8. Specify Output Format

\`\`\`
Return the response as JSON with this structure:
{
  "summary": "...",
  "key_points": ["...", "..."],
  "recommendation": "..."
}
\`\`\`

### 9. Iterate and Refine

Start simple, then add complexity based on results.

### 10. Test Variations

Try different phrasings to find what works best.

## Practice with Fomoa AI

Test these techniques in our [Chat Interface](/chat) - it's the best way to learn!

## Related Articles

- [Getting Started with Fomoa AI](/blog/getting-started-with-fomoa-ai-api)
- [Chatbot Best Practices](/blog/ai-chatbot-best-practices)
    `,
    publishedAt: '2026-01-12',
    author: 'Fomoa Team',
    category: 'tutorials',
    tags: ['Prompt Engineering', 'AI Tips', 'Best Practices'],
    readTime: 5,
    seoTitle: '10 Prompt Engineering Tips - Get Better AI Results',
    seoDescription: 'Master prompt engineering with 10 proven tips. Learn to craft effective prompts for better, more accurate AI responses.',
    relatedPosts: ['ai-chatbot-best-practices', 'getting-started-with-fomoa-ai-api'],
  },
  {
    slug: 'fomoa-ai-vs-chatgpt-api',
    title: 'Fomoa AI vs ChatGPT API: Which is Right for You?',
    excerpt: 'A detailed comparison of Fomoa AI and ChatGPT API. Understand the differences in features, pricing, and use cases.',
    content: `
## Overview

Choosing the right AI API for your project is crucial. This guide compares Fomoa AI and ChatGPT API to help you decide.

## Feature Comparison

| Feature | Fomoa AI | ChatGPT API |
|---------|----------|-------------|
| Chat Completions | ✅ | ✅ |
| Vision/Image Analysis | ✅ | ✅ (GPT-4V) |
| Streaming | ✅ | ✅ |
| Voice Chat | ✅ Built-in | ❌ Separate |
| Indian Language Support | ✅ Optimized | ⚠️ Limited |
| Free Tier | ✅ Generous | ⚠️ Limited |

## Pricing Comparison

### Fomoa AI
- Free tier with daily limits
- Pay-as-you-go options
- No minimum commitment

### ChatGPT API
- Pay per token
- Higher costs for GPT-4
- Usage-based billing

## When to Choose Fomoa AI

1. **Indian market focus** - Optimized for Indian languages
2. **Budget-conscious** - Generous free tier
3. **All-in-one solution** - Chat, vision, voice in one API
4. **Quick integration** - Simple, clean API design

## When to Choose ChatGPT API

1. **GPT-4 specific needs** - Access to latest OpenAI models
2. **Large scale** - Enterprise requirements
3. **Ecosystem** - Need OpenAI-specific features

## Integration Example

### Fomoa AI
\`\`\`javascript
const response = await fetch('https://fomoa.cloud/api/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    messages: [{ role: 'user', content: 'Hello!' }]
  })
});
\`\`\`

### ChatGPT API
\`\`\`javascript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: 'Hello!' }]
  })
});
\`\`\`

## Conclusion

Both APIs are powerful. Choose based on your specific needs:
- **Fomoa AI** for simplicity, cost-effectiveness, and Indian market
- **ChatGPT API** for OpenAI ecosystem and GPT-4 access

## Try Fomoa AI

[Create a free account](/register) and test our API today!

## Learn More

- [Getting Started Guide](/blog/getting-started-with-fomoa-ai-api)
- [API Documentation](/docs)
    `,
    publishedAt: '2026-01-11',
    author: 'Fomoa Team',
    category: 'comparisons',
    tags: ['Comparison', 'ChatGPT', 'API', 'AI Tools'],
    readTime: 6,
    featured: true,
    seoTitle: 'Fomoa AI vs ChatGPT API - Detailed Comparison 2026',
    seoDescription: 'Compare Fomoa AI and ChatGPT API. Features, pricing, and use cases explained. Find the right AI API for your project.',
    relatedPosts: ['getting-started-with-fomoa-ai-api', 'ai-chatbot-best-practices'],
  },
]

// Helper functions
export function getAllPosts(): BlogPost[] {
  return posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
}

export function getFeaturedPosts(): BlogPost[] {
  return posts.filter(p => p.featured).slice(0, 3)
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find(p => p.slug === slug)
}

export function getPostsByCategory(categorySlug: string): BlogPost[] {
  return posts.filter(p => p.category === categorySlug)
}

export function getRelatedPosts(post: BlogPost): BlogPost[] {
  if (post.relatedPosts) {
    return post.relatedPosts
      .map(slug => posts.find(p => p.slug === slug))
      .filter((p): p is BlogPost => p !== undefined)
  }
  // Fallback: same category posts
  return posts
    .filter(p => p.category === post.category && p.slug !== post.slug)
    .slice(0, 3)
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find(c => c.slug === slug)
}

export function getAllSlugs(): string[] {
  return posts.map(p => p.slug)
}
