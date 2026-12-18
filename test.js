const { chromium } = require('playwright');

(async () => {
  const url = process.env.FORM_URL;
  const count = Number(process.env.LOOP_COUNT || 1);
  const delay = Number(process.env.DELAY_MS || 2000);
  // 画面から渡された操作リスト（JSON配列）
  const actions = JSON.parse(process.env.ACTIONS_JSON || '[]');

  const browser = await chromium.launch();
  const page = await browser.newPage();

  for (let i = 1; i <= count; i++) {
    console.log(`[${i}/${count}] アクセス中: ${url}`);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    for (const act of actions) {
      if (act.type === 'choice') {
        // ラジオボタン・チェックボックス（Google/MS両対応）
        const choices = page.locator('input[type="radio"], input[type="checkbox"], [role="radio"], [role="checkbox"]');
        const choiceCount = await choices.count();
        console.log('見つかった選択肢の数:', choiceCount, '指定index:', act.index);
        await choices.nth(Number(act.index)).click();
        await page.waitForTimeout(800); // 分岐展開用待機
      } else if (act.type === 'text') {
        // 記述欄（ラジオ・チェックボックス・hidden以外のinputとtextareaを対象）
        const inputs = page.locator('input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]), textarea');
        const inputCount = await inputs.count();
        console.log('見つかった入力欄の数:', inputCount, '指定index:', act.index);
        if (inputCount > Number(act.index)) {
          await inputs.nth(Number(act.index)).fill(act.value, { timeout: 10000 });
        } else {
          console.log('指定したindexの入力欄が見つかりませんでした');
        }
      } else if (act.type === 'wait') {
        await page.waitForTimeout(Number(act.ms || 1000));
      }
    }

    // 送信ボタン（Google/MSの日英表記に対応）
    const submitBtn = page.locator('[role="button"], button').filter({ hasText: /送信|Submit/ }).last();
    await submitBtn.click();

    await page.waitForTimeout(2000);
    console.log(`[${i}/${count}] 送信完了`);

    if (i < count) {
      await page.waitForTimeout(delay);
    }
  }

  await browser.close();
})();
