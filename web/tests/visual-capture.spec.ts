/**
 * Visual Capture Tests for AI Agents
 *
 * These tests capture screenshots that AI agents can view to verify their UI work.
 * Run with: npx playwright test visual-capture
 * Screenshots saved to: ./screenshots/
 *
 * After running, agents can use the Read tool on the PNG files to see the UI.
 */

import { test, expect } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots')

// Ensure screenshots directory exists
test.beforeAll(async () => {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
  }
})

test.describe('Visual Captures for Agent Review', () => {

  test('capture-home-page', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    // Wait a bit for any animations
    await page.waitForTimeout(500)

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, '01-home-library.png'),
      fullPage: true,
    })
  })

  test('capture-problem-detail', async ({ page }) => {
    // Try to navigate to a problem page
    // This might need an actual problem ID in the database
    await page.goto('/problem/leetcode-207')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, '02-problem-detail.png'),
      fullPage: true,
    })
  })

  test('capture-step-mode', async ({ page }) => {
    await page.goto('/problem/leetcode-207')
    await page.waitForLoadState('networkidle')

    // Try to click step mode toggle if it exists
    const stepToggle = page.getByText('Step-by-Step')
    if (await stepToggle.isVisible()) {
      await stepToggle.click()
      await page.waitForTimeout(300)
    }

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, '03-step-mode.png'),
      fullPage: true,
    })
  })

})

/**
 * Utility test to capture a specific URL
 * Run with: CAPTURE_URL=/some/path npx playwright test capture-url
 */
test('capture-url', async ({ page }) => {
  const url = process.env.CAPTURE_URL || '/'
  const filename = process.env.CAPTURE_NAME || 'custom-capture.png'

  await page.goto(url)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)

  await page.screenshot({
    path: path.join(SCREENSHOTS_DIR, filename),
    fullPage: true,
  })

  console.log(`Screenshot saved: screenshots/${filename}`)
})
