/**
 * Visual Capture Utility for AI Agents
 *
 * Each agent gets an isolated screenshot directory based on a unique session ID.
 * This prevents agents working in parallel from seeing each other's screenshots.
 *
 * Usage:
 *   npx ts-node tests/capture.ts <session-id> <url> [screenshot-name]
 *
 * Example:
 *   npx ts-node tests/capture.ts agent-abc123 /problem/leetcode-207 problem-view
 *   → Saves to: screenshots/agent-abc123/problem-view.png
 */

import { chromium } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

async function capture() {
  const [,, sessionId, url, name = 'capture'] = process.argv

  if (!sessionId || !url) {
    console.error('Usage: npx ts-node tests/capture.ts <session-id> <url> [name]')
    console.error('Example: npx ts-node tests/capture.ts my-session /problem/123 detail')
    process.exit(1)
  }

  // Each agent gets its own directory
  const screenshotsDir = path.join(__dirname, '..', 'screenshots', sessionId)
  fs.mkdirSync(screenshotsDir, { recursive: true })

  const screenshotPath = path.join(screenshotsDir, `${name}.png`)

  console.log(`Capturing ${url} → ${screenshotPath}`)

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })

  try {
    await page.goto(`http://localhost:3000${url}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500) // Let animations settle

    await page.screenshot({ path: screenshotPath, fullPage: true })

    console.log(`✓ Screenshot saved: ${screenshotPath}`)
  } catch (error) {
    console.error(`✗ Failed: ${error}`)
    process.exit(1)
  } finally {
    await browser.close()
  }
}

capture()
