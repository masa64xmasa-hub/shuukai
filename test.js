const { chromium } = require('playwright');

(async () => {
  const url = process.env.FORM_URL;
  const count = Number(process.env.LOOP_COUNT || 1);
  const delay = Number(process.env.DELAY_MS || 2000);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (let i = 1; i <= count; i++) {
    console.log(`[${i}/${count}] フォームにアクセス中...`);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    // 3題目の4つ目を選択（0から数えて3番目）
    const choices = page.locator('input[type="radio"]');
    await choices.nth(3).click();

    // 4〜12題目が展開されるのを待機
    await page.waitForTimeout(1500);

    // 記述欄のうち、一番最後（＝11題目）に入力（日本語・英語両対応）
    const textBoxes = page.getByPlaceholder(/回答を入力してください|Enter your answer/);
    await textBoxes.last().fill('君が代/作曲者不明');

    // 送信ボタンをクリック（日本語・英語両対応）
    await page.getByRole('button', { name: /送信|Submit/ }).click();

    await page.waitForTimeout(2000);
    console.log(`[${i}/${count}] 送信完了`);

    if (i < count) {
      await page.waitForTimeout(delay);
    }
  }

  await browser.close();
})();
