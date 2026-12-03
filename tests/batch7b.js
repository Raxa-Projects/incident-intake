const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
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
    // Digests captured from the unmodified 4e97ce4 demo, covering seven workbooks and every 300/300A/301.
    const baseline = {
      en: 'ff0082f5df1502898c3469b8ab159e4b475fd3ba6b7cd96c8b4a79089b65a1cc',
      es: 'db987bac40caa2de7d18e7617eb9d0d41928cb8bd714ec8bd3858db58f109825',
    };
    for (const lang of ['en', 'es']) {
      await page.click('[data-lang="' + lang + '"]');
      await page.evaluate(() => RENDERING);
      const actual = createHash('sha256').update(await exportDigest(page)).digest('hex');
      assert.equal(actual, baseline[lang]);
    }
    ok(true, 'W2 demo Excel files and OSHA equivalents match the original bytes in both languages');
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
