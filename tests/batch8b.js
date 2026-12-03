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
  } finally {
    await page.close();
  }
};
