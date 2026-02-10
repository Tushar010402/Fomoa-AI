import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET - Get files for a project
export async function GET(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const projectId = request.nextUrl.searchParams.get('projectId')
  if (!projectId) {
    return NextResponse.json({ error: 'Project ID required' }, { status: 400 })
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project || (project.userId !== user.id && !project.isPublic)) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const files = await prisma.projectFile.findMany({
    where: { projectId },
    orderBy: [{ isDirectory: 'desc' }, { path: 'asc' }],
  })

  return NextResponse.json({ files })
}

// POST - Create new file
export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { projectId, path, content = '', isDirectory = false } = body

  if (!projectId || !path) {
    return NextResponse.json({ error: 'Project ID and path required' }, { status: 400 })
  }

  // Check project ownership
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Check if file already exists
  const existingFile = await prisma.projectFile.findUnique({
    where: { projectId_path: { projectId, path } },
  })

  if (existingFile) {
    return NextResponse.json({ error: 'File already exists' }, { status: 409 })
  }

  const file = await prisma.projectFile.create({
    data: {
      projectId,
      path,
      content,
      isDirectory,
      language: isDirectory ? null : getLanguageFromPath(path),
    },
  })

  return NextResponse.json({ file })
}

// PUT - Update file content
export async function PUT(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { projectId, fileId, path, content } = body

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID required' }, { status: 400 })
  }

  // Check project ownership
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Update file by ID or path
  let file
  if (fileId) {
    file = await prisma.projectFile.update({
      where: { id: fileId },
      data: { content, updatedAt: new Date() },
    })
  } else if (path) {
    file = await prisma.projectFile.update({
      where: { projectId_path: { projectId, path } },
      data: { content, updatedAt: new Date() },
    })
  } else {
    return NextResponse.json({ error: 'File ID or path required' }, { status: 400 })
  }

  // Update project timestamp
  await prisma.project.update({
    where: { id: projectId },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ file })
}

// DELETE - Delete file
export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const projectId = request.nextUrl.searchParams.get('projectId')
  const fileId = request.nextUrl.searchParams.get('fileId')
  const path = request.nextUrl.searchParams.get('path')

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID required' }, { status: 400 })
  }

  // Check project ownership
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Delete file by ID or path
  if (fileId) {
    await prisma.projectFile.delete({
      where: { id: fileId },
    })
  } else if (path) {
    // Also delete all children if it's a directory
    await prisma.projectFile.deleteMany({
      where: {
        projectId,
        OR: [
          { path },
          { path: { startsWith: path + '/' } },
        ],
      },
    })
  } else {
    return NextResponse.json({ error: 'File ID or path required' }, { status: 400 })
  }

  return NextResponse.json({ success: true })
}

function getLanguageFromPath(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase()
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    rs: 'rust',
    go: 'go',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    rb: 'ruby',
    php: 'php',
    html: 'html',
    css: 'css',
    json: 'json',
    md: 'markdown',
    sql: 'sql',
    sh: 'shell',
    yaml: 'yaml',
    yml: 'yaml',
    txt: 'plaintext',
  }
  return langMap[ext || ''] || 'plaintext'
}
