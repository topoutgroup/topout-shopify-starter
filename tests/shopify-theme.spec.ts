import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const defaultPaths = ['/', '/collections/all', '/cart', '/search?q=test']

const paths = (process.env.SHOPIFY_SMOKE_PATHS || defaultPaths.join(','))
  .split(',')
  .map((path) => path.trim())
  .filter(Boolean)

const visualRegression = process.env.SHOPIFY_VISUAL_REGRESSION === 'true'
const baseURL = process.env.PLAYWRIGHT_BASE_URL

function screenshotName(path: string) {
  if (path === '/') return 'home.png'

  return `${path
    .replace(/^\//, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()}.png`
}

function previewURL(path: string) {
  if (!baseURL) return path

  const base = new URL(baseURL)
  const url = new URL(path, base.origin)

  for (const [key, value] of base.searchParams.entries()) {
    if (!url.searchParams.has(key)) {
      url.searchParams.set(key, value)
    }
  }

  return url.toString()
}

test.describe('Shopify theme smoke', () => {
  test.skip(!baseURL, 'PLAYWRIGHT_BASE_URL is required for Shopify preview checks')

  for (const path of paths) {
    test(`${path} renders`, async ({ page }, testInfo) => {
      const response = await page.goto(previewURL(path), { waitUntil: 'domcontentloaded' })
      expect(response?.status(), `${path} should not return a server error`).toBeLessThan(500)

      await expect(page.locator('body')).toBeVisible()

      const mainContent = page.locator('main, [role="main"]').first()
      if (await mainContent.count()) {
        await expect(mainContent).toBeVisible()
      }

      if (visualRegression) {
        await expect(page).toHaveScreenshot(screenshotName(path), { fullPage: true })
        return
      }

      const outputDir = `${testInfo.outputDir}/shopify-screenshots`
      mkdirSync(outputDir, { recursive: true })
      await page.screenshot({
        path: `${outputDir}/${screenshotName(path)}`,
        fullPage: true
      })
    })
  }
})
