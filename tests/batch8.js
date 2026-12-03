const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

module.exports = async function batch8(browser, ok) {
  const page = await browser.newPage();
  page.on('dialog', dialog => dialog.accept());
  try {
    await page.clock.setFixedTime(new Date('2026-10-15T12:00:00Z'));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href);
    await page.click('#demo');
    await page.waitForSelector('[data-open]');
    for (const type of ['EI', 'VA', 'PD', 'TP']) {
      await page.evaluate(async type => { await startDraft(type); await RENDERING; }, type);
      assert.equal(await page.locator('[data-f^="reporter"]').count(), 0);
      await page.evaluate(async () => {
        const inc = (await loadYear(YEAR, DRAFT.type))[0];
        Object.assign(DRAFT.data, inc.data, { caDue: today() });
        DRAFT.step = wizOf(DRAFT.type).indexOf('sign');
        await render();
      });
      await page.fill('#sName', 'Sample Signer'); await page.fill('#sTitle', 'Sample Title'); await page.fill('#sPhone', '555-0108');
      await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#doneDemo');
      const data = await page.evaluate(async () => (await findCase(VIEW.arg)).data);
      assert.deepEqual([data.reporterName, data.reporterTitle, data.reporterPhone], ['Sample Signer', 'Sample Title', '555-0108']);
    }
    ok(true, 'E1 signer supplies the reporter fields for all four reports');
    const oldEmployee = { supervisor: 'Sample supervisor', nature: 'sprain', cause: 'slip', ppeRequired: 'yes',
      ppeWorn: 'no', ppeWhich: 'Sample gloves', trained: 'yes', equipment: 'Sample tool', unsafe: 'Sample condition',
      empStatement: 'Sample statement', caDone: '2026-10-10' };
    await checkLegacy(page, 'EI', oldEmployee);
    ok(true, 'E2 saved employee answers survive corrections and appear in Additional details on screen and in print');
    await page.evaluate(async () => {
      await startDraft('EI'); DRAFT.step = wizOf('EI').indexOf('treatment'); await render();
    });
    assert.equal(await page.locator('[data-f="clinicVisit"]:checked').count(), 0);
    await page.selectOption('#f_treatment', 'firstaid');
    for (const answer of ['yes', 'unknown']) {
      await page.check('[data-f="clinicVisit"][value="' + answer + '"]');
      for (const id of ['physician', 'facility', 'facStreet', 'facCity', 'er', 'inpatient', 'inpatientCare'])
        assert.ok(await page.locator('#f_' + id).isVisible(), id);
    }
    await page.check('[data-f="inpatientCare"][value="yes"]');
    assert.ok(await page.locator('[data-sev="sev24"]').isVisible());
    await page.check('[data-f="clinicVisit"][value="no"]');
    assert.equal(await page.locator('[data-sev]').count(), 0);
    assert.equal(await page.locator('#f_physician').count(), 0);
    assert.deepEqual(await page.evaluate(() => {
      const d = pruneHidden('EI', structuredClone(DRAFT.data));
      return [d.er, d.inpatient, d.inpatientCare, d.admissionAnswersFromGate];
    }), ['no', 'no', 'no', true]);
    await page.selectOption('#f_treatment', 'medical'); assert.ok(await page.locator('#f_physician').isVisible());
    await page.check('[data-f="clinicVisit"][value="yes"]'); assert.equal(await page.locator('#f_er :checked').count(), 0);
    ok(true, 'E3 clinic gate retains OSHA answers, on-site physician and admission banner');
    await page.evaluate(async () => { DRAFT.step = wizOf('EI').indexOf('outcome'); await render(); });
    assert.equal(await page.locator('[data-outcome]').count(), 8);
    assert.equal(await page.locator('[data-outcome]:checked').count(), 0);
    await page.click('#nx'); assert.ok(await page.locator('#outcomes .err').isVisible());
    await page.check('#out_daysAway'); await page.check('#out_restricted');
    for (const id of ['firstDayAway', 'restrictStart', 'restrictDetail']) assert.ok(await page.locator('#f_' + id).isVisible());
    await page.check('#out_none');
    assert.deepEqual(await page.evaluate(() => outcomes.map(k => DRAFT.data[k])), Array(7).fill('no'));
    assert.equal(await page.locator('#f_firstDayAway').count(), 0);
    await page.check('#out_death'); assert.ok(await page.locator('#f_deathDate').isVisible());
    assert.equal(await page.locator('#out_none').isChecked(), false);
    await page.uncheck('#out_death'); assert.equal(await page.locator('[data-outcome]:checked').count(), 0);
    ok(true, 'E4 checklist requires an explicit answer, excludes None and preserves separate OSHA outcomes');
    await page.evaluate(async () => { DRAFT.step = wizOf('EI').indexOf('investigation'); await render(); });
    for (const [lang, label] of [['en', 'Root cause and corrective action (optional)'], ['es', 'Causa raíz y acción correctiva (opcional)']]) {
      await page.click('[data-lang="' + lang + '"]');
      assert.ok(await page.getByRole('heading', { name: label }).isVisible());
      assert.ok(await page.locator('a[href="https://www.osha.gov/incident-investigation"]').isVisible());
      for (const id of ['rootCause', 'corrective', 'caOwner', 'caDue', 'reportedCarrier']) assert.ok(await page.locator('#f_' + id).isVisible());
    }
    await page.click('[data-lang="en"]');
    ok(true, 'E5 optional investigation guidance and carrier questions appear in both languages');
    await checkLegacy(page, 'VA', { weather: 'rain', road: 'wet', light: 'day', direction: 'North on Sample Street',
      vehYear: '2020', vehMake: 'Example', vehModel: 'Van', policeAgency: 'Sample police', policeReport: 'VA-0100',
      officer: 'Officer Example', factors: 'Sample vehicle factor', caOwner: 'Sample owner', caDue: '2026-09-01', caDone: '2026-09-03' });
    const vehicle = await page.evaluate(async () => {
      const inc = (await loadYear(YEAR, 'VA'))[0];
      const saved = await findCase(inc.caseNo);
      go('incident', inc.caseNo); await RENDERING;
      return [vehText(saved.data), vehicleConditions(saved.data, 'en'), policeDetails(saved.data),
        app().textContent.includes('12 Sample Street'), reportDoc(saved, 'en').includes('12 Sample Street')];
    });
    assert.deepEqual(vehicle, ['2020 Example Van','Rain, Wet, Daylight','Sample police, VA-0100, Officer Example',true,true]);
    ok(true, 'V1 merged fields support older vehicle descriptions, conditions, police and other-party addresses');
    await checkLegacy(page, 'PD', { foundTime: '11:15', outOfService: 'no', businessSlowed: 'yes', vendorCalled: 'yes',
      vendorInfo: 'Example Repairs, 555-0123', policeAgency: 'Sample police', policeReport: 'PD-0100',
      fireAgency: 'Sample fire department', fireReport: 'FD-0100', factors: 'Sample property factor', caOwner: 'Sample owner',
      caDue: '2026-09-01', caDone: '2026-09-03' });
    const property = await page.evaluate(async () => {
      const {data} = (await loadYear(YEAR, 'PD'))[0];
      return [propertyImpact(data), propertyImpact({businessSlowed:'unsure'}), propertyVendor(data, 'en'), fireDetails(data)];
    });
    assert.deepEqual(property, ['yes','unsure','Example Repairs, 555-0123','Sample fire department, FD-0100']);
    ok(true, 'P1 older interruptions, vendors and emergency service details remain readable');
    await checkLegacy(page, 'TP', { activity: 'Carrying a sample box', surfaceDetail: 'Sample wet tile',
      outdoors: 'no', side: 'left', factors: 'Sample visitor factor', caOwner: 'Sample owner', caDue: '2026-09-01', caDone: '2026-09-03' });
    const site = await page.evaluate(async () => {
      const inc = (await loadYear(YEAR,'TP'))[0]; inc.data.outdoors = 'no'; delete inc.data.weather;
      return [reportDoc(inc,'en').includes('Indoors'), reportDoc(inc,'es').includes('En interiores'),
        (await buildWorkbookTP(YEAR,[inc]).text()).includes('Indoors'), siteWeather({outdoors:'yes',weather:'rain'})];
    });
    assert.deepEqual(site, [true,true,true,'rain']);
    ok(true, 'T1 visitor reports retain former answers and distinguish indoor from outdoor weather');
    await page.evaluate(async () => {
      SETTINGS.business.state = 'CA'; await startDraft('EI'); DRAFT.step = wizOf('EI').indexOf('outcome');
      Object.assign(DRAFT.data, {death:'yes', inpatientCare:'yes'}); go('wizard'); await RENDERING;
    });
    const banner = page.locator('[data-sev]').first();
    assert.equal(await banner.locator('details').getAttribute('open'), null);
    for (const fragment of ['8 hours','24 hours','1-800-321-OSHA (6742)','Your state runs its own OSHA plan']) assert.ok((await banner.innerText()).includes(fragment));
    await banner.locator('summary').click(); assert.ok((await banner.innerText()).includes('A voicemail, fax, or email does not count.'));
    await page.evaluate(async () => { SETTINGS.peakEmp[YEAR-1] = 10; go('logs'); await RENDERING; });
    assert.ok(await page.locator('#smallEmployerLine').isVisible());
    assert.ok(await page.locator('#f300').isHidden()); await page.click('#foldedForms summary');
    await page.click('#f300a'); await page.waitForSelector('#annualDetails');
    await page.fill('#annual_naics','000000'); await page.click('#annualDetails button'); await page.waitForSelector('#annualDetails', {state:'detached'});
    assert.equal(await page.evaluate(()=>SETTINGS.business.naics),'000000');
    for (const locations of [[], ['Sample site']]) {
      await page.evaluate(async locations => { SETTINGS.locations = locations; await startDraft('EI'); await RENDERING; }, locations);
      assert.equal(await page.locator('#f_location').count(), 0);
      assert.equal(await page.evaluate(()=>DRAFT.data.location), locations[0] || await page.evaluate(()=>SETTINGS.business.name));
    }
    await page.evaluate(async () => {SETTINGS = null; go('setup'); await RENDERING;});
    assert.deepEqual(await page.locator('#app input, #app textarea').evaluateAll(all=>all.map(el=>el.id)), ['b_name','b_state','peak','acc']);
    ok(true, 'S8 short setup, single location, folded small-employer forms and deferred 300A details');
    const file = path.resolve(__dirname, '../incident-intake.html');
    const firstTime = {};
    for (const type of ['EI', 'VA', 'PD', 'TP']) firstTime[type] = (await countAnswers(browser, file, type)).length;
    const returning = (await countAnswers(browser, file, 'EI', true)).length;
    assert.deepEqual(firstTime, {EI:18, VA:13, PD:11, TP:9});
    assert.equal(returning, 17);
    ok(true, 'S9 first-time answers ' + JSON.stringify(firstTime) + ', returning employee reporter ' + returning);
    const fs = require('node:fs');
    const buildLog = fs.readFileSync(path.resolve(__dirname, '../docs/BUILD-LOG.md'), 'utf8');
    for (const batch of ['7', '7b', '8']) assert.ok(buildLog.includes('| Batch ' + batch + ' | AI coding assistant |'));
    const imageDir = path.resolve(__dirname,'../assets/features');
    for (const file of fs.readdirSync(imageDir)) {
      const png = fs.readFileSync(path.join(imageDir,file));
      assert.equal(png.toString('ascii',1,4), 'PNG'); assert.ok(png.readUInt32BE(16) > 0 && png.readUInt32BE(20) > 0);
    }
    ok(true, 'S10 gallery contains readable PNGs and the build log covers all three batches');
  } finally { await page.close(); }
};

