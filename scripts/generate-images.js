const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const publicDir = path.join(__dirname, '../public')

// Icon SVG (same as icon.svg but properly sized)
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#8b5cf6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#6366f1;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="96" fill="url(#grad)"/>
  <path d="M256 96l24 72 72 24-72 24-24 72-24-72-72-24 72-24 24-72z" fill="white"/>
  <path d="M352 288l16 48 48 16-48 16-16 48-16-48-48-16 48-16 16-48z" fill="white" opacity="0.8"/>
  <path d="M144 272l12.8 35.2 35.2 12.8-35.2 12.8L144 368l-12.8-35.2L96 320l35.2-12.8L144 272z" fill="white" opacity="0.6"/>
</svg>`

// OG Image for homepage
const ogImageSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0a0a0a"/>
      <stop offset="50%" style="stop-color:#1a1a2e"/>
      <stop offset="100%" style="stop-color:#0f0f1a"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#8b5cf6"/>
      <stop offset="100%" style="stop-color:#6366f1"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- Decorative circles -->
  <circle cx="100" cy="100" r="200" fill="#8b5cf6" opacity="0.1"/>
  <circle cx="1100" cy="530" r="250" fill="#6366f1" opacity="0.08"/>
  <circle cx="600" cy="315" r="150" fill="#7c3aed" opacity="0.05"/>

  <!-- Icon -->
  <rect x="500" y="150" width="200" height="200" rx="40" fill="url(#accent)"/>
  <path transform="translate(500, 150) scale(0.39)" d="M256 96l24 72 72 24-72 24-24 72-24-72-72-24 72-24 24-72z" fill="white"/>
  <path transform="translate(500, 150) scale(0.39)" d="M352 288l16 48 48 16-48 16-16 48-16-48-48-16 48-16 16-48z" fill="white" opacity="0.8"/>

  <!-- Text -->
  <text x="600" y="420" text-anchor="middle" fill="white" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="bold">Fomoa AI</text>
  <text x="600" y="480" text-anchor="middle" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="28">Your Personal AI Assistant</text>

  <!-- Features -->
  <text x="600" y="550" text-anchor="middle" fill="#6366f1" font-family="system-ui, -apple-system, sans-serif" font-size="20">Chat • Vision • API • Voice</text>
</svg>`

// OG Image for docs
const ogDocsSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0a0a0a"/>
      <stop offset="100%" style="stop-color:#1a1a2e"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- Code block decoration -->
  <rect x="100" y="100" width="500" height="300" rx="16" fill="#1e1e2e" stroke="#3b3b4f" stroke-width="2"/>
  <circle cx="130" cy="130" r="8" fill="#ff5f56"/>
  <circle cx="160" cy="130" r="8" fill="#ffbd2e"/>
  <circle cx="190" cy="130" r="8" fill="#27ca40"/>

  <!-- Code lines -->
  <rect x="130" y="170" width="100" height="12" rx="2" fill="#8b5cf6" opacity="0.8"/>
  <rect x="240" y="170" width="200" height="12" rx="2" fill="#a1a1aa" opacity="0.5"/>
  <rect x="130" y="200" width="150" height="12" rx="2" fill="#22d3ee" opacity="0.7"/>
  <rect x="290" y="200" width="180" height="12" rx="2" fill="#a1a1aa" opacity="0.5"/>
  <rect x="130" y="230" width="80" height="12" rx="2" fill="#4ade80" opacity="0.7"/>
  <rect x="220" y="230" width="250" height="12" rx="2" fill="#a1a1aa" opacity="0.5"/>
  <rect x="130" y="260" width="120" height="12" rx="2" fill="#f472b6" opacity="0.7"/>
  <rect x="260" y="260" width="180" height="12" rx="2" fill="#a1a1aa" opacity="0.5"/>

  <!-- Text -->
  <text x="850" y="280" text-anchor="middle" fill="white" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="bold">API</text>
  <text x="850" y="340" text-anchor="middle" fill="white" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="bold">Documentation</text>
  <text x="850" y="420" text-anchor="middle" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="24">Complete reference for Fomoa AI API</text>

  <!-- Logo -->
  <text x="850" y="530" text-anchor="middle" fill="#8b5cf6" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="600">Fomoa AI</text>
