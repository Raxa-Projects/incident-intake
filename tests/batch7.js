const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const checks = {};

async function show(page, name, arg) {
  await page.evaluate(async ([name, arg]) => { go(name, arg); await RENDERING; }, [name, arg]);
}

async function language(page, lang) {
  await page.click('[data-lang="' + lang + '"]');
  await page.evaluate(() => RENDERING);
}

async function example(page, type = 'EI') {
  return page.evaluate(async type => (await loadYear(YEAR, type))[0], type);
}

module.exports = async function batch7(browser, ok) {
  for (const [id, check] of Object.entries(checks)) {
    const page = await browser.newPage();
    try {
      await page.goto(pathToFileURL(path.join(root, 'incident-intake.html')).href);
      await page.click('#demo');
      await page.waitForSelector('#new');
      await check(page);
      ok(true, id);
    } catch (error) {
      ok(false, id + ' ' + error.stack);
    } finally {
      await page.close();
    }
  }
};

checks['2M13'] = async page => {
  const sample = await example(page);
  await page.evaluate(async data => {
    await startDraft('EI');
    Object.assign(DRAFT.data, data, { recordable: 'no' });
    DRAFT.step = wizOf('EI').indexOf('outcome');
    await render();
  }, sample.data);
  await page.click('#nx');
  assert.deepEqual(await page.evaluate(() => Object.keys(DRAFT.errs).sort()), ['logDecisionBy','logDecisionWhy']);
  for (const [lang, label] of [['es','¿Quién tomó esta decisión?'], ['en','Who made this decision?']]) {
    await language(page, lang);
    assert.equal(await page.getByLabel(label, { exact: false }).count(), 1);
  }
  await page.fill('#f_logDecisionBy', 'John Smith');
  await page.fill('#f_logDecisionWhy', 'Example decision for this case.');
  await page.click('#nx');
  await page.evaluate(async () => { DRAFT.step = wizOf('EI').indexOf('sign'); await render(); });
  await page.check('#sCert');
  await page.click('#nx');
  await page.click('#v');
  await page.waitForSelector('#a');
  const id = await page.evaluate(() => VIEW.arg);
  assert.match(await page.innerText('#app'), /Kept off the log against the suggestion/);
  assert.match(await page.innerText('#app'), /Example decision for this case/);
  const data = await page.evaluate(async id => {
    const inc = await findCase(id);
    const book = await buildWorkbook(YEAR, [inc]).text();
    return [inc.data.logDecisionBy, book.includes(inc.data.logDecisionWhy), againstSuggestion({recordable:'no', treatment:'firstaid'})];
  }, id);
  assert.deepEqual(data, ['John Smith', true, false]);
  await show(page, 'home');
  assert.match(await page.locator('tr').filter({has:page.locator('[data-open="'+id+'"]')}).innerText(), /Kept off the log/);
};
