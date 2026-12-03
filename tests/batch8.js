const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = async function batch8(browser, ok) {
  const page = await browser.newPage();
  try {
    await page.clock.setFixedTime(new Date('2026-10-15T12:00:00Z'));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href);
    await page.click('#demo');
    await page.waitForSelector('[data-open]');
    for (const type of ['EI', 'VA', 'PD', 'TP']) {
      await page.evaluate(async type => { await startDraft(type); await RENDERING; }, type);
      assert.equal(await page.locator('[data-f^="reporter"]').count(), 0);
      await page.evaluate(async () => {
        const inc = (await loadYear(YEAR, DRAFT.type))[0];
        Object.assign(DRAFT.data, inc.data, { caDue: today() });
        DRAFT.step = wizOf(DRAFT.type).indexOf('sign');
        await render();
      });
      await page.fill('#sName', 'Sample Signer'); await page.fill('#sTitle', 'Sample Title'); await page.fill('#sPhone', '555-0108');
      await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#doneDemo');
      const data = await page.evaluate(async () => (await findCase(VIEW.arg)).data);
      assert.deepEqual([data.reporterName, data.reporterTitle, data.reporterPhone], ['Sample Signer', 'Sample Title', '555-0108']);
    }
    ok(true, 'E1 signer supplies the reporter fields for all four reports');
  } finally { await page.close(); }
};
