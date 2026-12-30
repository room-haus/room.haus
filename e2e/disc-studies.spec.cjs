const {test, expect} = require('@playwright/test');

async function launch(page) {
  await page.goto('/labs/#experiences');
  await page.getByLabel('Username').fill('admin');
  await page.getByLabel('Password', {exact: true}).fill('BigSmall');
  await page.getByRole('button', {name: 'Enter labs'}).click();
  const open = page.getByRole('button', {name: /Open Disc Studies/});
  await expect(open).toBeVisible();
  await expect(page.locator('.disc-studies')).toHaveCount(0);
  await open.click();
  const app = page.locator('.disc-studies');
  await expect(app.getByRole('heading', {name: 'Soft Disc'})).toBeVisible();
  return {app, open};
}

test('disc gestures share playback and exit releases the player', async ({page}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const {app, open} = await launch(page);
  const audio = app.locator('audio');
  const canvas = app.locator('#art');
  await expect(app.locator('.shadow')).toHaveCount(1);
  await app.getByRole('button', {name: 'Play', exact: true}).click();
  await expect.poll(() => audio.evaluate((a) => a.currentTime)).toBeGreaterThan(0);
  for (const [i, title] of ['Soft Disc', 'Echo Stack', 'Phase Bloom'].entries()) {
    if (i) await app.getByRole('button', {name: 'Next study'}).click();
    await expect(app.locator('h1')).toHaveText(title);
    await canvas.focus();
    await page.keyboard.down('ArrowUp');
    await expect(app.locator('#gesture')).toHaveText(['Slowing down', 'Adding echo', 'Sweeping filter'][i]);
    if (!i) await expect.poll(() => audio.evaluate((a) => a.playbackRate)).toBeLessThan(1);
    await page.keyboard.up('ArrowUp');
    await expect(app.locator('#gesture')).toHaveText(/^Drag/);
    await expect(audio).toHaveJSProperty('playbackRate', 1);
    await expect(audio).toHaveJSProperty('paused', false);
  }
  const oldAudio = await audio.elementHandle();
  await app.getByRole('button', {name: 'Back to Labs'}).click();
  await expect(open).toBeFocused();
  expect(await oldAudio.evaluate((a) => a.paused && !a.hasAttribute('src'))).toBe(true);
  await open.click();
  await expect(app.locator('audio')).toHaveJSProperty('paused', true);
  await expect(app.locator('h1')).toHaveText('Soft Disc');
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  expect(errors).toEqual([]);
});

test('local file, invalid audio recovery and nested help dialog', async ({page}) => {
  const {app, open} = await launch(page);
  const file = app.locator('#file');
  await file.setInputFiles({name: 'broken.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('broken')});
  await expect(app.locator('.notice')).toBeVisible();
  await expect(app.locator('#name')).toHaveText('Return Signal');
  await file.setInputFiles('src/experiences/disc-studies/return.mp3');
  await expect(app.locator('#source')).toHaveText('Local audio');
  await expect(app.locator('audio')).toHaveAttribute('src', /^blob:/);
  const info = app.getByRole('button', {name: 'About Disc Studies'});
  await info.click();
  await page.keyboard.press('Escape');
  await expect(info).toBeVisible();
  await info.click();
  await app.getByRole('button', {name: /Use original loop/}).click();
  await expect(app.locator('#name')).toHaveText('Return Signal');
  await app.getByRole('button', {name: 'Back to Labs'}).click();
  await expect(open).toBeFocused();
});
