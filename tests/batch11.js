// Voice and writing help (2026-12-16): gray who/what/when/where/why hints, talk to type that only
// runs on this computer, voice notes saved with the report, and the 3-step welcome.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const FILE = pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href;

/* A stand-in for the browser's speech recognition, so the test controls what "available" says. */
const fakeSpeech = status => {
  window.__sr = { status, starts: [], installs: [], avail: [] };
  class FakeSR {
    start() { window.__sr.inst = this; window.__sr.starts.push({ processLocally: this.processLocally, lang: this.lang }); }
    stop() { if (this.onend) this.onend(); }
    static async available(o) { window.__sr.avail.push(o); return window.__sr.status; }
    static async install(o) { window.__sr.installs.push(o); window.__sr.status = 'available'; return true; }
  }
  FakeSR.prototype.processLocally = false;
  window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR;
};

async function toEventStep(page) {
  await page.goto(FILE);
  await page.click('#demo'); await page.waitForSelector('[data-open]');
  await page.click('#new'); await page.click('[data-type="EI"]');
  const fill = async o => { for (const [k, v] of Object.entries(o)) { const el = page.locator(`[data-f="${k}"]`).first(); const tag = await el.evaluate(e => e.tagName + ':' + (e.type || ''));
    if (tag.startsWith('SELECT')) await el.selectOption(v); else if (tag.endsWith(':radio')) await page.check(`[data-f="${k}"][value="${v}"]`); else await el.fill(v); } };
  await fill({ location: 'Main park', area: 'Carousel platform' }); await page.click('#nx');
  await fill({ empName: 'John Smith', jobTitle: 'Ride operator', empStreet: '12 Sample Lane', empCity: 'Anytown', empState: 'XX', empZip: '00000', dob: '1988-01-01', hireDate: '2020-01-06', sex: 'male' }); await page.click('#nx');
  await page.waitForSelector('[data-f="whatHappened"]');
}

