const { test, expect } = require('@playwright/test');

test('same-length changes, decimals, percent deletion and repeated editing stay stable', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const number = page.getByRole('textbox', { name: 'Ячейка 10', exact: true });
  const percent = page.getByRole('textbox', { name: 'Ячейка 12', exact: true });
  for (let index = 0; index < 100; index += 1) {
    await number.fill(index % 2 ? '25' : '26');
    await page.getByRole('textbox', { name: 'Заголовок 2' }).fill(index % 2 ? 'Смена 3' : 'Смена 4');
  }
  await number.fill('12,75');
  await expect(number).toHaveValue('12.75');
  await percent.fill('99.4');
  await percent.press('Home');
  await percent.press('Delete');
  await expect(percent).toHaveValue('9.4');
  await percent.fill('');
  await expect(percent).toHaveValue('');
  await percent.fill('56,7%');
  await expect(percent).toHaveValue('56.7');
  await page.getByRole('textbox', { name: 'Комментарий' }).fill('Первая строка\nВторая строка');
  await expect(page.getByRole('table')).toBeVisible();
  expect(errors).toEqual([]);
});

test('production countdown resets on new edits and emits one payload', async ({ page }) => {
  const errors = [], sent = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', async message => {
    if (message.text().startsWith('Вывод данных:')) sent.push(await message.args()[1].jsonValue());
  });
  await page.goto('/');
  await page.clock.install();
  const number = page.getByRole('textbox', { name: 'Ячейка 10', exact: true });
  await number.fill('25');
  await page.clock.runFor(5000);
  await expect(page.getByRole('status')).toContainText('через 10 секунд');
  await page.clock.runFor(3000);
  await number.fill('26');
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.clock.runFor(5000);
  for (let i = 0; i < 10; i += 1) await page.clock.runFor(1000);
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toEqual({ 10: '26' });
  await page.clock.runFor(60000);
  expect(sent).toHaveLength(1);
  await number.fill('24');
  await page.clock.runFor(5000);
  for (let i = 0; i < 10; i += 1) await page.clock.runFor(1000);
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1]).toEqual({ 10: '24' });
  expect(errors).toEqual([]);
});

test('reverting edits cancels output and the progress bar stays inside a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.clock.install();
  const number = page.getByRole('textbox', { name: 'Ячейка 10', exact: true });
  await number.fill('25');
  await page.clock.runFor(5000);
  const progress = await page.getByRole('progressbar').boundingBox();
  expect(progress.x).toBeGreaterThanOrEqual(0);
  expect(progress.x + progress.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await number.fill('24');
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.clock.runFor(60000);
  await expect(page.getByRole('status')).toHaveCount(0);
});
