/**
 * Component-Level Visual Captures
 *
 * These tests render individual components in isolation for agent review.
 * Useful for iterating on specific UI elements.
 */

import { test } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots', 'components')

test.beforeAll(async () => {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
  }
})

test.describe('Component Captures', () => {

  test('capture-code-block', async ({ page }) => {
    // Navigate to a page with a code block or create a test page
    await page.goto('/problem/leetcode-207')
    await page.waitForLoadState('networkidle')

    // Try to find and screenshot just the code block
    const codeBlock = page.locator('pre').first()
    if (await codeBlock.isVisible()) {
      await codeBlock.screenshot({
        path: path.join(SCREENSHOTS_DIR, 'code-block.png'),
      })
    }
  })

  test('capture-insight-block', async ({ page }) => {
    await page.goto('/problem/leetcode-207')
    await page.waitForLoadState('networkidle')

    // Look for insight block (has the lightbulb emoji or insight styling)
    const insightBlock = page.locator('[class*="insight"], :has-text("💡")').first()
    if (await insightBlock.isVisible()) {
      await insightBlock.screenshot({
        path: path.join(SCREENSHOTS_DIR, 'insight-block.png'),
      })
    }
  })

  test('capture-visualization', async ({ page }) => {
    await page.goto('/problem/leetcode-207')
    await page.waitForLoadState('networkidle')

    // Look for array visualization
    const vizBlock = page.locator('[class*="viz"], [class*="array"]').first()
    if (await vizBlock.isVisible()) {
      await vizBlock.screenshot({
        path: path.join(SCREENSHOTS_DIR, 'visualization.png'),
      })
    }
  })

  test('capture-comparison-table', async ({ page }) => {
    await page.goto('/problem/leetcode-207')
    await page.waitForLoadState('networkidle')

    const table = page.locator('table').first()
    if (await table.isVisible()) {
      await table.screenshot({
        path: path.join(SCREENSHOTS_DIR, 'comparison-table.png'),
      })
    }
  })

})
