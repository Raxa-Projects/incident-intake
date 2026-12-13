// Regenerate the README images offline using the in-memory demo.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'assets');
const fileUrl = name => pathToFileURL(path.join(root, name)).href;

async function capture(browser) {
  fs.mkdirSync(path.join(out, 'features'), { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1120, height: 760 }, deviceScaleFactor: 2, timezoneId: 'UTC' });
  await context.route(/^https?:/, route => route.abort());
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-10-15T12:00:00Z'));
  await page.goto(fileUrl('incident-intake.html'));
  await page.click('#demo');
  await page.waitForSelector('[data-open]');
  await page.addStyleTag({ content: '#toast { visibility: hidden }' });
  const show = (name, arg) => page.evaluate(async ([name, arg]) => { go(name, arg); await RENDERING; }, [name, arg]);
  const language = async lang => { await page.click('[data-lang="' + lang + '"]'); await page.evaluate(() => RENDERING); };
  const shot = (name, fullPage = false) => page.screenshot({ path: path.join(out, name + '.png'), fullPage });

  // Use conspicuously fictional names in pictures without changing the distributed demo or its exports.
  const samples = await page.evaluate(async () => {
    const aliases = { 'Sarah Smith': 'Avery Sample', 'John Smith': 'Rowan Example', 'Mary Smith': 'Robin Sample',
      'Richard Roe': 'Casey Example', 'Jane Roe': 'Taylor Sample', 'Tom Smith': 'Morgan Example',
      'John Q. Public': 'Alex Example', 'Jane Q. Public': 'Quinn Sample' };
    SETTINGS.business.state = 'CA';
    SETTINGS.business.name = 'Example Park (made up)';
    const cases = {};
    for (const type of Object.keys(TYPES)) {
      const records = (await loadYear(YEAR, type)).sort((a, b) => a.caseNo.localeCompare(b.caseNo));
      for (const record of records) {
        const demo = JSON.parse(JSON.stringify(record), (_, value) => {
          if (typeof value !== 'string') return value;
          for (const [oldName, sampleName] of Object.entries(aliases)) value = value.replaceAll(oldName, sampleName);
          return value;
        });
        await saveIncident(demo, [], true);
        cases[type] ??= demo;
      }
    }
    return cases;
  });
  async function step(type, id, changes = {}) {
    await page.evaluate(async ([type, id, data]) => {
      DRAFT = { mode: 'new', type, step: wizOf(type).indexOf(id), data, files: [], sign: {} };
      go('wizard'); await RENDERING;
    }, [type, id, { ...samples[type].data, ...changes }]);
  }

  await show('home'); await shot('home', true);
  await show('logs'); await page.click('#f300'); await page.waitForSelector('.formdoc'); await shot('form300', true);
  await step('EI', 'event'); await shot('wizard');
  const severe = { inpatientCare: 'yes', inpatient: 'yes', recordable: '' };
  await step('EI', 'outcome', severe); await shot('outcome', true);
  await language('es'); await step('EI', 'basics'); await shot('spanish', true); await language('en');
  await step('VA', 'others'); await shot('vehicle', true);
  await step('PD', 'event', { cause: 'theft', forcedEntry: 'yes', whatHappened: 'A sample generator was missing from the maintenance shed. The padlock was cut.' });
  await shot('property', true);
  await step('TP', 'conditions'); await shot('visitor', true);

  // Keep the feature details legible at two-column README width. Each panel is a crop of the running app.
  await page.setViewportSize({ width: 680, height: 760 });
  const frame = await context.newPage();
  const loc = selector => page.locator(selector).first();
  async function region(first, last = first) {
    await page.evaluate(() => scrollTo(0, 0));
    const a = await first.boundingBox(), b = await last.boundingBox();
    if (!a || !b) throw new Error('A feature is missing from the demo: ' + first + ' to ' + last);
    const x = Math.floor(Math.min(a.x, b.x)), y = Math.floor(Math.min(a.y, b.y));
    const right = Math.ceil(Math.max(a.x + a.width, b.x + b.width)), bottom = Math.ceil(Math.max(a.y + a.height, b.y + b.height));
    return page.screenshot({ fullPage: true, clip: { x, y, width: right - x, height: bottom - y } });
  }
  async function feature(name, ...panels) {
    const images = await Promise.all(panels);
    await frame.setContent('<style>*{box-sizing:border-box}body{margin:0;background:#fff;font:14px system-ui;color:#304553}main{width:650px;padding:14px;border:1px solid #c9d2d7}img{display:block;width:100%;height:auto}img+img{margin-top:12px;border-top:1px solid #c9d2d7;padding-top:12px}footer{margin-top:12px;padding-top:8px;border-top:1px solid #c9d2d7;font-weight:600}</style><main>' +
      images.map(buf => '<img alt="" src="data:image/png;base64,' + buf.toString('base64') + '">').join('') +
      '<footer>Synthetic sample data · Datos ficticios de ejemplo</footer></main>');
    await frame.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    await frame.locator('main').screenshot({ path: path.join(out, 'features', name + '.png') });
  }
  await language('es'); await step('EI', 'basics');
  await feature('guided-intake', region(loc('header'), loc('#f_dateReported')));
  await language('en'); await step('EI', 'outcome', severe);
  await feature('recordability', region(loc('#outcomes')), region(loc('#sug'), loc('#f_recordable')));
  await step('EI', 'outcome', { ...severe, death: 'yes', deathDate: samples.EI.data.injuryDate });
  await feature('osha-call', region(loc('[data-sev]')));
  await step('EI', 'sign'); await page.check('#sCert');
  await feature('review-sign', region(loc('#sName').locator('xpath=../..'), loc('#nx')));
  await show('update', samples.EI.caseNo); await page.selectOption('#us', 'restricted');
  await feature('case-updates', region(loc('#app h2'), loc('#app dl')), region(loc('label[for=us]'), loc('#us')));
  await show('incident', samples.EI.caseNo);
  await page.locator('details').filter({ has: loc('#carrierForm') }).locator('summary').click();
  await feature('carrier-follow-up', region(loc('#carrierTodo'), loc('#carrierForm')));
  await show('logs');
  const logActions = await region(loc('#only300').locator('xpath=../../..').locator('tr').first(), loc('#only300').locator('xpath=../..'));
  const forms = await region(loc('#f300').locator('xpath=..'), loc('[data-301]'));
  await page.click('#f300a'); await page.waitForSelector('.formdoc');
  await feature('logs-and-forms', logActions, forms, region(page.getByRole('heading', { name: 'Sign here' }), loc('.formdoc table:last-of-type')));
  await show('logs'); await feature('records-access', region(loc('#recordAccess')));
  await page.click('#f300'); await page.waitForSelector('.formdoc');
  await page.addStyleTag({ content: '.formdoc table {min-width:1800px} .formdoc th:nth-child(-n+3) {min-width:128px}' });
  await feature('privacy-case', region(loc('.formdoc th'), page.locator('.formdoc tr:has(td)').last().locator('td').nth(2)));

  // The correction and void are separate events in the fictional property case.
  await page.evaluate(async id => {
    const inc = await findCase(id);
    const from = inc.data.estimate;
    inc.firstReported = structuredClone(inc.data);
    inc.data.estimate = '$2,100';
    inc.amendments.push({ at: nowStamp(), by: 'Avery Sample', reason: 'Updated sample repair estimate.', changes: [{ field: 'estimate', from, to: inc.data.estimate }] });
    await saveIncident(inc);
  }, samples.PD.caseNo);
  await show('voidReport', samples.PD.caseNo);
  await page.fill('[data-f="by"]', 'Avery Sample'); await page.fill('[data-f="why"]', 'Duplicate sample report.');
  await page.click('#s'); await page.waitForSelector('#rs');
  await feature('corrections-and-voids', region(page.getByRole('heading', { name: 'Change history' }), page.getByRole('heading', { name: 'Void history' }).locator('xpath=following-sibling::table[1]')));
  await page.evaluate(async () => { await dropDraft(); DRAFT = null; });
  await show('type'); await feature('incident-types', region(loc('#app h2'), loc('[data-type="TP"]').locator('xpath=..')));
  await frame.setViewportSize({ width: 1280, height: 440 });
  await frame.goto(fileUrl('tools/banner.html'));
  await frame.locator('.sheet img').evaluate(img => img.decode());
  await frame.screenshot({ path: path.join(out, 'banner.png'), omitBackground: true });
  await context.close();
}

(async () => {
  const browser = await chromium.launch();
  try { await capture(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
