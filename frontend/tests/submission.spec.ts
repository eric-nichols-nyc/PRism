import { expect, test } from '@playwright/test'

const prUrl = 'https://github.com/owner/repo/pull/123'

test('accepts edits without the backend', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => {
    if (['fetch', 'xhr'].includes(request.resourceType())) requests.push(request.url())
  })

  await page.goto('/')
  await expect(page.getByRole('banner')).toContainText('PRism')
  await expect(page.getByText(/public repositories only/i)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Preview' })).toBeVisible()

  const field = page.getByRole('textbox', { name: 'GitHub pull request URL' })
  await field.fill(prUrl)
  await field.press('Backspace')
  await expect(field).toHaveValue(prUrl.slice(0, -1))
  expect(requests).toEqual([])
})

test('unavailable preview preserves the URL and sends nothing', async ({ page }) => {
  await page.goto('/')
  const field = page.getByRole('textbox')
  const preview = page.getByRole('button', { name: 'Preview' })
  const explanation = page.getByText(/preview is unavailable/i)
  await expect(preview).toBeDisabled()
  await expect(explanation).toBeVisible()
  await field.fill(prUrl)
  await page.evaluate(() => document.fonts.ready)

  const initialText = await page.getByRole('main').innerText()
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  const actions = [
    () => preview.click({ force: true }), // Send a real click despite aria-disabled.
    () => field.press('Enter'),
    () => preview.press('Enter'),
    () => preview.press('Space'),
  ]

  for (const activate of actions) {
    await activate()
    await expect(page).toHaveURL('/')
    await expect(field).toHaveValue(prUrl)
    await expect(explanation).toBeVisible()
    expect(await page.getByRole('main').innerText()).toBe(initialText)
    expect(requests).toEqual([])
  }
})

for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 640 }]) {
  test(`fits the submission controls at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/')
    const field = page.getByRole('textbox')
    await expect(field).toBeVisible()

    if (viewport.width === 320) {
      const longUrl = `https://github.com/example/${'long-repo-'.repeat(8)}app/pull/123`
      await field.focus()
      await page.keyboard.insertText(longUrl)
      await expect(field).toHaveValue(longUrl)
      await field.press('Home')
      await field.press('Delete')
      await field.press('End')
      await field.press('Backspace')
      await expect(field).toHaveValue(longUrl.slice(1, -1))
    }

    const main = (await page.getByRole('main').boundingBox())!
    expect(main.width).toBeLessThanOrEqual(1000)
    expect(main.x * 2 + main.width).toBeCloseTo(viewport.width, 0)
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', viewport.width)

    const header = page.getByRole('banner')
    const input = page.locator('.url-field')
    const preview = page.getByRole('button')
    for (const control of [header, input, preview]) {
      await expect(control).toBeInViewport({ ratio: 1 })
    }
    const banner = (await header.boundingBox())!
    const url = (await input.boundingBox())!
    const button = (await preview.boundingBox())!
    expect(banner.y + banner.height).toBeLessThanOrEqual(url.y)
    expect(url.x + url.width <= button.x || url.y + url.height <= button.y).toBe(true)
  })
}

test('keyboard focus moves between the named controls without changing the URL', async ({ page }) => {
  await page.goto('/')
  const field = page.getByRole('textbox', { name: 'GitHub pull request URL' })
  const preview = page.getByRole('button', { name: 'Preview' })
  await expect(preview).toHaveAccessibleDescription(/preview is unavailable/i)

  await page.keyboard.press('Tab')
  await expect(field).toBeFocused()
  await expect(page.locator('.url-field')).toHaveCSS('outline-style', 'solid')
  await field.fill(prUrl)
  await page.keyboard.press('Tab')
  await expect(preview).toBeFocused()
  await expect(preview).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Shift+Tab')
  await expect(field).toBeFocused()
  await expect(field).toHaveValue(prUrl)
})

test('reduced motion keeps focus and availability clear without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const explanation = page.getByText(/preview is unavailable/i)
  await expect(explanation).toBeVisible()
  for (const control of [page.locator('.url-field'), page.getByRole('button')]) {
    await page.keyboard.press('Tab')
    await expect(control).toHaveCSS('outline-style', 'solid')
    await expect(control).toHaveCSS('transition-duration', '0s')
    await expect(explanation).toBeVisible()
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  }
})
