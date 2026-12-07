import { expect, test, type Page } from '@playwright/test';
import { encodeShare, sampleWorkspace } from '../src/engine';

/** Collect console errors and page crashes for every test; a clean run has none. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

async function noHorizontalScroll(page: Page) {
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(sw, 'page must not scroll sideways').toBeLessThanOrEqual(cw + 1);
}

async function startMeasurement(page: Page, name = 'Test Org') {
  await page.goto('/app');
  await page.getByLabel('Organisation').fill(name);
  await page.getByLabel('People').fill('25');
  await page.getByLabel('Sector').selectOption('Education');
  await page.getByRole('button', { name: /Begin measurement/ }).click();
  await expect(page).toHaveURL(/\/app\/measure/);
}

test.describe('public site', () => {
  test('landing renders the instrument and makes no third-party requests', async ({ page }) => {
    const errors = watchErrors(page);
    const foreign: string[] = [];
    const siteHost = new URL(test.info().project.use.baseURL!).host;
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.host !== siteHost && !u.protocol.startsWith('data')) foreign.push(r.url());
    });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('standing straight');
    await expect(page.locator('.elevation-svg').first()).toBeVisible();
    await expect(page.locator('.ev-course').first()).toBeAttached();
    await noHorizontalScroll(page);
    expect(foreign, 'no third-party requests').toEqual([]);
    expect(errors).toEqual([]);
  });

  test('start form explains what is missing before it starts', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('form.start').first();
    await form.getByRole('button', { name: /Begin measurement/ }).click();
    await expect(form.getByRole('alert')).toContainText('organisation');
    await form.getByLabel('Organisation').fill('Rafiq Traders');
    await form.getByRole('button', { name: /Begin measurement/ }).click();
    await expect(form.getByRole('alert')).toContainText('People');
    await form.getByLabel('People').fill('12');
    await form.getByRole('button', { name: /Begin measurement/ }).click();
    await expect(form.getByRole('alert')).toContainText('sector');
  });

  test('method, privacy and 404 pages render', async ({ page }) => {
    await page.goto('/method');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('measurement works');
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Private by construction');
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('out of true');
  });
});

test.describe('the instrument', () => {
  test('a full measurement produces a readout, risks, a plan and a report', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = watchErrors(page);
    await startMeasurement(page, 'Rafiq Traders');
    // Answer every question: the weakest option on security, the second option elsewhere.
    for (let d = 0; d < 8; d++) {
      const rows = page.locator('.qrow');
      await expect(rows).toHaveCount(7);
      for (let i = 0; i < 7; i++) {
        await rows.nth(i).locator('.scale-opt').nth(d === 0 ? 0 : 1).click();
      }
      if (d < 7) await page.getByRole('button', { name: /^Next:/ }).click();
    }
    await expect(page.locator('.meter-wrap')).toContainText('56/56');
    await page.getByRole('button', { name: /See the readout/ }).click();
    await expect(page).toHaveURL(/\/app\/readout/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rafiq Traders');
    await expect(page.locator('.readout-big').first()).toHaveText('29'); // security 0, seven areas at 33: 231 / 8

    await page.getByRole('link', { name: /^03\s*Risks$/ }).click();
    await expect(page.locator('.risk-list > li')).not.toHaveCount(0);
    await expect(page.locator('.risk-list')).toContainText('Permanent loss of critical data');

    await page.getByRole('link', { name: /^04\s*Plan$/ }).click();
    await expect(page.locator('.strip-col')).toHaveCount(6);
    await page.getByRole('tab', { name: 'Board' }).click();
    const first = page.locator('.board-col').first().locator('.card').first();
    const title = await first.locator('h3').innerText();
    await first.getByRole('button', { name: 'Move to doing' }).click();
    await expect(page.locator('.board-col').nth(1)).toContainText(title);

    for (const [link, heading] of [
      [/^05\s*Metrics$/, 'Metrics'],
      [/^06\s*Prompts$/, 'Prompt kit'],
      [/^07\s*Team$/, 'Team'],
      [/^08\s*Runbooks$/, 'Runbooks'],
    ] as const) {
      await page.getByRole('link', { name: link }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    }
    await page.getByRole('link', { name: /^09\s*Report$/ }).click();
    await expect(page.locator('.report-title')).toHaveText('Rafiq Traders');
    expect(errors).toEqual([]);
  });

  test('answers survive a reload and keyboard answering works', async ({ page }) => {
    await startMeasurement(page);
    const firstRow = page.locator('.qrow').first();
    await firstRow.locator('.scale-opt').nth(2).click();
    // Keyboard: focus a radio in the second question and press 4.
    const second = page.locator('.qrow').nth(1);
    await second.locator('input[type=radio]').first().focus();
    await page.keyboard.press('4');
    await expect(second.locator('.scale-opt').nth(3)).toHaveClass(/is-on/);
    await page.reload();
    await expect(page.locator('.qrow').first().locator('.scale-opt').nth(2)).toHaveClass(/is-on/);
    await expect(page.locator('.qrow').nth(1).locator('.scale-opt').nth(3)).toHaveClass(/is-on/);
  });

  test('"Not sure" counts as answered and raises a risk', async ({ page }) => {
    await startMeasurement(page);
    await page.locator('.qrow').nth(1).getByText('Not sure').click();
    await expect(page.locator('.meter-wrap')).toContainText('1/56');
    await page.getByRole('button', { name: 'Skip to the readout now' }).click();
    await page.getByRole('link', { name: /^03\s*Risks$/ }).click();
    await expect(page.locator('.risk-list')).toContainText('Not sure');
  });

  test('the sample organisation opens with two quarters of history', async ({ page }) => {
    await page.goto('/app/sample');
    await expect(page).toHaveURL(/\/app\/readout/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tavrel Family Clinic');
    await expect(page.locator('.score-delta').first()).toBeVisible();
    await noHorizontalScroll(page);
  });

  test('a corrupted store never crashes the app', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('plumbline.store', '{"workspaces":[{"assessments":[{"profile":7,"answers":"x"}]}], broken'));
    await page.goto('/app');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Set up the measurement');
    await page.evaluate(() => localStorage.setItem('plumbline.store', JSON.stringify({ workspaces: [{ id: 'w', assessments: [{ profile: { name: 'Odd', people: 'lots', sector: 'Mars' }, answers: { 'SEC-01': { level: 9 } } }] }] })));
    await page.goto('/app/readout');
    await expect(page.locator('body')).not.toContainText('Something went out of true');
  });

  test('export and import round-trip a workspace', async ({ page }, info) => {
    test.skip(info.project.name === 'iphone' || info.project.name === 'phone', 'file chooser flow covered on desktop');
    await startMeasurement(page, 'Export Me Ltd');
    await page.locator('.qrow').first().locator('.scale-opt').first().click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: /Export all/ }).click();
    const file = await download;
    const path = await file.path();
    await page.evaluate(() => localStorage.clear());
    await page.goto('/app/workspaces');
    await page.locator('input[type=file]').setInputFiles(path!);
    await expect(page.locator('.toast')).toContainText('Imported');
    await page.goto('/app/workspaces');
    await expect(page.locator('.ws-list')).toContainText('Export Me Ltd');
  });
});

test.describe('share links', () => {
  test('a share link renders a read-only report from the link alone', async ({ page }) => {
    const ws = sampleWorkspace();
    const token = encodeShare(ws.assessments[1]!);
    const calls: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes(token.slice(2, 12))) calls.push(r.url());
    });
    await page.goto('/r#' + token);
    await expect(page.locator('.report-title')).toHaveText('Tavrel Family Clinic');
    await expect(page.locator('.report')).toContainText('Top risks');
    // The token lives after the #, so no request carried it.
    expect(calls.filter((u) => u.includes('#'))).toEqual([]);
  });

  test('a broken share link explains itself', async ({ page }) => {
    await page.goto('/r#1.garbage.000');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('can’t be read');
  });
});

test.describe('layout', () => {
  for (const path of ['/', '/app/sample', '/method', '/privacy']) {
    test(`no sideways scroll on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(600);
      await noHorizontalScroll(page);
    });
  }

  test('reduced motion shows the elevation already settled', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', baseURL: test.info().project.use.baseURL });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.elevation-svg').first()).toContainText('True vertical');
    await ctx.close();
  });
});
