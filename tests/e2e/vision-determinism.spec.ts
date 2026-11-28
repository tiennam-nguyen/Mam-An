import { expect, test, type Page } from './fixtures';
import sharp from 'sharp';

async function createDeterministicPng() {
  return sharp({
    create: { width: 48, height: 48, channels: 3, background: '#f5efe6' },
  })
    .png()
    .toBuffer();
}

async function uploadFixture(page: Page, buffer: Buffer) {
  await page.goto('/meal/new');
  await page
    .getByLabel('Chọn ảnh bữa ăn')
    .setInputFiles({ name: 'meal.png', mimeType: 'image/png', buffer });
  await expect(
    page.getByRole('button', { name: 'Phân tích trực tiếp', exact: true }),
  ).toBeEnabled();
}

test.describe('vision canonicalization and session image memoization', () => {
  test.use({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });

  test('canonicalizes dish alias, memoizes identical session image without raw bytes, and persists user correction/portion/save/reload', async ({
    page,
  }) => {
    let networkCalls = 0;
    await page.route('**/api/v2/vision/analyze-meal', (route) => {
      networkCalls++;
      return route.fulfill({
        json: {
          request_id: 'req-bun-alias',
          schema_version: '2',
          candidates: [
            {
              raw_name: 'bún với thịt nướng',
              suggested_portion_multiplier: 1,
              suggested_portion_label: null,
              provider_confidence: 0.85,
            },
          ],
        },
        headers: { 'Cache-Control': 'no-store' },
      });
    });

    const imageBuffer = await createDeterministicPng();

    // First analysis: calls network once and canonicalizes "bún với thịt nướng" -> "Bún thịt nướng"
    await uploadFixture(page, imageBuffer);
    await page
      .getByRole('button', { name: 'Phân tích trực tiếp', exact: true })
      .click();

    await expect(
      page.getByRole('heading', { name: 'Bún thịt nướng', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('status')).toContainText('Cần xem lại');
    await expect(
      page.getByRole('button', { name: 'Lưu bữa ăn', exact: true }),
    ).toBeDisabled();
    expect(networkCalls).toBe(1);

    // Check sessionStorage holds normalized result only (no raw image / data:image)
    const cachedEntries = await page.evaluate(() => {
      const entries: { key: string; value: string }[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key?.startsWith('mam-an:vision:v1:')) {
          entries.push({ key, value: sessionStorage.getItem(key) ?? '' });
        }
      }
      return entries;
    });
    expect(cachedEntries).toHaveLength(1);
    expect(cachedEntries[0]!.value).not.toContain('data:image');
    expect(JSON.parse(cachedEntries[0]!.value)).toMatchObject({
      version: 1,
      candidates: [{ rawName: 'bún với thịt nướng' }],
    });

    // Second analysis with the exact same image in the same session: cache hit (0 extra network calls)
    await uploadFixture(page, imageBuffer);
    await page
      .getByRole('button', { name: 'Phân tích trực tiếp', exact: true })
      .click();

    await expect(
      page.getByRole('heading', { name: 'Bún thịt nướng', exact: true }),
    ).toBeVisible();
    expect(networkCalls).toBe(1);

    // User reviews/corrects to deterministic catalog entry + portion -> save -> reload -> history
    await page.getByLabel('Tên thành phần', { exact: true }).fill('Cơm trắng');
    await page.getByLabel('Chọn thực phẩm phù hợp').selectOption('rice');
    await page.getByRole('button', { name: /^(50 g|25 g|0,5 cốc)/ }).click();
    await expect(page.getByTestId('carb-total')).toHaveText('23,2 g');

    await page.getByRole('button', { name: 'Lưu bữa ăn', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Bữa ăn đã lưu' }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByText('23,2 g carb', { exact: true })).toBeVisible();
    await page.goto('/history');
    await expect(
      page.getByRole('heading', { name: 'Cơm trắng', exact: true }),
    ).toBeVisible();
  });

  test('never false-maps Bún gà to Bún thịt nướng and keeps low-confidence output editable', async ({
    page,
  }) => {
    await page.route('**/api/v2/vision/analyze-meal', (route) =>
      route.fulfill({
        json: {
          request_id: 'req-chicken',
          schema_version: '2',
          candidates: [
            {
              raw_name: 'Bún gà',
              suggested_portion_multiplier: 1,
              suggested_portion_label: null,
              provider_confidence: 0.45,
            },
          ],
        },
        headers: { 'Cache-Control': 'no-store' },
      }),
    );

    await uploadFixture(page, await createDeterministicPng());
    await page
      .getByRole('button', { name: 'Phân tích trực tiếp', exact: true })
      .click();

    await expect(
      page.getByRole('heading', { name: 'Bún gà', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Bún thịt nướng', exact: true }),
    ).toHaveCount(0);
    await expect(page.getByRole('status')).toContainText('Cần xem lại');
    await expect(
      page.getByRole('button', { name: 'Lưu bữa ăn', exact: true }),
    ).toBeDisabled();

    // User can edit the unmatched low-confidence label and save
    await page
      .getByLabel('Tên thành phần', { exact: true })
      .fill('Bún thịt nướng');
    await expect(
      page.getByRole('button', { name: 'Lưu bữa ăn', exact: true }),
    ).toBeEnabled();
    await page.getByRole('button', { name: 'Lưu bữa ăn', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Bữa ăn đã lưu' }),
    ).toBeVisible();
  });
});
