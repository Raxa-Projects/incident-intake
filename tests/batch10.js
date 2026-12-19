// Regression checks for the 2026-12-12 outside review majors that were still open on main.
// All data is made up.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const FILE = pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href;

module.exports = async function batch10(browser, ok) {
  // ---- M1: two saves at the same time never share a case number ----
  {
    const page = await browser.newPage();
    try {
      await page.goto(FILE);
      await page.click('#demo');
      await page.waitForSelector('[data-open]');
      const r = await page.evaluate(async () => {
        const [sample] = await loadYear(YEAR, 'EI');
        const make = name => { const c = structuredClone(sample); for (const k of ['caseNo', 'folder', 'folderName', 'submissionId', 'voids', 'amendments']) delete c[k]; c.files = []; c.updates = []; c.data.empName = name; c.data.privacy = 'no'; return c; };
        const before = (await loadYear(YEAR, 'EI')).length;
        const a = make('John Doe'), b = make('Bob Smith');
        await Promise.all([saveIncident(a, [], true), saveIncident(b, [], true)]);
        const after = await loadYear(YEAR, 'EI');
        return { a: a.caseNo, b: b.caseNo, added: after.length - before, both: [a.caseNo, b.caseNo].every(n => after.some(i => i.caseNo === n)) };
      });
      assert.notEqual(r.a, r.b, 'the two reports got different case numbers');
      assert.equal(r.added, 2, 'both reports are on the list');
      assert.equal(r.both, true, 'neither report is hidden behind the other');
      ok(true, 'M1 two saves at once get their own case numbers and both stay on the logs');
    } finally { await page.close(); }
  }

  // ---- M2, M3, M4, M5, M6: the logic behind the review's other majors ----
  {
    const page = await browser.newPage();
    try {
      await page.goto(FILE);
      const r = await page.evaluate(() => {
        const base = { workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'yes', restrictStart: '2026-03-10', injuryDate: '2026-03-10', treatment: 'firstaid', loc: 'no', significant: 'no', sharps: 'no', amputation: 'no', eyeLoss: 'no', inpatientCare: 'no' };
        const endedSameDay = suggestion(base, { data: base, updates: [{ status: 'full', effective: '2026-03-10', date: '2026-03-10' }] });
        const ranOn = suggestion(base, { data: base, updates: [{ status: 'full', effective: '2026-03-14', date: '2026-03-14' }] });
        const newReport = suggestion(base);
        const banner = bannersHtml({ ...base, inpatientCare: 'yes' });
        const priv = colF({ type: 'EI', data: { privacy: 'yes', privDesc: 'Cut from a sharp object, treated by a doctor', injuryDesc: 'Private detail', bodyPart: 'hand', side: 'na' }, translations: {} });
        return { endedSameDay, ranOn, newReport, road: banner.includes(t('sevRoad')), hear: specialRule({ category: 'hearing' }), tb: specialRule({ category: 'respiratory' }), plain: specialRule({ category: 'injury' }), priv, field: fieldsOf('EI').some(f => f.id === 'privDesc') };
      });
      assert.equal(r.endedSameDay, 'no', 'a restriction that ends on the injury day does not suggest recording');
      assert.equal(r.ranOn, 'yes', 'a restriction past the injury day still suggests recording');
      assert.equal(r.newReport, 'yes', 'a new report with Yes and no end date still suggests recording');
      ok(true, 'M3 days away or restriction only on the injury day no longer suggest recording');
      assert.equal(r.road, true, 'the road and public transit exception is in the banner details');
      ok(true, 'M4 the motor vehicle and public transit exception shows on new cases');
      assert.deepEqual([r.hear, r.tb, r.plain], ['sugHear', 'sugTB', ''], 'hearing loss and respiratory cases get their own rule');
      ok(true, 'M5 hearing loss and possible TB cases get a neutral note with their own rule');
      assert.equal(r.priv, 'Cut from a sharp object, treated by a doctor', 'column F uses the short general text');
      assert.equal(r.field, true, 'the employee form asks for the short text');
      ok(true, 'M6 a privacy case shows only the short general description in 300 column F');
    } finally { await page.close(); }
  }

  // ---- M2: one date can't start both days away and restricted work ----
  {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    try {
      await page.goto(FILE);
      await page.click('#demo');
      await page.waitForSelector('[data-open]');
      await page.evaluate(async () => {
        const [sample] = await loadYear(YEAR, 'EI');
        const data = { ...sample.data, daysAway: 'yes', restricted: 'yes', firstDayAway: sample.data.injuryDate, restrictStart: sample.data.injuryDate };
        DRAFT = { mode: 'new', type: 'EI', step: wizOf('EI').indexOf('outcome'), data, files: [], sign: {} };
        go('wizard'); await RENDERING;
      });
      await page.click('#nx');
      await page.waitForFunction(() => DRAFT.errs && DRAFT.errs.restrictStart);
      const msg = await page.evaluate(() => DRAFT.errs.restrictStart);
      assert.equal(msg, t('sameStart'));
      ok(true, 'M2 the same first date for days away and restriction is flagged before the report moves on');
    } finally { await page.close(); }
  }
};
