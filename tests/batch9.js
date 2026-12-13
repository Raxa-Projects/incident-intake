// Regression checks for the 2026-12-06 review: a case must never leave the OSHA log
// silently, two saves must never overwrite each other, and a retry must keep new answers.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const FILE = pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href;

module.exports = async function batch9(browser, ok, port) {
  // ---- R1: an unreadable case folder must never be written out of the log ----
  {
    const page = await browser.newPage();
    try {
      await page.goto(FILE);
      await page.click('#demo');
      await page.waitForSelector('[data-open]');
      const r = await page.evaluate(async () => {
        await rebuildLog(YEAR, 'EI', true);   // make sure a log exists to compare against
        const td = await typeDir('EI', YEAR, false);
        const logText = async () => (await (await td.getFileHandle(logName(YEAR, 'EI'))).getFile()).text();
        const before = await logText();
        const folder = YEAR + '-EI-090 Sample';
        await writeFile(await td.getDirectoryHandle(folder, { create: true }), YEAR + '-EI-090 data.json', '{');
        const rebuilt = await rebuildLog(YEAR, 'EI', false);
        const after = await logText();
        const toast = document.querySelector('#toast')?.textContent || '';
        await td.removeEntry(folder);
        const repaired = await rebuildLog(YEAR, 'EI', true);
        return { rebuilt, untouched: before === after, toast, repaired };
      });
      assert.equal(r.rebuilt, false, 'the rebuild is refused while a case cannot be read');
      assert.equal(r.untouched, true, 'the log on disk is left exactly as it was');
      assert.match(r.toast, /could not be read/i);
      assert.match(r.toast, /-EI-090 Sample/, 'the toast names the folder that could not be read');
      assert.equal(r.repaired, true, 'the rebuild succeeds once the folder is gone');
      ok(true, 'R1 an unreadable case folder stops the log rebuild instead of dropping the case');
    } finally { await page.close(); }
  }

  // ---- R2: a second writer on the same file must fail loudly, not silently replace the first ----
  {
    const page = await browser.newPage();
    try {
      await page.goto('http://localhost:' + port + '/');   // the origin private file system needs a secure context, so not file://
      const r = await page.evaluate(async () => {
        const root = await navigator.storage.getDirectory();
        const held = await (await root.getFileHandle('batch9-exclusive.txt', { create: true })).createWritable({ mode: 'exclusive' });
        let rejected = '', message = '';
        try { await writeFile(root, 'batch9-exclusive.txt', 'second writer'); } catch (error) { rejected = error.name; message = String(error.message || error); }
        await held.abort();
        const size = (await (await root.getFileHandle('batch9-exclusive.txt')).getFile()).size;
        await root.removeEntry('batch9-exclusive.txt');
        return { rejected, message, size };
      });
      assert.equal(r.rejected, 'NoModificationAllowedError', 'writeFile refuses to open a second writer: ' + r.message);
      assert.equal(r.size, 0, 'the held writer was aborted, so nothing was written');
      ok(true, 'R2 two writers on one file fail loudly instead of one silently replacing the other');
    } finally { await page.close(); }
  }

  // ---- R3: two log rebuilds at once must not write from different snapshots ----
  {
    const page = await browser.newPage();
    try {
      await page.goto(FILE);
      await page.click('#demo');
      await page.waitForSelector('[data-open]');
      const r = await page.evaluate(async () => {
        const both = await Promise.all([rebuildLog(YEAR, 'EI', true), rebuildLog(YEAR, 'EI', true)]);
        const td = await typeDir('EI', YEAR, false);
        const text = await (await (await td.getFileHandle(logName(YEAR, 'EI'))).getFile()).text();
        const live = (await loadYear(YEAR, 'EI')).filter(i => !isVoid(i));
        return { both, casesInLog: live.filter(i => text.includes(i.caseNo)).length, live: live.length };
      });
      assert.deepEqual(r.both, [true, true], 'both rebuilds resolve');
      assert.equal(r.casesInLog, r.live, 'every live case is in the log after overlapping rebuilds');
      ok(true, 'R3 overlapping log rebuilds are serialized and leave every case in the log');
    } finally { await page.close(); }
  }

  // ---- R4: a retry after a save that failed part way keeps the answers just entered ----
  {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    try {
      await page.goto(FILE);
      await page.click('#demo');
      await page.waitForSelector('[data-open]');
      await page.evaluate(async () => {
        const [sample] = await loadYear(YEAR, 'EI');
        DRAFT = { mode: 'new', type: 'EI', step: wizOf('EI').indexOf('sign'), data: { ...sample.data }, files: [], sign: {} };
        go('wizard'); await RENDERING;
      });
      await page.waitForSelector('#sName');
      await page.fill('#sName', 'Sample Signer'); await page.fill('#sTitle', 'Sample Title'); await page.fill('#sPhone', '555-0108');
      await page.check('#sCert');
      // the first attempt writes data.json and then fails while rebuilding the log
      await page.evaluate(() => { window.__realRebuild = rebuildLog; rebuildLog = async () => { throw new Error('forced failure'); }; });
      await page.click('#nx');
      await page.waitForFunction(() => !!DRAFT.saveErr);
      const writtenFirst = await page.evaluate(async () => (await loadYear(YEAR, 'EI')).some(i => i.submissionId === DRAFT.submissionId));
      assert.equal(writtenFirst, true, 'the first attempt left data.json on disk, which is the state that used to lose the correction');
      // the user corrects an answer and signs again
      await page.evaluate(async () => {
        rebuildLog = window.__realRebuild;
        DRAFT.data.empName = 'Corrected Sample Employee';
        DRAFT.step = wizOf('EI').indexOf('sign');
        await render();
      });
      await page.waitForSelector('#sName');
      await page.fill('#sName', 'Sample Signer'); await page.fill('#sTitle', 'Sample Title'); await page.fill('#sPhone', '555-0108');
      await page.check('#sCert');
      await page.click('#nx');
      await page.waitForSelector('#doneDemo');
      const name = await page.evaluate(async () => {
        const all = await loadYear(YEAR, 'EI');
        return all.filter(i => i.data.empName === 'Corrected Sample Employee').length;
      });
      assert.equal(name, 1, 'the corrected answer is saved on the retry');
      ok(true, 'R4 a retry after a failed save keeps the answers just entered');
    } finally { await page.close(); }
  }

  // ---- R5: voiding a report while the log cannot be rebuilt leaves a standing note ----
  {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    try {
      await page.goto(FILE);
      await page.click('#demo');
      await page.waitForSelector('[data-open]');
      const caseNo = await page.evaluate(async () => (await loadYear(YEAR, 'EI'))[0].caseNo);
      await page.evaluate(async c => { go('incident', c); await RENDERING; }, caseNo);
      await page.click('#vr');
      await page.waitForSelector('#vb');
      await page.fill('#vb', 'Sample Reviewer');
      await page.fill('#vw', 'Sample reason for voiding.');
      await page.evaluate(() => { window.__realRebuild = rebuildLog; rebuildLog = async () => false; });
      await page.click('#s');
      await page.waitForSelector('#vNote');
      const note = await page.innerText('#vNote');
      const voided = await page.evaluate(async c => isVoid(await findCase(c)), caseNo);
      await page.evaluate(() => { rebuildLog = window.__realRebuild; });
      assert.equal(voided, true, 'the void itself is saved');
      assert.match(note, /log was not updated/i);
      ok(true, 'R5 a void that could not update the log says so on the case screen');
    } finally { await page.close(); }
  }

  // ---- R6: a copied file is checked by content, not by size ----
  {
    const page = await browser.newPage();
    try {
      await page.goto(FILE);
      const r = await page.evaluate(async () => [
        await sameBytes(new File(['abcd'], 'a'), new File(['abcd'], 'b')),
        await sameBytes(new File(['abcd'], 'a'), new File(['abce'], 'b')),
        await sameBytes(new File(['abcd'], 'a'), new File(['abc'], 'b')),
      ]);
      assert.deepEqual(r, [true, false, false]);
      ok(true, 'R6 the privacy rename checks copied files by content, not by size');
    } finally { await page.close(); }
  }
};
