import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

// Languages that can run in browser
const browserLanguages = ['javascript', 'typescript', 'python', 'html']

// Languages that require server/Docker execution
const serverLanguages = ['rust', 'go', 'java', 'cpp', 'c', 'ruby', 'php']

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const body = await request.json()
  const { code, language, projectId } = body

  if (!code || !language) {
    return new Response('Code and language required', { status: 400 })
  }

  // Determine execution runtime
  const runtime = browserLanguages.includes(language) ? 'browser' : 'server'

  // Create execution record
  const startTime = Date.now()

  // For browser execution, we send instructions to the client
  // The actual execution happens in the browser using WebAssembly runtimes
  if (runtime === 'browser') {
    const encoder = new TextEncoder()

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Execute based on language
          let output = ''

          if (language === 'javascript' || language === 'typescript') {
            // For JS/TS, we evaluate and capture console output
            output = await executeJavaScript(code, language === 'typescript')
          } else if (language === 'python') {
            // Python runs in Pyodide on client side
            // Send instruction to client
            controller.enqueue(encoder.encode('__EXEC_BROWSER_PYTHON__\n'))
            controller.enqueue(encoder.encode(code))
          } else if (language === 'html') {
            controller.enqueue(encoder.encode('__EXEC_PREVIEW__\n'))
          }

          if (output) {
            controller.enqueue(encoder.encode(output))
          }

          // Record execution
          const duration = Date.now() - startTime
          if (projectId) {
            await prisma.execution.create({
              data: {
                projectId,
                userId: user.id,
                language,
                code: code.slice(0, 10000), // Limit stored code
                output: output.slice(0, 50000),
                runtime,
                duration,
              },
            })
          }

          controller.close()
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Execution error'
          controller.enqueue(encoder.encode(`Error: ${errorMsg}\n`))
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    })
  }

  // Server execution (Docker) - simplified for demo
  // In production, this would spawn Docker containers
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(encoder.encode(`Server execution for ${language} is not yet implemented.\n`))
        controller.enqueue(encoder.encode(`This would run in a Docker container: ${getDockerImage(language)}\n`))

        // Record execution attempt
        const duration = Date.now() - startTime
        if (projectId) {
          await prisma.execution.create({
            data: {
              projectId,
              userId: user.id,
              language,
              code: code.slice(0, 10000),
              output: 'Server execution pending implementation',
              runtime,
              duration,
            },
          })
        }

        controller.close()
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Execution error'
        controller.enqueue(encoder.encode(`Error: ${errorMsg}\n`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
    },
  })
}

// Simple JavaScript execution (server-side for non-browser contexts)
async function executeJavaScript(code: string, isTypeScript: boolean): Promise<string> {
  // For TypeScript, we'd normally transpile first
  // This is a simplified version - in production use proper sandboxing

  const logs: string[] = []

  // Create a sandbox with captured console
  const sandbox = {
    console: {
      log: (...args: any[]) => logs.push(args.map(formatValue).join(' ')),
      error: (...args: any[]) => logs.push(`[Error] ${args.map(formatValue).join(' ')}`),
      warn: (...args: any[]) => logs.push(`[Warning] ${args.map(formatValue).join(' ')}`),
      info: (...args: any[]) => logs.push(`[Info] ${args.map(formatValue).join(' ')}`),
    },
    setTimeout: () => {},
    setInterval: () => {},
    fetch: () => Promise.reject(new Error('fetch is not available')),
  }

  try {
    // Simple eval with sandboxed context
    // WARNING: This is NOT secure for untrusted code
    // In production, use isolated-vm or similar
    const wrappedCode = `
      (function(console) {
        ${isTypeScript ? stripTypes(code) : code}
      })(this.console);
    `

    const func = new Function('console', wrappedCode)
    func.call(sandbox, sandbox.console)

    return logs.join('\n') || '(No output)'
  } catch (error) {
    return `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
  }
}

function formatValue(value: any): string {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value, null, 2)
    } catch {
      return String(value)
    }
  }
  return String(value)
}

// Very basic TypeScript type stripping (for demo only)
function stripTypes(code: string): string {
  // Remove type annotations (very simplified)
  return code
    .replace(/:\s*[A-Za-z<>\[\]|&,\s]+(?=[,\)\]=;])/g, '')
    .replace(/interface\s+\w+\s*\{[^}]*\}/g, '')
    .replace(/type\s+\w+\s*=\s*[^;]+;/g, '')
    .replace(/<[A-Za-z,\s]+>/g, '')
    .replace(/as\s+\w+/g, '')
}

function getDockerImage(language: string): string {
  const images: Record<string, string> = {
    rust: 'rust:1.75-slim',
    go: 'golang:1.21-alpine',
    java: 'openjdk:21-slim',
    cpp: 'gcc:13',
    c: 'gcc:13',
    ruby: 'ruby:3.3-slim',
    php: 'php:8.3-cli',
  }
  return images[language] || 'alpine:latest'
}