async function checkLegacy(page, type, old) {
  const result = await page.evaluate(async ({type, old}) => {
    const inc = (await loadYear(YEAR, type))[0];
    Object.assign(inc.data, old);
    if (type === 'VA') Object.assign(inc.data, {otherInvolved:'yes', otherParties:[{name:'Example party', address:'12 Sample Street'}]});
    await saveIncident(inc);
    const saved = await findCase(inc.caseNo);
    go('incident', saved.caseNo); await RENDERING;
    function additional(root) {
      return [...root.querySelectorAll('h3')].filter(h => h.textContent === 'Additional details')
        .map(h => h.nextElementSibling.textContent).join(' ');
    }
    const printed = new DOMParser().parseFromString(reportDoc(saved, 'en'), 'text/html');
    const fields = fieldsOf(type);
    return { caseNo: saved.caseNo, data: saved.data, visible: additional(app()), printed: additional(printed),
      expected: Object.keys(old).map(id => valueText(fields.find(f => f.id === id), saved, 'en')),
      intake: fields.filter(f => wizardField(f, false)).map(f => f.id),
      correction: fields.filter(f => wizardField(f, true)).map(f => f.id) };
  }, {type, old});
  for (const [key, value] of Object.entries(old)) {
    assert.deepEqual(result.data[key], value);
    assert.ok(!result.intake.includes(key), key);
  }
  for (const value of result.expected) {
    assert.ok(value && result.visible.includes(value), value);
    assert.ok(result.printed.includes(value), value);
  }
  if (type === 'EI') assert.ok(result.correction.includes('caDone'));
  await page.click('#a'); await page.waitForSelector('#f_dateReported');
  await page.evaluate(async () => { DRAFT.step = wizOf(DRAFT.type).indexOf(DRAFT.type === 'EI' ? 'investigation' : 'followup'); await render(); });
  await page.fill('#f_corrective', 'Rechecked the sample incident.');
  await page.click('#nx'); await page.click('#nx');
  await page.fill('#aBy', 'Sample reviewer'); await page.fill('#aWhy', 'Checked the corrective action.');
  await page.click('#nx'); await page.waitForSelector('#a');
  const corrected = await page.evaluate(async id => (await findCase(id)).data, result.caseNo);
  assert.equal(corrected.corrective, 'Rechecked the sample incident.');
  for (const [key,value] of Object.entries(old)) assert.deepEqual(corrected[key], value, key);
}

