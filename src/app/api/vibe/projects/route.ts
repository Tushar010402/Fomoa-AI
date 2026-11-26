import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

// Clean starter template for all projects
const starterTemplate = {
  files: [
    {
      path: '/index.html',
      content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My App</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="container">
    <h1>Welcome to Vibe</h1>
    <p>Tell the AI what you want to build!</p>
  </div>
  <script src="app.js"></script>
</body>
</html>`
    },
    {
      path: '/styles.css',
      content: `/* Vibe Starter Styles */
:root {
  --bg: #0a0a0f;
  --card: #141419;
  --text: #ffffff;
  --text-muted: #71717a;
  --primary: #8b5cf6;
  --primary-hover: #a78bfa;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.container {
  text-align: center;
  padding: 2rem;
}

h1 {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, var(--primary), #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

p {
  color: var(--text-muted);
  font-size: 1.1rem;
}`
    },
    {
      path: '/app.js',
      content: `// Vibe App - Tell the AI what to build!
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  console.log('Ready to build something amazing!');
});`
    }
  ]
}

// GET - List user's projects
export async function GET(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: 'desc' },
    include: {
      _count: {
        select: { files: true },
      },
    },
  })

  return NextResponse.json({ projects })
}

// POST - Create new project
export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let template = 'html'
  let language = 'javascript'
  let name = ''
  let description = ''

  const contentType = request.headers.get('content-type')
  if (contentType?.includes('application/json')) {
    const body = await request.json()
    template = body.template || 'html'
    language = body.language || 'javascript'
    name = body.name || ''
    description = body.description || ''
  } else {
    const formData = await request.formData()
    template = formData.get('template')?.toString() || 'html'
    language = formData.get('language')?.toString() || 'javascript'
    name = formData.get('name')?.toString() || ''
    description = formData.get('description')?.toString() || ''
  }

  if (!name) {
    const count = await prisma.project.count({ where: { userId: user.id } })
    name = `Project ${count + 1}`
  }

  // Use the same clean starter template for all project types
  const templateData = starterTemplate

  const project = await prisma.$transaction(async (tx) => {
    const newProject = await tx.project.create({
      data: {
        name,
        description,
        userId: user.id,
        template,
        language,
      },
    })

    for (const file of templateData.files) {
      await tx.projectFile.create({
        data: {
          projectId: newProject.id,
          path: file.path,
          content: file.content,
          isDirectory: false,
          language: getLanguageFromPath(file.path),
        },
      })
    }

    return newProject
  })

  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.redirect(new URL(`/vibe/${project.id}`, request.url))
  }

  return NextResponse.json({ project })
}

function getLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase()
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    html: 'html',
    css: 'css',
    json: 'json',
    md: 'markdown',
  }
  return langMap[ext || ''] || 'plaintext'
}
