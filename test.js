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
    const choices = page.locator('input[type="radio"], [role="radio"]');
    await choices.nth(3).click();

    // 4〜12題目が画面に展開されるのを待機
    await page.waitForTimeout(1000);

    // 11題目の記述欄に入力（全12題展開時の8番目の記述欄＝インデックス7）
    const textInputs = page.locator('input[type="text"], textarea');
    await textInputs.nth(7).fill('君が代/作曲者不明');

    // 送信ボタンをクリック
    await page.getByRole('button', { name: '送信' }).click();

    await page.waitForTimeout(2000);
    console.log(`[${i}/${count}] 送信完了`);

    if (i < count) {
      await page.waitForTimeout(delay);
    }
  }

  await browser.close();
})();