async function countAnswers(browser, file, type, rememberedSigner = false) {
  const page = await browser.newPage({timezoneId: 'UTC'});
  const answers = [];
  try {
    await page.clock.setFixedTime(new Date('2026-10-15T12:00:00Z'));
    await page.goto(pathToFileURL(file).href); await page.click('#demo'); await page.waitForSelector('[data-open]');
    await page.evaluate(async ({type, rememberedSigner}) => {
      SETTINGS.locations = [];
      if (rememberedSigner) {
        MODE = 'folder'; // The demo's in-memory folder, with ordinary reporter preferences enabled.
        store.set('ii_reporter', 'Sample Reporter');
      }
      await startDraft(type);
      await RENDERING;
    }, {type, rememberedSigner});
    const values = { reporterName:'Sample Reporter', location:'Example Park', area:'Ticket booth',
      empName:'Sample Employee', jobTitle:'Attendant', injuryDate:'2026-10-15', activityBefore:'Lifting a box',
      whatHappened:'A sample incident occurred at the counter.', injuryDesc:'Small cut', bodyPart:'hand',
      treatment:'firstaid', clinicVisit:'no', er:'no', inpatient:'no', inpatientCare:'no', workRelated:'yes',
      death:'no', daysAway:'no', restricted:'no', loc:'no', amputation:'no', eyeLoss:'no', sharps:'no',
      significant:'no', category:'injury', privacy:'no', recordable:'no', incidentDate:'2026-10-15',
      accidentPlace:'Example Street', driverName:'Sample Driver', driverIsEmployee:'yes', onBusiness:'yes',
      vehOwner:'company', otherInvolved:'yes', name:'Sample Other Driver', anyoneInjured:'no', policeCalled:'no',
      propType:'equipment', ownership:'owned', propDesc:'A sample lift', cause:'impact', fireCalled:'no',
      personName:'Sample Visitor', personType:'visitor', firstAidOffered:'yes', ambulance:'no' };
    if (type !== 'PD') delete values.cause;
    if (type === 'PD') delete values.area;
    if (type !== 'EI') delete values.bodyPart;
    const steps = await page.evaluate(type => wizOf(type).length, type);
    for (let step=0; step<steps; step++) {
      if (await page.locator('#out_none').count()) {
        await page.check('#out_none'); answers.push('none');
      }
      for (const [key, value] of Object.entries(values)) {
        const input = page.locator('[data-f="' + key + '"]').first();
        if (!await input.isVisible()) continue;
        const kind = await input.getAttribute('type');
        if (kind === 'radio') {
          const option = page.locator('[data-f="' + key + '"][value="' + value + '"]');
          if (!await option.isChecked()) { await option.check(); answers.push(key); }
        } else if (await input.inputValue() !== value) {
          if (await input.evaluate(el => el.tagName === 'SELECT')) await input.selectOption(value);
          else await input.fill(value);
          answers.push(key);
        }
      }
      if (await page.locator('#sName').isVisible()) {
        if (!await page.inputValue('#sName')) { await page.fill('#sName','Sample Reporter'); answers.push('signature'); }
        await page.check('#sCert'); answers.push('certification');
      }
      await page.click('#nx'); await page.evaluate(() => RENDERING);
      if (await page.locator('.err:visible').count()) throw new Error(type + ' stopped at ' + await page.innerText('#app h2'));
    }
    await page.waitForSelector('#v');
    return answers;
  } finally { await page.close(); }
}
