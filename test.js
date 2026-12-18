const { chromium } = require('playwright');

(async () => {
  // GitHub Actionsから受け取るパラメータ
  const url = process.env.FORM_URL;
  const count = Number(process.env.LOOP_COUNT || 1);
  const delay = Number(process.env.DELAY_MS || 2000);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (let i = 1; i <= count; i++) {
    console.log(`[${i}/${count}] フォームにアクセス中...`);
    await page.goto(url, { waitUntil: 'networkidle' });

    // --- ここからフォームの入力操作（質問構成に合わせて調整） ---

    // 例1: 1つ目のテキスト入力欄に入力する場合
    // await page.locator('input[type="text"]').first().fill(`テスト回答 #${i}`);

    // 例2: ラジオボタン（選択肢）をラベル名でクリックする場合
    // await page.getByRole('radio', { name: '選択肢1' }).click();

    // 送信ボタンをクリック（「送信」または「Submit」）
    await page.getByRole('button', { name: /送信|Submit/ }).click();

    // 送信完了画面が出るまで少し待機
    await page.waitForTimeout(2000);
    console.log(`[${i}/${count}] 送信完了`);

    if (i < count) {
      await page.waitForTimeout(delay);
    }
  }

  await browser.close();
})();
