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

    // 4〜12題目が展開されるのを待機
    await page.waitForTimeout(1500);

    // 「11.」で始まる質問のすぐ後ろにある入力欄を直接指定して入力
    const q11Input = page.locator('div:has-text("11.") >> xpath=following::input[1] | div:has-text("11.") >> xpath=following::textarea[1]').first();
    // もし上記でヒットしない場合に備え、表示されている入力欄の最後から2番目・または最後を狙うフォールバック
    const visibleInputs = page.locator('input:visible, textarea:visible').filter({ hasNot: page.locator('[type="radio"], [type="checkbox"]') });
    
    const inputCount = await visibleInputs.count();
    console.log(`表示されている記述欄の数: ${inputCount}`);
    // 全12題展開時は、11題目がページ内で一番最後の記述欄（12題目は選択式のため）
    await visibleInputs.last().fill('君が代/作曲者不明');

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
