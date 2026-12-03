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
  } finally {
    await page.close();
  }
};