module.exports = async function batch11(_browser, ok) {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const errors = [];
  const newPage = async (status) => {
    const ctx = await browser.newContext();
    if (status) await ctx.addInitScript(fakeSpeech, status);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(String(e.stack || e)));
    return page;
  };
  try {
    // ---- V1: welcome explains the tool in 3 steps ----
    {
      const page = await newPage();
      await page.goto(FILE);
      const how = await page.innerText('#howto');
      assert.match(how, /3 steps/); assert.match(how, /talk instead of typing/); assert.match(how, /print any report/);
      ok(true, 'V1 the welcome screen explains the tool in 3 plain steps');
      await page.context().close();
    }

    // ---- V2: gray who/what/when/where/why hints, and a mic row on every description box ----
    {
      const page = await newPage('unavailable');
      await toEventStep(page);
      const ph = await page.getAttribute('[data-f="whatHappened"]', 'placeholder');
      for (const w of ['Who:', 'What:', 'When:', 'Where:', 'Why:']) assert.ok(ph.includes(w), 'hint has ' + w);
      assert.match(ph, /no names in this box/, 'the "who" hint keeps names out of the private OSHA box');
      assert.match(ph, /facts, not blame/);
      assert.ok(await page.locator('[data-f="whatHappened"]').evaluate(e => e.classList.contains('w5')), 'the box is tall enough to show the hint');
      const longBoxes = await page.locator('textarea[data-f]').count(), micRows = await page.locator('.voice').count();
      assert.ok(longBoxes >= 3 && micRows === longBoxes, `every description box has a mic row (${micRows} of ${longBoxes})`);
      assert.ok(await page.locator('.voice .vrec').count() === longBoxes, 'every box offers a voice note');
      ok(true, 'V2 who/what/when/where/why hint on "what happened", and a mic row on every description box');

      // ---- V3: no on-device speech, so talk to type turns itself off and never starts ----
      await page.locator('[data-voice="f_whatHappened"] .vtalk').click();
      await page.waitForSelector('[data-voice="f_whatHappened"] .vstatus.warn');
      const msg = await page.innerText('[data-voice="f_whatHappened"] .vstatus');
      assert.match(msg, /would send your voice online/);
      assert.equal(await page.locator('[data-voice="f_whatHappened"] .vtalk').count(), 0, 'the talk button is removed');
      const sr = await page.evaluate(() => window.__sr);
      assert.equal(sr.starts.length, 0, 'recognition never started');
      assert.ok(sr.avail.every(o => o.processLocally === true), 'availability is only ever asked for on-device');
      ok(true, 'V3 without on-device speech, talk to type is turned off and never falls back to an online service');
      await page.context().close();
    }

    // ---- V4: on-device speech available: words land in the box and in the draft ----
    {
      const page = await newPage('available');
      await toEventStep(page);
      await page.locator('[data-voice="f_whatHappened"] .vtalk').click();
      await page.waitForFunction(() => window.__sr.starts.length === 1);
      const start = await page.evaluate(() => window.__sr.starts[0]);
      assert.equal(start.processLocally, true, 'recognition runs with processLocally on');
      assert.equal(start.lang, 'en-US');
      assert.match(await page.innerText('[data-voice="f_whatHappened"] .vtalk'), /Stop/);
      await page.evaluate(() => { const r = window.__sr.inst; const res = [{ transcript: 'The employee slipped on the wet ramp' }]; res.isFinal = true; r.onresult({ resultIndex: 0, results: [res] }); });
      assert.equal(await page.inputValue('[data-f="whatHappened"]'), 'The employee slipped on the wet ramp');
      assert.equal(await page.evaluate(() => DRAFT.data.whatHappened), 'The employee slipped on the wet ramp', 'spoken words are saved to the draft like typed words');
      ok(true, 'V4 talk to type fills the box on this computer and the words are kept like typing');
      await page.context().close();
    }

    // ---- V5: first time, the speech pack is downloaded only after the person agrees ----
    {
      const page = await newPage('downloadable');
      await toEventStep(page);
      await page.locator('[data-voice="f_whatHappened"] .vtalk').click();
      await page.waitForSelector('[data-voice="f_whatHappened"] .vinstall');
      assert.match(await page.innerText('[data-voice="f_whatHappened"] .vstatus'), /Your voice is not sent anywhere/);
      assert.equal(await page.evaluate(() => window.__sr.installs.length), 0, 'nothing downloads before the person agrees');
      await page.click('[data-voice="f_whatHappened"] .vinstall');
      await page.waitForFunction(() => window.__sr.starts.length === 1);
      const sr = await page.evaluate(() => window.__sr);
      assert.equal(sr.installs[0].processLocally, true);
      assert.equal(sr.starts[0].processLocally, true);
      ok(true, 'V5 the one-time speech pack download waits for a click, then talk to type starts on-device');
      await page.context().close();
    }

    // ---- V6: a voice note is recorded, can be played or removed, and is saved with the report ----
    {
      const page = await newPage('unavailable');
      await toEventStep(page);
      await page.click('[data-voice="f_whatHappened"] .vrec');
      await page.waitForSelector('[data-voice="f_whatHappened"] .vrec.recording');
      await page.waitForTimeout(1300);
      await page.click('[data-voice="f_whatHappened"] .vrec');
      await page.waitForSelector('[data-voice="f_whatHappened"] .vnotes li');
      assert.match(await page.innerText('[data-voice="f_whatHappened"] .vnotes'), /Voice note 1 \(0:0[1-3]\)/);
      assert.match(await page.innerText('[data-voice="f_whatHappened"]'), /saved in the incident folder when you save the report/);
      const f = await page.evaluate(() => DRAFT.files.map(x => ({ kind: x.kind, size: x.file.size, name: x.file.name, voiceFor: x.voiceFor })));
      assert.equal(f.length, 1); assert.equal(f[0].kind, 'audio'); assert.ok(f[0].size > 0, 'the recording has sound data');
      assert.equal(f[0].voiceFor, 'whatHappened');
      const micOff = await page.evaluate(() => VOICE.stream === null && VOICE.rec === null);
      assert.ok(micOff, 'the microphone is released after recording');
      const draftJson = await page.evaluate(() => JSON.stringify({ data: DRAFT.data }));
      assert.ok(!draftJson.includes('blob:'), 'the unfinished draft does not hold the recording');
      // saved with the report: the file lands in the incident folder through the normal save path
      const saved = await page.evaluate(async () => {
        const inc = { type: 'EI', year: YEAR, caseNo: YEAR + '-EI-099', data: { ...DRAFT.data, empName: 'Sample Person', injuryDate: YEAR + '-03-01' }, createdAt: nowStamp(), updates: [] };
        await saveIncident(inc, DRAFT.files, true);
        return inc.files;
      });
      assert.ok(saved.some(x => x.kind === 'audio' && /-EI-099 audio 01 whatHappened\.(webm|ogg|m4a)$/.test(x.name)), 'the voice note is saved in the incident folder: ' + JSON.stringify(saved));
      await page.click('[data-voice="f_whatHappened"] .vdel');
      await page.waitForFunction(() => DRAFT.files.length === 0);
      ok(true, 'V6 a voice note records, plays back, can be removed, and saves into the incident folder with the report');
      await page.context().close();
    }

    // ---- V7: Spanish screens use Spanish words and Spanish speech ----
    {
      const page = await newPage('available');
      await page.goto(FILE);
      await page.click('[data-lang="es"]');
      await page.evaluate(() => RENDERING);
      assert.match(await page.innerText('#howto'), /3 pasos/);
      await page.click('[data-lang="en"]');
      await toEventStep(page);
      await page.click('[data-lang="es"]');
      await page.evaluate(() => RENDERING);
      await page.waitForSelector('[data-f="whatHappened"]');
      assert.match(await page.getAttribute('[data-f="whatHappened"]', 'placeholder'), /Quién:.*\n.*Qué:/s);
      await page.locator('[data-voice="f_whatHappened"] .vtalk').click();
      await page.waitForFunction(() => window.__sr.starts.length === 1);
      assert.equal(await page.evaluate(() => window.__sr.starts[0].lang), 'es-US');
      ok(true, 'V7 in Spanish the hints, buttons and speech language are Spanish');
      await page.context().close();
    }
    assert.deepEqual(errors, [], 'no browser errors in the voice checks');
  } finally { await browser.close(); }
};
