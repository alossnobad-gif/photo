// Smoke test the single HTML artifact in isolated Chromium contexts.
// Usage: node scripts/check-habitat-ui.mjs [dist/habitat.html]
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {chromium} from '@playwright/test'

const artifact = resolve(process.argv[2] || 'dist/habitat.html')
const entry = 'http://localhost/habitat.html'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-unsafe-swiftshader']
})
try {
  for (const viewport of [{width:1440, height:900}, {width:390, height:844}]) {
    const page = await browser.newPage({viewport})
    const errors = []
    page.setDefaultTimeout(60000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()) })
    await page.route('**/*', route => {
      if (route.request().url() === entry) return route.fulfill({path:artifact})
      errors.push('Unexpected external request: ' + route.request().url().slice(0,100))
      return route.abort()
    })
    await page.goto(entry)
    assert.equal(page.url(), entry)
    assert.match(await page.title(), /万物生境/)
    await page.locator('.pond-world canvas[data-ready=yes]').waitFor()
    await page.getByRole('heading',{name:'初生之塘'}).waitFor()
    await page.locator('.open-map').click()
    await page.locator('.regions button:disabled').first().waitFor()
    assert.equal(await page.locator('.regions button:disabled').count(), 2)
    const dialog = page.locator('dialog.eco-map')
    await dialog.locator('img').evaluateAll(images => Promise.all(images.map(i => i.decode())))
    assert.equal(await dialog.locator('img').count(), 9)
    assert.ok(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth+1))
    await page.locator('.eco-grid button').filter({hasText:'小鱼'}).click()
    const button = name => page.getByRole('button',{name, exact:true})
    await button('送入识别队列').click()
    await button('确认入馆').click()
    await button('回到生境').waitFor()
    await page.getByText('已保存到本机',{exact:true}).waitFor()
    await page.reload()
    await page.locator('.open-map').click()
    await dialog.getByText('查看原片',{exact:true}).waitFor()
    await page.keyboard.press('Escape')
    await dialog.waitFor({state:'detached'})
    assert.deepEqual(errors, [])
    console.log(viewport.width, 'px: OK')
    await page.close()
  }
} finally {
  await browser.close()
}
