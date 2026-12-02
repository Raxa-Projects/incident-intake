const { pathToFileURL } = require('url');
const path = require('path');
const checks = {};

checks["2B1"] = async page => {
  const sheet = await page.evaluate(async () => (await buildWorkbook(2026, []).text()).split('sheet3.xml<?xml')[1].split('sheet4.xml<?xml')[0]);
  const expected = ['Employees, former employees', 'I certify that I have examined', 'Los empleados', 'Certifico que he examinado', 'Signature', 'Firma', 'Date', 'Fecha', 'Title', 'Cargo', 'Phone', 'Teléfono'];
  for (const phrase of expected) require('assert').ok(sheet.includes(phrase), phrase);
};

checks["2B2"] = async page => {
  const actual = await page.evaluate(() => {
    const permanent = { status: 'permanent', effective: '2026-03-12' };
    return [[], [{ status: 'away', effective: '2026-03-02' }]].map(prior => {
      const inc = { data: { injuryDate: '2026-03-01', recordable: 'yes' }, updates: [...prior, permanent] };
      const c = countDays(inc);
      return [c.away, c.restr, classify(inc, c)];
    });
  });
  require('assert').deepStrictEqual(actual, [[0, 1, 'I'], [10, 1, 'H']]);
};

// Next regression

async function runChecks(browser, ok, only) {
  for (const [id, check] of Object.entries(checks)) {
    if (only && id !== only) continue;
    const page = await browser.newPage();
    try {
      await page.goto(pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href);
      await page.waitForSelector('#demo');
      await check(page);
      ok(true, id);
    } catch (error) {
      ok(false, id + ' ' + error.message);
    } finally {
      await page.close();
    }
  }
}
module.exports = runChecks;
if (require.main === module) {
  (async () => {
    const browser = await require('playwright').chromium.launch();
    try {
      await runChecks(browser, (pass, message) => {
        console.log((pass ? 'PASS ' : 'FAIL ') + message);
        if (!pass) process.exitCode = 1;
      }, process.argv[2]);
    } finally { await browser.close(); }
  })();
}
