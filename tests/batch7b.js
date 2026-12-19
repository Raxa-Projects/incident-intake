const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');

async function exportDigest(page) {
  // A fixed demo date and UTC keep case numbers, dates and open-case counts reproducible.
  return page.evaluate(async () => {
    const groups = {};
    for (const type of Object.keys(TYPES)) groups[type] = (await loadYear(YEAR, type)).sort((a,b) => a.caseNo.localeCompare(b.caseNo));
    const ei = groups.EI;
    const exports = [buildWorkbook(YEAR, ei), build301Data(YEAR, ei), buildPrivacyList(YEAR, ei),
      xlsx([sheet300(YEAR, ei, 'Day counts are through ' + today() + '.')]),
      buildWorkbookVA(YEAR, groups.VA), buildWorkbookPD(YEAR, groups.PD), buildWorkbookTP(YEAR, groups.TP),
      form300(YEAR, ei), form300A(YEAR, ei), ...ei.map(form301)];
    const hashes = [];
    for (const output of exports) {
      const bytes = output instanceof Blob ? await output.arrayBuffer() : new TextEncoder().encode(output);
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      hashes.push(Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join(''));
    }
    return hashes.join('\n');
  });
}

async function checkSummaries(page, lang) {
  const screens = await page.evaluate(async lang => {
    const inc = (await loadYear(YEAR, 'EI')).find(i => i.data.nature === 'laceration');
    Object.assign(inc.data, { whatHappened: '', witnesses: '  ', supervisor: 'Supervisor Example' });
    inc.firstReported = structuredClone(inc.data);
    await saveIncident(inc);
    const fields = fieldsOf('EI');
    function inspect(root) {
      const label = id => L(fields.find(f => f.id === id).l, lang);
      const results = {};
      for (const id of ['nature', 'cause', 'supervisor', 'object', 'workRelated', 'whatHappened', 'witnesses', 'deathDate']) {
        const nodes = [...root.querySelectorAll('dt')].filter(dt => dt.textContent === label(id));
        results[id] = nodes.map(node => [node.parentElement.previousElementSibling.textContent, node.nextElementSibling.textContent]);
      }
      return results;
    }
    DRAFT = { mode: 'new', type: 'EI', step: wizOf('EI').indexOf('sign'), data: inc.data, files: [], sign: {} };
    go('wizard'); await RENDERING;
    const review = inspect(app());
    const hint = app().querySelector('h2 + p').textContent;
    go('incident', inc.caseNo); await RENDERING;
    const live = inspect(app());
    window.dispatchEvent(new Event('beforeprint'));
    const print = inspect(app().querySelector('.incidentPrint > table'));
    window.dispatchEvent(new Event('afterprint'));
    return { hint, review, live, print };
  }, lang);
  assert.equal(screens.hint, lang === 'en' ? '* Required' : '* Obligatorio');
  const extra = lang === 'en' ? 'Additional details' : 'Detalles adicionales';
  const event = lang === 'en' ? 'Incident description' : 'Descripción del incidente';
  const outcome = lang === 'en' ? 'Outcome and OSHA recordkeeping' : 'Resultado y registro de OSHA';
  for (const screen of [screens.review, screens.live, screens.print]) {
    for (const id of ['nature', 'cause', 'supervisor']) {
      assert.equal(screen[id].length, 1);
      assert.equal(screen[id][0][0], extra);
    }
    assert.equal(screen.object[0][0], event);
    assert.equal(screen.workRelated[0][0], outcome);
    assert.deepEqual(screen.whatHappened, [[event, '—']]);
    assert.deepEqual(screen.witnesses, []);
    assert.deepEqual(screen.deathDate, []);
  }
}

