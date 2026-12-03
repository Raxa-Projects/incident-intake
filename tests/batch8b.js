const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = async function batch8b(browser, ok) {
  const page = await browser.newPage();
  try {
    await page.goto(pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href);
    const notes = await page.evaluate(() => UI.smallEmployer);
    for (const note of notes) assert.match(note, /29 CFR 1904.39/);
    ok(true, 'L1 small employer guidance cites the severe reporting rule in both languages');
    assert.match(await page.evaluate(() => UI.n5[1]), /ayuda que se ofreció/);
    ok(true, 'L2 next steps document the assistance offered');
    assert.match(await page.evaluate(() => attorneyHtml()), /consult an attorney/);
    ok(true, 'L3 judgment note points to an attorney');
    const readme = fs.readFileSync(path.join(__dirname, '../README.md'), 'utf8');
    assert.match(readme, /## Features\s+Incident Intake gives general information/);
    ok(true, 'L4 Features opens with the scope of the information');
    assert.equal(await page.evaluate(() => outcomeLabels.loc[0]), 'Loss of consciousness');
    ok(true, 'C1 uses short outcome labels');
    for (const keys of [['sev8'], ['sev24'], ['sev8', 'sev24']]) {
      const lines = await page.evaluate(keys => {
        const box = document.createElement('div');
        box.innerHTML = bannersHtml({}, keys);
        return [...box.querySelector('[data-sev]').children].slice(0, keys.length).map(el => el.textContent);
      }, keys);
      for (const line of lines) assert.match(line, /^⚠ .*1-800-321-OSHA \(6742\)$/);
    }
    ok(true, 'C2 gives each deadline its own warning and phone number');
  } finally {
    await page.close();
  }
};
