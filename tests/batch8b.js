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
    await page.click('#demo');
    await page.waitForSelector('[data-open]');
    await page.evaluate(async () => {
      SETTINGS.business.state = 'CA';
      SETTINGS.peakEmp = { [YEAR - 1]: 10 };
      const [sample] = await loadYear(YEAR, 'EI');
      const data = { ...sample.data, death: 'yes', workRelated: 'yes', treatment: 'first' };
      for (const key of ['daysAway','restricted','loc','significant','amputation','eyeLoss','sharps']) data[key] = 'no';
      DRAFT = { mode: 'new', type: 'EI', step: wizOf('EI').indexOf('outcome'), data, files: [], sign: {} };
      go('wizard'); await RENDERING;
    });
    for (const lang of ['en', 'es']) {
      for (const [screen, owner] of [['wizard', '#sug'], ['logs', '#recordAccess'], ['setup', '#exNote']]) {
        await page.evaluate(async ([lang, screen]) => { LANG = lang; go(screen); await RENDERING; }, [lang, screen]);
        const note = await page.evaluate(() => L(attorneyNote));
        const visible = await page.locator('#app').innerText();
        assert.equal(visible.split(note).length - 1, 1, screen + ' ' + lang);
        assert.ok((await page.locator(owner).innerText()).includes(note));
      }
    }
    ok(true, 'F1 outcome, logs and setup each show one attorney note at the highest priority location in both languages');
    for (const lang of ['en', 'es']) {
      await page.evaluate(async lang => { LANG = lang; go('logs'); await RENDERING; }, lang);
      const attribution = lang === 'en' ? 'OSHA requires employers' : 'OSHA exige que los empleadores';
      const accessNotes = await page.locator('#recordAccess p:not(.attorney-note)').allInnerTexts();
      assert.equal(accessNotes.length, 5);
      for (const note of accessNotes) assert.ok(note.includes(attribution));
      assert.match(await page.locator('#smallEmployerLine').innerText(), /29 CFR 1904\.39/);
      assert.ok((await page.evaluate(() => t('yeNote'))).startsWith(attribution));
    }
    ok(true, 'F2 attributes the access and posting rules to OSHA and cites severe reporting in both languages');
  } finally {
    await page.close();
  }
};
