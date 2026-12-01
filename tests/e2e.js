// End to end check. Run: node tests/e2e.js
// Opens the tool in headless Chromium, runs the demo from a double clicked file (file://),
// then fills a full Spanish report against a real browser folder (OPFS) and checks the output.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const FILE = path.resolve(__dirname, '..', 'incident-intake.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(FILE)); }).listen(0);
  const port = srv.address().port, browser = await chromium.launch();
  const errors = [];

  // ---- Part 1: demo, opened as a local file ----
  let page = await browser.newPage({ acceptDownloads: true }); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + FILE);
  await page.click('#demo'); await page.waitForSelector('[data-open]');
  ok(await page.locator('[data-open]').count() === 7, 'demo loads 7 sample incidents from file://');
  const rows = await page.$$eval('table tr', trs => trs.map(tr => [...tr.children].map(td => td.innerText.trim())));
  ok(rows[1][5] === '7' && rows[1][6] === '14', `sample case 1 counts 7 days away, 14 restricted (got ${rows[1][5]}, ${rows[1][6]})`);
  ok(rows[2][6] === '12', `open restricted case counts through today (got ${rows[2][6]})`);
  const rowOf = id => rows.find(r => r[0] && r[0].includes(id)) || [];
  ok((rowOf('-VA-001')[3] || '').includes('Riley Brooks'), 'vehicle accident sample shows on the home list');
  ok((rowOf('-PD-001')[3] || '').includes('Inventory') && rowOf('-PD-001')[3].includes('Water'), 'property damage sample shows on the home list');
  ok((rowOf('-TP-001')[3] || '').includes('Jamie Flores') && rowOf('-TP-001')[3].includes('Customer'), 'non-employee injury sample shows on the home list');
  await page.screenshot({ path: path.join(OUT, 'home.png'), fullPage: true });
  await page.click('#logs');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="EI"]')]);
  await dl.saveAs(path.join(OUT, 'demo-log.xlsx'));
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="VA"]')]);
  await dl2.saveAs(path.join(OUT, 'demo-vehicle-log.xlsx'));
  const [dl3] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="PD"]')]);
  await dl3.saveAs(path.join(OUT, 'demo-property-log.xlsx'));
  const [dl4] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="TP"]')]);
  await dl4.saveAs(path.join(OUT, 'demo-non-employee-log.xlsx'));
  await page.click('#f300'); await page.waitForSelector('.formdoc');
  const f300 = await page.innerText('.formdoc');
  ok(f300.includes('Privacy case') && !f300.includes('Casey Nguyen'), '300 hides the name on a privacy case');
  ok(!f300.includes('Alex Kim'), '300 leaves out the first aid only case');
  await page.screenshot({ path: path.join(OUT, 'form300.png'), fullPage: true });
  await page.click('#b'); await page.click('#f300a'); await page.waitForSelector('.formdoc');
  await page.screenshot({ path: path.join(OUT, 'form300a.png'), fullPage: true });
  await page.click('#homeLink'); await page.click('#about'); await page.waitForSelector('table');
  fs.writeFileSync(path.join(OUT, 'sources.md'), await page.evaluate(() => sourcesMarkdown()));
  await page.close();

  // ---- Part 2: full Spanish report saved to a real folder handle ----
  page = await browser.newPage({ viewport: { width: 1100, height: 900 } }); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${port}/#test-opfs`);
  await page.waitForSelector('#b_name');
  await page.fill('#b_name', 'Redwood Supply Co. (made up)'); await page.fill('#b_city', 'Springfield'); await page.fill('#b_state', 'CA');
  await page.check('#acc'); await page.click('#save'); await page.waitForSelector('#new');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.querySelector('#new') && document.querySelector('#new').innerText.includes('Nuevo'), null, { timeout: 3000 }).catch(() => {});
  ok((await page.innerText('#new')).includes('Nuevo incidente'), 'language switch shows Spanish');
  await page.click('#new'); await page.click('[data-type="EI"]');
  const d = new Date(), iso = n => { const x = new Date(d); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const inj = iso(-10) < `${d.getFullYear()}-01-01` ? `${d.getFullYear()}-01-01` : iso(-10);
  const fill = async o => { for (const [k, v] of Object.entries(o)) { const el = page.locator(`[data-f="${k}"]`).first(); const tag = await el.evaluate(e => e.tagName + ':' + (e.type || ''));
    if (tag.startsWith('SELECT')) await el.selectOption(v); else if (tag.endsWith(':radio')) await page.check(`[data-f="${k}"][value="${v}"]`); else if (tag.endsWith(':checkbox')) await el.check(); else await el.fill(v); } };
  await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'required fields are enforced');
  await fill({ reporterName: 'Ana Torres', reporterTitle: 'Gerente', reporterPhone: '555-0101', location: 'Bodega', area: 'Pasillo 3' }); await page.click('#nx');
  await fill({ empName: 'Luis Ortega', jobTitle: 'Operador de montacargas', empStreet: '56 Sample Lane', empCity: 'Springfield', empState: 'CA', empZip: '90000', dob: '1988-02-02', hireDate: '2020-01-06', sex: 'male' }); await page.click('#nx');
  await fill({ injuryDate: inj, timeBegan: '07:00', timeEvent: '09:30', activityBefore: 'Bajando una tarima con el montacargas.', whatHappened: 'Se resbaló al bajar del montacargas y cayó sobre la muñeca.', injuryDesc: 'Fractura', bodyPart: 'wrist', side: 'right', object: 'piso de concreto', nature: 'fracture', cause: 'slip' }); await page.click('#nx');
  await fill({ treatment: 'medical' }); await fill({ physician: 'Dr. C. Example', facility: 'Hospital de Ejemplo', er: 'yes', inpatient: 'yes' }); await fill({ inpatientCare: 'yes' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'yes' }); await fill({ firstDayAway: iso(-9) < inj ? inj : iso(-9), restricted: 'no', loc: 'no', significant: 'yes', amputation: 'no', eyeLoss: 'no', privacy: 'no' });
  const outcome = await page.innerText('#app');
  ok(outcome.includes('24 horas'), '24 hour OSHA banner shows for in-patient hospitalization');
  ok(await page.isChecked('[data-f="recordable"][value="yes"]'), 'tool suggests recordable and pre-selects yes');
  await page.screenshot({ path: path.join(OUT, 'outcome-es.png'), fullPage: true });
  await page.click('#nx');
  await fill({ ppeRequired: 'no', rootCause: 'Escalón mojado.', corrective: 'Colocar cinta antideslizante.' }); await page.click('#nx');
  await page.setInputFiles('#fi', { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }); await page.click('#nx');
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const caseNo = `${inj.slice(0, 4)}-EI-001`;
  ok((await page.innerText('#app')).includes(caseNo), 'case number assigned: ' + caseNo);
  await page.click('#v'); await page.waitForSelector('#u');
  ok((await page.innerText('#app')).includes('Ingresado en español'), 'report is tagged as entered in Spanish');
  // case update: back on restricted duty 3 days ago
  await page.click('#u'); await page.selectOption('#us', 'restricted'); await page.fill('#ue', iso(-3)); await page.fill('#ub', 'Ana Torres'); await page.click('#s'); await page.waitForSelector('#u');
  // amend
  await page.click('#a'); for (let i = 0; i < 7; i++) { if (i === 1) await page.fill('[data-f="jobTitle"]', 'Operador'); await page.click('#nx'); }
  await page.fill('#aBy', 'Ana Torres'); await page.fill('#aWhy', 'Corregir el puesto'); await page.click('#nx'); await page.waitForSelector('#u');
  ok((await page.innerText('#app')).includes('Corregir el puesto'), 'amendment is kept in the history');
  // read back what was written to the folder
  const dump = await page.evaluate(async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; });
  const names = Object.keys(dump).sort(); console.log(names.join('\n'));
  const folder = `${inj.slice(0, 4)}/Employee Injury/${caseNo} ${inj} Ortega L/`;
  ok(names.includes(folder + `${caseNo} data.json`), 'data file written in the incident folder');
  ok(names.includes(folder + `${caseNo} Incident Report.html`) && names.includes(folder + `${caseNo} Informe de incidente.html`), 'English and Spanish reports written');
  ok(names.includes(folder + `${caseNo} photo 01.png`), 'photo copied and renamed');
  const xl = names.find(n => n.endsWith('Employee Injury Log.xlsx')); ok(!!xl, 'yearly Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-log.xlsx'), Buffer.from(dump[xl]));
  const inc = JSON.parse(dump[folder + `${caseNo} data.json`]);
  const c = await page.evaluate(i => countDays(i), inc);
  console.log('counts', JSON.stringify(c));
  ok(c.restr === 4 && c.current === 'restricted', `restricted days count through today inclusive (got ${c.restr})`);
  ok(inc.amendments.length === 1 && inc.amendments[0].changes[0].field === 'jobTitle', 'amendment records the changed field');
  // pure logic checks
  const logic = await page.evaluate(() => { const mk = (d, u) => ({ data: { injuryDate: '2026-03-10', recordable: 'yes', ...d }, updates: u || [], createdAt: '2026-03-10T00:00:00Z' }); return {
    ex: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'restricted', effective: '2026-03-18' }, { status: 'full', effective: '2026-04-01' }]), '2026-06-01'),
    sameDay: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-10' }, [{ status: 'full', effective: '2026-03-12' }]), '2026-06-01'),
    cap: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }), '2027-03-11'),
    capMix: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'restricted', effective: '2026-06-19' }]), '2027-03-11'),
    left: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'left_unrelated', effective: '2026-03-21' }]), '2026-06-01'),
    est: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'away', effective: '2026-03-11', expected: '2026-03-31' }]), '2026-03-15'),
    perm: countDays(mk({ restricted: 'yes', restrictStart: '2026-03-11' }, [{ status: 'permanent', effective: '2026-03-11' }]), '2026-06-01'),
    cls: [classify(mk({ death: 'yes', daysAway: 'yes' })), classify(mk({ daysAway: 'yes' })), classify(mk({ restricted: 'yes' })), classify(mk({})), classify(mk({ recordable: 'no', daysAway: 'yes' }))],
    sug: [suggestion({ workRelated: 'yes', treatment: 'firstaid' }), suggestion({ workRelated: 'yes', treatment: 'medical' }), suggestion({ workRelated: 'no', treatment: 'medical' }), suggestion({ workRelated: 'unsure' }), suggestion({ workRelated: 'yes', treatment: 'none', loc: 'yes' })],
    sev: [severe({ death: 'yes' }), severe({ inpatient: 'yes', inpatientCare: 'no' }), severe({ inpatient: 'yes', inpatientCare: 'yes' }), severe({ amputation: 'yes' }), severe({ workRelated: 'no', death: 'yes' })],
  }; });
  console.log(JSON.stringify(logic));
  ok(logic.ex.away === 7 && logic.ex.restr === 14, 'brief example: 7 away, 14 restricted');
  ok(logic.sameDay.away === 1, 'day of injury is not counted');
  ok(logic.cap.away === 180 && logic.cap.capped, '180 day cap on days away');
  ok(logic.capMix.away === 100 && logic.capMix.restr === 80 && logic.capMix.capped, '180 day cap across away plus restricted');
  ok(logic.left.away === 10, 'count stops when employee leaves for unrelated reasons');
  ok(logic.est.away === 20 && logic.est.est, 'open case uses the expected return date as an estimate');
  ok(logic.perm.restr === 1, 'permanent modification counts at least one restricted day');
  ok(logic.cls.join() === 'G,H,I,J,', 'most serious outcome picked for columns G to J');
  ok(logic.sug.join() === 'no,yes,no,unsure,yes', 'recordability suggestion');
  ok(JSON.stringify(logic.sev) === '[["sev8"],[],["sev24"],["sev24"],[]]', 'severe event banner rules');
  await page.screenshot({ path: path.join(OUT, 'incident-es.png'), fullPage: true });
  // ---- Part 3: vehicle accident with two other parties and an injured employee, then a linked injury report ----
  await page.click('#h'); await page.waitForSelector('#new'); await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.querySelector('#new') && document.querySelector('#new').innerText.includes('New incident'));
  await page.click('#new'); await page.click('[data-type="VA"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Yard' }); await page.click('#nx');
  await fill({ incidentDate: inj, incidentTime: '15:20', accidentPlace: 'Example Ave and 2nd Street, Springfield, CA', weather: 'rain', road: 'wet', light: 'day', whatHappened: 'Our truck was struck from behind while stopped at a light.' }); await page.click('#nx');
  await fill({ driverName: 'Dana Whitfield', driverIsEmployee: 'yes', onBusiness: 'yes', vehOwner: 'company', vehYear: '2020', vehMake: 'Example', vehModel: 'Box Truck', vehPlate: '0TST000 CA', vehUnit: '7', drivable: 'no' }); await fill({ towedTo: 'Example Tow, 555-0188' }); await page.click('#nx');
  await fill({ otherInvolved: 'yes' });
  await page.fill('#f_otherParties0_name', 'Pat Sample'); await page.selectOption('#f_otherParties0_role', 'driver'); await page.fill('#f_otherParties0_insurer', 'Example Mutual (made up)'); await page.fill('#f_otherParties0_policy', 'EX-000001');
  await page.click('[data-add="otherParties"]'); await page.waitForSelector('#f_otherParties1_name');
  ok(await page.inputValue('#f_otherParties0_name') === 'Pat Sample', 'adding a second party keeps the first one');
  await page.fill('#f_otherParties1_name', 'Lee Passenger'); await page.selectOption('#f_otherParties1_role', 'passenger');
  await page.click('[data-add="otherParties"]'); await page.waitForSelector('#f_otherParties2_name'); await page.click('[data-del="otherParties"][data-i="2"]');
  ok(await page.locator('fieldset.grp').count() === 2, 'a party can be removed');
  await page.screenshot({ path: path.join(OUT, 'vehicle-parties.png'), fullPage: true });
  await page.click('#nx');
  await fill({ anyoneInjured: 'yes' }); await fill({ injuredWho: 'Our driver, neck pain, taken to urgent care.', empInjured: 'yes', policeCalled: 'yes' }); await fill({ policeAgency: 'Springfield Police (made up)', policeReport: '00-000001' }); await page.click('#nx');
  await fill({ reportedCarrier: 'yes' }); await fill({ claimNo: 'CLM-000001', corrective: 'None.' }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('Photo checklist'), 'vehicle form shows the photo checklist');
  await page.click('#nx'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const vaNo = `${inj.slice(0, 4)}-VA-001`;
  ok((await page.innerText('#app')).includes(vaNo), 'vehicle case number assigned: ' + vaNo);
  ok(await page.locator('#lk').count() === 1, 'injured employee prompts a linked injury report');
  await page.click('#lk'); await page.waitForSelector('[data-f="area"]');
  ok(await page.inputValue('[data-f="area"]') === 'Example Ave and 2nd Street, Springfield, CA', 'linked report copies the accident location');
  await page.click('#nx'); ok(await page.inputValue('[data-f="empName"]') === 'Dana Whitfield', 'linked report copies the driver as the employee');
  await fill({ jobTitle: 'Driver' }); await page.click('#nx');
  ok(await page.inputValue('[data-f="injuryDate"]') === inj, 'linked report copies the date');
  await fill({ timeBegan: '07:00', activityBefore: 'Driving the box truck on a delivery.', injuryDesc: 'Neck strain', bodyPart: 'neck', nature: 'sprain' }); await page.click('#nx');
  await fill({ treatment: 'medical', er: 'no', inpatient: 'no' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', privacy: 'no' }); await page.click('#nx'); await page.click('#nx'); await page.click('#nx');
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const dump2 = await page.evaluate(async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; });
  const n2 = Object.keys(dump2).sort(); console.log(n2.filter(n => n.includes('Vehicle')).join('\n'));
  const vf = `${inj.slice(0, 4)}/Vehicle Accident/${vaNo} ${inj} Unit 7/`;
  ok(n2.includes(vf + `${vaNo} data.json`) && n2.includes(vf + `${vaNo} Incident Report.html`), 'vehicle folder, data file and report written');
  const vxl = n2.find(n => n.endsWith('Vehicle Accident Log.xlsx')); ok(!!vxl, 'vehicle Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-vehicle-log.xlsx'), Buffer.from(dump2[vxl]));
  const va = JSON.parse(dump2[vf + `${vaNo} data.json`]), ei2 = JSON.parse(dump2[n2.find(n => n.includes('-EI-002') && n.endsWith('data.json'))]);
  ok(va.data.otherParties.length === 2 && va.data.otherParties[1].name === 'Lee Passenger', 'both other parties saved');
  ok(va.linked.includes(ei2.caseNo) && ei2.linked.includes(vaNo), 'vehicle and injury reports link to each other');
  await page.click('#v'); await page.waitForSelector('#a');
  ok(await page.locator('#u').count() === 1, 'injury report still has case updates');
  await page.click('[data-link]'); await page.waitForFunction(v => document.querySelector('#app h2') && document.querySelector('#app h2').innerText.includes(v), vaNo);
  ok(await page.locator('#u').count() === 0 && await page.locator('#p301').count() === 0, 'vehicle report has no OSHA buttons');
  // amend the vehicle report: change a party, check history
  await page.click('#a'); await page.click('#nx'); await page.click('#nx'); await page.click('#nx'); await page.fill('#f_otherParties0_phone', '555-0144'); for (let i = 0; i < 4; i++) await page.click('#nx');
  await page.fill('#aBy', 'Ana Torres'); await page.fill('#aWhy', 'Added phone'); await page.click('#nx'); await page.waitForSelector('#a');
  ok((await page.innerText('#app')).includes('Added phone') && (await page.innerText('#app')).includes('555-0144'), 'vehicle amendment kept in the history');
  await page.screenshot({ path: path.join(OUT, 'vehicle-incident.png'), fullPage: true });

  // ---- Part 4: property damage or loss, saved to the same folder ----
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.click('[data-type="PD"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Yard', area: 'Tool crib' }); await page.click('#nx');
  await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'property form enforces required fields');
  await fill({ propType: 'equipment', ownership: 'leased' }); await fill({ ownerInfo: 'Example Rentals (made up), 555-0177', propDesc: 'One portable generator, serial EX-0001.' }); await page.click('#nx');
  await fill({ incidentDate: inj, dateEstimated: 1, timeUnknown: 1, cause: 'theft' });
  ok(await page.locator('[data-f="forcedEntry"]').count() > 0, 'theft shows the forced entry question');
  await fill({ forcedEntry: 'yes', whatHappened: 'The generator was missing from the tool crib when the crew arrived. The padlock was cut.', foundBy: 'Ana Torres', foundDate: inj, lastGood: 'The evening before, at lock up' }); await page.click('#nx');
  await fill({ extent: 'Generator gone. Padlock destroyed.', estimate: '$1,200', outOfService: 'no', vendorCalled: 'no' }); await page.click('#nx');
  await fill({ anyoneInjured: 'no', policeCalled: 'yes', fireCalled: 'no' }); await fill({ policeAgency: 'Springfield Police (made up)', policeReport: '00-000002' }); await page.click('#nx');
  await fill({ reportedCarrier: 'no', corrective: 'Add a second lock and a camera at the tool crib.' }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('before cleanup'), 'property form shows its photo checklist');
  await page.click('#nx'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const pdNo = `${inj.slice(0, 4)}-PD-001`;
  ok((await page.innerText('#app')).includes(pdNo), 'property case number assigned: ' + pdNo);
  ok(await page.locator('#lk').count() === 0, 'no linked injury report offered when nobody was hurt');
  const dump3 = await page.evaluate(async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; });
  const n3 = Object.keys(dump3).sort(); console.log(n3.filter(n => n.includes('Property')).join('\n'));
  const pf = `${inj.slice(0, 4)}/Property Damage/${pdNo} ${inj} Theft/`;
  ok(n3.includes(pf + `${pdNo} data.json`) && n3.includes(pf + `${pdNo} Incident Report.html`), 'property folder, data file and report written');
  const pxl = n3.find(n => n.endsWith('Property Damage Log.xlsx')); ok(!!pxl, 'property Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-property-log.xlsx'), Buffer.from(dump3[pxl]));
  const pd = JSON.parse(dump3[pf + `${pdNo} data.json`]);
  ok(pd.data.cause === 'theft' && pd.data.dateEstimated === true && pd.data.ownerInfo.includes('Example Rentals'), 'property answers saved as codes and text');
  await page.click('#v'); await page.waitForSelector('#a');
  ok(await page.locator('#u').count() === 0 && await page.locator('#p301').count() === 0, 'property report has no OSHA buttons');
  await page.screenshot({ path: path.join(OUT, 'property-incident.png'), fullPage: true });
  // property damage with an injured employee leads into a linked injury report; also check the Spanish wording renders
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.click('[data-type="PD"]'); await page.waitForSelector('[data-f="location"]');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.body.innerText.includes('Lugar exacto'));
  await fill({ location: 'Yard', area: 'Shop floor' }); await page.click('#nx');
  const esStep = await page.innerText('#app');
  ok(esStep.includes('Qué se dañó o se perdió') && esStep.includes('¿De quién es?') && !esStep.includes('undefined'), 'property form renders in Spanish');
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.body.innerText.includes('Who owns it?'));
  await fill({ propType: 'building', ownership: 'owned', propDesc: 'Shelving unit collapsed.' }); await page.click('#nx');
  await fill({ incidentDate: inj, incidentTime: '10:15', cause: 'equipment', whatHappened: 'A shelving unit collapsed while it was being loaded.' }); await page.click('#nx');
  await page.click('#nx');
  await fill({ anyoneInjured: 'yes' }); await fill({ injuredWho: 'One employee, bruised shoulder.', empInjured: 'yes', policeCalled: 'no', fireCalled: 'no' }); await page.click('#nx');
  await page.click('#nx'); await page.click('#nx'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  ok(await page.locator('#lk').count() === 1, 'property damage with an injured employee prompts a linked injury report');
  await page.click('#lk'); await page.waitForSelector('[data-f="area"]');
  ok(await page.inputValue('[data-f="area"]') === 'Shop floor', 'linked report copies the exact spot from the property report');
  await page.click('#homeLink'); await page.waitForSelector('#new');

  // ---- Part 5: non-employee injury (customer, visitor, vendor), saved to the same folder ----
  await page.click('#new'); ok(await page.locator('[data-type]:not([disabled])').count() === 4 && await page.locator('button[disabled]').count() === 0, 'all four incident types can be started');
  await page.click('[data-type="TP"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Yard' }); await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'non-employee form requires the exact spot');
  await fill({ area: 'Front gate, by the sign in table' }); await page.click('#nx');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.body.innerText.includes('La persona lesionada'));
  const esTp = await page.innerText('#app');
  ok(esTp.includes('¿Por qué estaba aquí?') && !esTp.includes('undefined'), 'non-employee form renders in Spanish');
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.body.innerText.includes('Why were they here?'));
  ok((await page.content()).includes('supervise day to day'), 'help note points supervised temp and contract workers to the employee form');
  await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'non-employee form enforces required fields');
  await fill({ personName: 'Dana Whitfield', personType: 'vendor' });
  ok(await page.locator('[data-f="personCompany"]').count() > 0 && await page.locator('[data-f="personTypeOther"]').count() === 0, 'vendor shows the company question only');
  await fill({ personCompany: 'Example Courier (made up)', personPhone: '555-0133', personAddress: 'declined' }); await page.click('#nx');
  await fill({ incidentDate: inj, incidentTime: '11:05', activity: 'Carrying a parcel to the office.', whatHappened: 'The driver stepped off the curb at the front gate and rolled the left ankle.', theirWords: 'I did not see the curb.' }); await page.click('#nx');
  await fill({ surface: 'stairs', lighting: 'good', surfaceDetail: 'Painted curb, dry.', outdoors: 'yes' });
  ok(await page.locator('[data-f="weather"]').count() > 0, 'outdoors shows the weather question');
  await fill({ weather: 'clear', warnings: 'na', footwear: 'Work boots' }); await page.click('#nx');
  await fill({ complaint: 'Left ankle', visibleInjury: 'Limping. No swelling seen.', bodyPart: 'ankle', side: 'left', firstAidOffered: 'yes', ambulance: 'no', declined: 'yes' }); await fill({ firstAidDetail: 'Cold pack, by Ana Torres', takenWhere: 'Drove away to finish the route.' }); await page.click('#nx');
  await fill({ witnesses: 'Lee Ortega 555-0199', photosTaken: 'yes', cameras: 'yes' });
  ok(await page.locator('[data-f="videoSaved"]').count() > 0, 'camera footage shows the saved copy question');
  await fill({ videoSaved: 'no' }); await page.click('#nx');
  await fill({ reportedCarrier: 'no', corrective: 'Repaint the curb edge in yellow.' }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('exactly as it was found'), 'non-employee form shows its photo checklist');
  await page.click('#nx'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const tpNo = `${inj.slice(0, 4)}-TP-001`, doneTp = await page.innerText('#app');
  ok(doneTp.includes(tpNo), 'non-employee case number assigned: ' + tpNo);
  ok(doneTp.includes('promise to pay bills') && !doneTp.includes('claim paperwork'), 'next steps warn against discussing fault, and leave out the employee step');
  ok(await page.locator('#lk').count() === 0, 'no linked employee report offered on a non-employee injury');
  const dump4 = await page.evaluate(async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') || n.endsWith('.html') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; });
  const n4 = Object.keys(dump4).sort(); console.log(n4.filter(n => n.includes('Non-Employee')).join('\n'));
  const tf = `${inj.slice(0, 4)}/Non-Employee Injury/${tpNo} ${inj} Whitfield D/`;
  ok(n4.includes(tf + `${tpNo} data.json`) && n4.includes(tf + `${tpNo} Incident Report.html`), 'non-employee folder, data file and report written');
  const txl = n4.find(n => n.endsWith('Non-Employee Injury Log.xlsx')); ok(!!txl, 'non-employee Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-non-employee-log.xlsx'), Buffer.from(dump4[txl]));
  const tp = JSON.parse(dump4[tf + `${tpNo} data.json`]);
  ok(tp.data.personType === 'vendor' && tp.data.warnings === 'na' && tp.data.bodyPart === 'ankle' && tp.data.personCompany.includes('Example Courier'), 'non-employee answers saved as codes and text');
  const tpRep = dump4[tf + `${tpNo} Incident Report.html`];
  ok(tpRep.includes('Dana Whitfield') && tpRep.includes('Vendor, contractor, or delivery person') && tpRep.includes('There was no hazard to mark'), 'printed report shows the labels, not the codes');
  await page.click('#v'); await page.waitForSelector('#a');
  ok(await page.locator('#u').count() === 0 && await page.locator('#p301').count() === 0, 'non-employee report has no OSHA buttons');
  await page.screenshot({ path: path.join(OUT, 'non-employee-incident.png'), fullPage: true });
  await page.click('#homeLink'); await page.waitForSelector('#new');

  ok(errors.length === 0, 'no browser errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})();
