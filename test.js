const { chromium } = require('playwright');

(async () => {
  const url = process.env.FORM_URL;
  const count = Number(process.env.LOOP_COUNT || 1);
  const delay = Number(process.env.DELAY_MS || 2000);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (let i = 1; i <= count; i++) {
    console.log(`[${i}/${count}] フォームにアクセス中...`);
    await page.goto(url, { waitUntil: 'networkidle' });

    // 質問ブロックの一覧を取得（0番目が1題目、2番目が3題目、10番目が11題目）
    const questions = page.getByRole('listitem');

    // 3題目（インデックス2）：4個中4個目の選択肢をクリック（インデックス3）
    // ※ラジオボタンとチェックボックスの両方に対応
    const q3 = questions.nth(2);
    await q3.locator('[role="radio"], [role="checkbox"]').nth(3).click();

    // 11題目（インデックス10）：「君が代/作曲者不明」と入力
    // ※1行テキストと複数行テキストの両方に対応
    const q11 = questions.nth(10);
    await q11.locator('input, textarea').first().fill('君が代/作曲者不明');

    // 送信ボタンをクリック
    await page.getByRole('button', { name: /送信|Submit/ }).click();

    // 送信完了画面が出るまで待機
    await page.waitForTimeout(2000);
    console.log(`[${i}/${count}] 送信完了`);

    if (i < count) {
      await page.waitForTimeout(delay);
    }
  }

  await browser.close();
})();