function checkGallery() {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const images = [...readme.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => ({
    src: /\bsrc="([^"]+)"/i.exec(tag)?.[1], alt: /\balt="([^"]+)"/i.exec(tag)?.[1],
  }));
  for (const [, alt, src] of readme.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) images.push({ src, alt });
  for (const { src, alt } of images) {
    assert.ok(src && alt?.trim(), 'Image needs a source and descriptive alt text: ' + src);
    if (/^https:\/\//.test(src)) continue;   // a remote badge, such as the test status, has no file in the repo
    assert.ok(fs.statSync(path.resolve(root, decodeURIComponent(src))).isFile(), src);
  }
  const gallery = readme.split(/^## Features\r?$/m)[1]?.split(/^## /m)[0];
  assert.ok(gallery);
  const pictures = [...gallery.matchAll(/src="assets\/features\/([^"]+)\.png"/g)].map(m => m[1]);
  assert.deepEqual(pictures, ['guided-intake', 'recordability', 'osha-call', 'review-sign', 'case-updates',
    'carrier-follow-up', 'logs-and-forms', 'records-access', 'privacy-case', 'corrections-and-voids', 'incident-types']);
}

module.exports = async function batch7b(browser, ok) {
  const page = await browser.newPage({ timezoneId: 'UTC' });
  try {
    await page.clock.setFixedTime(new Date('2026-10-15T12:00:00Z'));
    await page.goto(pathToFileURL(path.join(root, 'incident-intake.html')).href);
    await page.click('#demo');
    await page.waitForSelector('[data-open]');
    const labels = await page.evaluate(() => ['EI', 'VA', 'PD', 'TP'].map((type, i) =>
      fieldsOf(type).find(f => f.id === ['death', 'drivable', 'estimate', 'visibleInjury'][i]).l));
    assert.deepEqual(labels, [
      ["Did the injury or illness result in the employee's death?", '¿La lesión o enfermedad causó la muerte del empleado?'],
      ['Is the company vehicle drivable?', '¿Puede circular el vehículo de la empresa?'],
      ['Estimated cost', 'Costo estimado'],
      ['Visible injury, as observed', 'Lesión visible, según lo observado'],
    ]);
    ok(true, 'W1 professional English and Spanish field labels on all four forms');
    // Fixed-date regression fixtures for each workbook and OSHA form, in exportDigest order.
    const baseline = {
      "en": [
        "07f2354ab1f96d0c51639f78e98a929f3ec583c4a7ddb7d503289234f1344dfe",
        "42724cec67fa202d9ddeafcff477bf2a9d6c4fedf4fc52e4d7060474be7f75af",
        "78e8daca878e3d7cbb6bb02075d041c1aab7777cc716ecb34fe381702210a7e8",
        "2793acef70e35f57e50a9c0c7be34a5a1c4b81ee6d4b8e60fd77c123e2a6242b",
        "d3c990e42eed478099216c82efba9f3a7d43213b0913f72e2c1fab797c50651e",
        "8a1419c84984b7106f3dee23ab501af05f9dd6c4366c0bf257eda48c2467d003",
        "43d4674a4d031855f9d9233ce1c0ade4a2b8d2699c4c3308477e04862a121c5c",
        "d3c1cb8c11d07f1a07474588a6adcb4b396818bf9212d867a3f6f7dbf5f77d83",
        "9adc67d05cf71eb2399da3f8d656a655d1f98ef3f6d23915b4c7c588c3cf26b5",
        "6d7bc48c3ab01b3b4862971175917a0f23aaf4bf2e9ef262236498bb75ba11d2",
        "aa7cf202610c08def2f35c4b31faf2d120f0cf0b509a3e91b47d093c4cacd11c",
        "c212c034ce78df912417c52782df412d74df1891dfd2abf98b07853efc8738f4",
        "ab33f40d1834add2e680d72c065e750716a86d9ac13e1e4c14f386e0012b471c"
      ],
      "es": [
        "07f2354ab1f96d0c51639f78e98a929f3ec583c4a7ddb7d503289234f1344dfe",
        "42724cec67fa202d9ddeafcff477bf2a9d6c4fedf4fc52e4d7060474be7f75af",
        "78e8daca878e3d7cbb6bb02075d041c1aab7777cc716ecb34fe381702210a7e8",
        "2793acef70e35f57e50a9c0c7be34a5a1c4b81ee6d4b8e60fd77c123e2a6242b",
        "d3c990e42eed478099216c82efba9f3a7d43213b0913f72e2c1fab797c50651e",
        "8a1419c84984b7106f3dee23ab501af05f9dd6c4366c0bf257eda48c2467d003",
        "43d4674a4d031855f9d9233ce1c0ade4a2b8d2699c4c3308477e04862a121c5c",
        "d3c1cb8c11d07f1a07474588a6adcb4b396818bf9212d867a3f6f7dbf5f77d83",
        "03dd76bd436f094b9c858223c3e97f3249761cc364b67a3b914fb0290aabfb92",
        "6837e86d44c10d78dd89b0d0693f5097a21e8472e752e3b3cc68a8e7fcc3fdca",
        "84a231f29b250849cae85e2dbf71a0dd1ae7208bac007a47f6edea48123dadf8",
        "e755de7b591f2f55888bce35d2cc9fe7e42d049dd14dbf04aa3d38e92b4cccd4",
        "58e7bbde89ed2f1968f2345994478410df26932c8455d7f2305aa3afa3d4eadb"
      ]
    };
    for (const lang of ['en', 'es']) {
      await page.click('[data-lang="' + lang + '"]');
      await page.evaluate(() => RENDERING);
      const actual = (await exportDigest(page)).split('\n');
      assert.deepEqual(actual, baseline[lang]);
    }
    ok(true, 'W2 demo Excel files and OSHA equivalents match their verified fixtures in both languages');
    for (const lang of ['en', 'es']) {
      await page.click('[data-lang="' + lang + '"]');
      await page.evaluate(() => RENDERING);
      await checkSummaries(page, lang);
    }
    ok(true, 'W2 review, case and print show required blanks and group answered optional fields in both languages');
    checkGallery();
    ok(true, 'F1 every README image exists locally with alt text and all eleven features appear in order');
  } finally { await page.close(); }
};