</svg>`

// OG Image for Vibe
const ogVibeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0a0a0a"/>
      <stop offset="100%" style="stop-color:#1a1a2e"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#06b6d4"/>
      <stop offset="100%" style="stop-color:#8b5cf6"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- IDE mockup -->
  <rect x="100" y="80" width="700" height="470" rx="16" fill="#1e1e2e" stroke="#3b3b4f" stroke-width="2"/>

  <!-- Window controls -->
  <circle cx="130" cy="110" r="8" fill="#ff5f56"/>
  <circle cx="160" cy="110" r="8" fill="#ffbd2e"/>
  <circle cx="190" cy="110" r="8" fill="#27ca40"/>

  <!-- Sidebar -->
  <rect x="100" y="130" width="150" height="420" fill="#151520"/>
  <rect x="115" y="150" width="120" height="20" rx="4" fill="#3b3b4f"/>
  <rect x="115" y="180" width="100" height="16" rx="4" fill="#2a2a3a"/>
  <rect x="115" y="205" width="80" height="16" rx="4" fill="#2a2a3a"/>
  <rect x="115" y="230" width="110" height="16" rx="4" fill="#2a2a3a"/>

  <!-- Code area -->
  <rect x="265" y="145" width="80" height="14" rx="2" fill="#8b5cf6" opacity="0.8"/>
  <rect x="355" y="145" width="150" height="14" rx="2" fill="#a1a1aa" opacity="0.4"/>
  <rect x="280" y="170" width="120" height="14" rx="2" fill="#22d3ee" opacity="0.7"/>
  <rect x="410" y="170" width="200" height="14" rx="2" fill="#a1a1aa" opacity="0.4"/>
  <rect x="280" y="195" width="60" height="14" rx="2" fill="#4ade80" opacity="0.7"/>
  <rect x="350" y="195" width="180" height="14" rx="2" fill="#fbbf24" opacity="0.6"/>
  <rect x="280" y="220" width="100" height="14" rx="2" fill="#f472b6" opacity="0.7"/>
  <rect x="390" y="220" width="250" height="14" rx="2" fill="#a1a1aa" opacity="0.4"/>
  <rect x="265" y="245" width="40" height="14" rx="2" fill="#8b5cf6" opacity="0.8"/>

  <!-- AI suggestion bubble -->
  <rect x="400" y="290" width="380" height="120" rx="12" fill="#2a2a3a" stroke="#8b5cf6" stroke-width="2"/>
  <text x="420" y="330" fill="#8b5cf6" font-family="system-ui" font-size="14" font-weight="600">AI Suggestion</text>
  <rect x="420" y="350" width="300" height="10" rx="2" fill="#a1a1aa" opacity="0.5"/>
  <rect x="420" y="370" width="250" height="10" rx="2" fill="#a1a1aa" opacity="0.5"/>

  <!-- Text -->
  <text x="970" y="240" text-anchor="middle" fill="white" font-family="system-ui, -apple-system, sans-serif" font-size="64" font-weight="bold">Vibe</text>
  <text x="970" y="310" text-anchor="middle" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="28">AI-Powered</text>
  <text x="970" y="350" text-anchor="middle" fill="#a1a1aa" font-family="system-ui, -apple-system, sans-serif" font-size="28">Code Editor</text>

  <!-- Features -->
  <text x="970" y="450" text-anchor="middle" fill="url(#accent)" font-family="system-ui, -apple-system, sans-serif" font-size="20">Browser-based • Real-time • AI-assisted</text>

  <!-- Logo -->
  <text x="970" y="530" text-anchor="middle" fill="#8b5cf6" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="600">Fomoa AI</text>
</svg>`

async function generateImages() {
  console.log('Generating images...')

  // Generate PWA icons
  const iconSizes = [
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
    { name: 'apple-icon.png', size: 180 },
  ]

  for (const { name, size } of iconSizes) {
    const scaledSvg = iconSvg.replace('viewBox="0 0 512 512"', `viewBox="0 0 512 512" width="${size}" height="${size}"`)
    await sharp(Buffer.from(scaledSvg))
      .resize(size, size)
      .png()
      .toFile(path.join(publicDir, name))
    console.log(`Created ${name}`)
  }

  // Generate OG images
  const ogImages = [
    { name: 'og-image.png', svg: ogImageSvg },
    { name: 'og-docs.png', svg: ogDocsSvg },
    { name: 'og-vibe.png', svg: ogVibeSvg },
  ]

  for (const { name, svg } of ogImages) {
    await sharp(Buffer.from(svg))
      .resize(1200, 630)
      .png()
      .toFile(path.join(publicDir, name))
    console.log(`Created ${name}`)
  }

  console.log('All images generated successfully!')
}

generateImages().catch(console.error)
