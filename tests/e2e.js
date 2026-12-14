// End to end check. Run: node tests/e2e.js
// Opens the tool in headless Chromium, runs the demo from a double clicked file (file://),
// then fills a full Spanish report against a real browser folder (OPFS) and checks the output.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const FILE = path.resolve(__dirname, '..', 'incident-intake.html');
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const txt = x => Buffer.from(x).toString('utf8');   // the Excel files are stored without compression, so their text can be searched
const DUMP = async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') || n.endsWith('.html') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; };

(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(FILE)); }).listen(0);
  const port = srv.address().port, browser = await chromium.launch();
  const errors = [];

  // ---- Part 1: demo, opened as a local file ----
  let page = await browser.newPage({ acceptDownloads: true }); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('dialog', d => d.accept());
  await page.goto('file://' + FILE);
  const disc = await page.innerText('#disc');
  ok(disc.includes('Not legal advice.') && disc.includes('federal OSHA') && disc.includes('some states have different or additional requirements') && !disc.includes('not for sale') && disc.includes('you may run into bugs'), 'welcome screen shows the full disclaimer');
  ok(await page.locator('#disc a[href="https://www.osha.gov/recordkeeping"]').count() === 1 && await page.locator('#disc a[href="https://www.osha.gov/stateplans"]').count() === 1 && await page.locator('#disc b').count() === 2, 'disclaimer links to osha.gov and shows the state note in bold');
  ok((await page.innerText('#privNote')).includes('OneDrive') && (await page.innerText('#privNote')).includes('sends nothing anywhere') && !(await page.innerText('#app')).includes('Nothing leaves your computer'), 'welcome screen says the tool sends nothing, and that a synced folder is copied to that service');
  ok((await page.innerText('#foot')).includes('Not legal advice.'), 'every screen carries a one line not legal advice footer');
  ok(await page.locator('#remF').count() === 1 && !(await page.isChecked('#remF')) && await page.evaluate(() => !rememberFolder()), 'the records folder is not remembered on this computer unless the box is ticked (outside review M7)');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.querySelector('#disc').innerText.includes('No es asesoría legal.'));
  ok(!(await page.innerText('#disc')).includes('{') && (await page.innerText('#disc')).includes('algunos estados tienen requisitos diferentes'), 'disclaimer renders in Spanish');
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.querySelector('#disc').innerText.includes('Not legal advice.'));
  await page.click('#demo'); await page.waitForSelector('[data-open]');
  ok(await page.locator('[data-open]').count() === 7, 'demo loads 7 sample incidents from file://');
  const rows = await page.$$eval('table tr', trs => trs.map(tr => [...tr.children].map(td => td.innerText.trim())));
  const dayCells = await page.$$eval('table tr', trs => trs.map(tr => [tr.querySelector('[data-away]')?.innerText, tr.querySelector('[data-restr]')?.innerText]));
  ok(dayCells[1][0] === '7' && dayCells[1][1] === '14', `sample case 1 counts 7 days away, 14 restricted (got ${dayCells[1][0]}, ${dayCells[1][1]})`);
  ok(dayCells[2][1] === '12', `open restricted case counts through today (got ${dayCells[2][1]})`);
  ok(rows[0].length === 7 && dayCells.slice(1).filter(c => c[0] !== undefined).length <= 3, 'home list has seven columns, and day counts show only on employee injury rows that have any');
  const rowOf = id => rows.find(r => r[0] && r[0].includes(id)) || [];
  ok((rowOf('-VA-001')[3] || '').includes('Tom Smith'), 'vehicle accident sample shows on the home list');
  ok((rowOf('-PD-001')[3] || '').includes('Inventory') && rowOf('-PD-001')[3].includes('Water'), 'property damage sample shows on the home list');
  ok((rowOf('-TP-001')[3] || '').includes('Jane Q. Public') && rowOf('-TP-001')[3].includes('Customer'), 'non-employee injury sample shows on the home list');
  await page.screenshot({ path: path.join(OUT, 'home.png'), fullPage: true });
  ok((await page.getAttribute('body', 'data-demo')).includes('SAMPLE'), 'demo pages carry a SAMPLE mark for printing');
  ok(await page.$$eval('#yr option', o => o.length) === 6, 'the year list always offers this year and the five before it');
  await page.click('#logs');
  ok((await page.getAttribute('#exNote', 'data-ex')) === 'big' && (await page.innerText('#exNote')).includes('12') && (await page.innerText('#exNote')).includes('Appendix A to Subpart B'), 'logs screen says what the headcount from setup means for OSHA logs');
  ok(await page.locator('#multiLoc').count() === 1 && (await page.innerText('#multiLoc')).includes('1904.30'), 'more than one location brings up the one log per establishment note');
  ok(await page.locator('[data-rb]').count() === 0 && await page.locator('#rbAll').count() === 1 && await page.locator('label[for="y_exec"] .help').count() === 1, 'one rebuild link replaces four buttons, and the certifying executive field has a help note');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="EI"]')]);
  await dl.saveAs(path.join(OUT, 'demo-log.xlsx'));
  const demoLog = txt(fs.readFileSync(path.join(OUT, 'demo-log.xlsx')));
  ok(dl.suggestedFilename().startsWith('SAMPLE ') && demoLog.includes('SAMPLE. Made up data, not a real record.'), 'demo log is named and marked SAMPLE');
  ok(demoLog.includes('Not legal advice.') && demoLog.includes('Day counts are through'), 'Excel log carries the not legal advice line and the date its day counts run through');
  ok(!demoLog.includes('(3) Date of birth') && !demoLog.includes('Jane Roe') && !demoLog.includes('12 Sample Lane'), 'yearly log holds no 301 data: no privacy case name, home address or birth date');
  const [dl301] = await Promise.all([page.waitForEvent('download'), page.click('#dl301')]);
  await dl301.saveAs(path.join(OUT, 'demo-301-data.xlsx'));
  const demo301 = txt(fs.readFileSync(path.join(OUT, 'demo-301-data.xlsx')));
  ok(dl301.suggestedFilename().includes('OSHA 301 Data (confidential)') && demo301.includes('Confidential.') && demo301.includes('(3) Date of birth') && demo301.includes('Jane Roe'), '301 data is its own confidential file');
  ok((await page.innerText('#filesNote')).includes('1904.35'), 'logs screen says to keep the confidential files out of what is handed over');
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="VA"]')]);
  await dl2.saveAs(path.join(OUT, 'demo-vehicle-log.xlsx'));
  const [dl3] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="PD"]')]);
  await dl3.saveAs(path.join(OUT, 'demo-property-log.xlsx'));
  const [dl4] = await Promise.all([page.waitForEvent('download'), page.click('[data-dl="TP"]')]);
  await dl4.saveAs(path.join(OUT, 'demo-non-employee-log.xlsx'));
  const demoRep = await page.evaluate(async () => reportDoc((await loadYear(YEAR, 'EI'))[0], 'en')); fs.writeFileSync(path.join(OUT, 'demo-report.html'), demoRep);
  ok(demoRep.includes('data-sample') && demoRep.includes('SAMPLE. Made up data') && demoRep.includes('data-conf') && demoRep.includes('John Smith') && demoLog.includes('Carrier report'), 'a report printed from the demo is marked SAMPLE and confidential, and the demo log has a To do column');
  await page.click('#f300'); await page.waitForSelector('.formdoc');
  const f300 = await page.innerText('.formdoc');
  ok((await page.innerText('#formNote')).includes('Some states have different or additional requirements'), 'OSHA form screen carries the state rules note');
  ok(await page.locator('#formNote [data-consult]').count() === 1, 'OSHA form screen says to check with your attorney, carrier, or TPA');
  ok(f300.includes('Privacy case') && !f300.includes('Jane Roe'), '300 hides the name on a privacy case');
  ok(f300.includes('Puncture wound, treated by a doctor') && !f300.includes('Needlestick'), '300 column F shows the general description on a privacy case, not the full one (29 CFR 1904.29(b)(9))');
  ok(f300.includes('Not legal advice.') && f300.includes('Day counts are through'), '300 footer prints the not legal advice line and the counted through date');
  ok(f300.includes('OSHA has not reviewed or approved this tool') && !f300.includes('Printed from Incident Intake as an equivalent form under'), '300 footer says the tool is not reviewed by OSHA');
  ok(!f300.includes('Richard Roe'), '300 leaves out the first aid only case');
  await page.screenshot({ path: path.join(OUT, 'form300.png'), fullPage: true });
  await page.click('#b'); await page.click('#f300a'); await page.waitForSelector('.formdoc');
  await page.screenshot({ path: path.join(OUT, 'form300a.png'), fullPage: true });
  ok((await page.innerText('#openEst')).includes('-EI-002') && !(await page.innerText('#openEst')).includes('-EI-001'), '300A screen lists the open case that has no expected return date');
  await page.click('#homeLink'); await page.waitForSelector('#yr'); await page.selectOption('#yr', String(new Date().getFullYear() - 3)); await page.waitForFunction(() => !document.querySelector('[data-open]'));
  await page.click('#logs'); await page.click('#f300a'); await page.waitForSelector('.formdoc');
  ok((await page.innerText('.formdoc')).includes(String(new Date().getFullYear() - 3)) && await page.locator('#openEst').count() === 0, 'a 300A can be opened for a past year with no incidents');
  await page.click('#homeLink'); await page.waitForSelector('#yr'); await page.selectOption('#yr', String(new Date().getFullYear())); await page.waitForSelector('[data-open]');
  await page.click('#about'); await page.waitForSelector('table');
  ok(await page.locator('details.src').count() === 4 && await page.locator('details.src[open]').count() === 0 && (await page.innerText('details.src summary >> nth=0')).includes('72'), 'the About screen folds the field tables away, one block per incident type');
  fs.writeFileSync(path.join(OUT, 'sources.md'), await page.evaluate(() => sourcesMarkdown()));
  await page.close();

  // ---- Part 2: full Spanish report saved to a real folder handle ----
  page = await browser.newPage({ viewport: { width: 1100, height: 900 } }); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('dialog', d => d.accept());
  await page.goto(`http://localhost:${port}/#test-opfs`);
  await page.waitForSelector('#b_name');
  await page.fill('#b_name', 'Acme Corporation (made up)'); await page.fill('#b_city', 'Anytown'); await page.fill('#b_state', 'XX');
  ok((await page.innerText('#disc')).includes('Not legal advice.'), 'setup screen shows the disclaimer above the accept box');
  ok(await page.isHidden('#multiLoc'), 'no location note with no locations listed');
  await page.fill('#locs', 'Main park\nWater park'); ok(await page.isVisible('#multiLoc'), 'two locations in setup bring up the one log per establishment note');
  await page.fill('#locs', ''); ok(await page.isHidden('#multiLoc'), 'the note goes away again');
  ok((await page.innerText('#exNote')).includes('10 or fewer') && (await page.innerText('#exNote')).includes('Bureau of Labor Statistics') && (await page.innerText('#privNote')).includes('driver'), 'setup carries the small employer rule and the privacy note');
  await page.fill('#peak', '9');
  await page.click('#save'); await page.waitForTimeout(300);
  ok(await page.locator('label.needs:has(#acc)').count() === 1 && await page.locator('#b_name').count() === 1 && (await page.innerText('label:has(#acc)')).includes('*'), 'an unticked notice box in setup is outlined in red, has an asterisk, and nothing is saved');
  await page.check('#acc'); await page.click('#save'); await page.waitForSelector('#new');
  const ex9 = await page.evaluate(() => ({ html: exemptHtml(YEAR), pk: SETTINGS.peakEmp[new Date().getFullYear() - 1], old: exemptHtml(YEAR - 2) }));
  ok(ex9.pk === 9 && ex9.html.includes('data-ex="small"') && ex9.html.includes('1-800-321-OSHA') && ex9.old.includes('data-ex="ask"'), 'a peak headcount of 9 says OSHA logs are not required and what still must be reported; a year with no headcount gets the general rule');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.querySelector('#new') && document.querySelector('#new').innerText.includes('Nuevo'), null, { timeout: 3000 }).catch(() => {});
  ok((await page.innerText('#new')).includes('Nuevo incidente'), 'language switch shows Spanish');
  await page.click('#new'); await page.click('[data-type="EI"]');
  const d = new Date(), iso = n => { const x = new Date(d); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const inj = iso(-10) < `${d.getFullYear()}-01-01` ? `${d.getFullYear()}-01-01` : iso(-10);
  const fill = async o => { for (const [k, v] of Object.entries(o)) { const el = page.locator(`[data-f="${k}"]`).first(); const tag = await el.evaluate(e => e.tagName + ':' + (e.type || ''));
    if (tag.startsWith('SELECT')) await el.selectOption(v); else if (tag.endsWith(':radio')) await page.check(`[data-f="${k}"][value="${v}"]`); else if (tag.endsWith(':checkbox')) await el.check(); else await el.fill(v); } };
  await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'required fields are enforced');
  ok((await page.innerText('#sevFirst')).includes('1-800-321-OSHA'), 'step 1 of an employee injury report says when to call OSHA');
  ok(await page.locator('[data-f="reporterName"]').count() === 0, 'step 1 no longer asks who is reporting; the signing step does');
  await fill({ location: 'Parque principal', area: 'Plataforma del carrusel' }); await page.click('#nx');
  await fill({ empName: 'John Doe', jobTitle: 'Operador de juegos mecánicos', empStreet: '123 Main Street', empCity: 'Anytown', empState: 'XX', empZip: '00000', dob: '1988-01-01', hireDate: '2020-01-06', sex: 'male' }); await page.click('#nx');
  await fill({ injuryDate: inj, timeBegan: '07:00', timeEvent: '09:30', activityBefore: 'Ayudando a los visitantes a bajar del carrusel.', whatHappened: 'Se resbaló al bajar de la plataforma del carrusel y cayó sobre la muñeca.', injuryDesc: 'Fractura', bodyPart: 'wrist', side: 'right', object: 'piso de la plataforma', nature: 'fracture', cause: 'slip' }); await page.click('#nx');
  const faNote = await page.locator('#app').innerHTML();
  ok(faNote.includes('La lista de primeros auxilios de OSHA es completa') && faNote.includes('Protectores para dedos') && faNote.includes('Tomar líquidos por estrés de calor') && faNote.includes('puntos, grapas'), 'first aid help note carries the full OSHA list and medical treatment examples');
  await fill({ treatment: 'medical' }); ok(await page.locator('[data-f="er"]').count() === 0 && await page.locator('[data-f="inpatientCare"]').count() === 2, 'the emergency room and overnight questions wait for the one gate question; the admission question is always there');
  await fill({ seen: 'yes' }); await fill({ physician: 'Dr. C. Example', facility: 'Hospital de Ejemplo (ficticio)', er: 'yes', inpatient: 'no', inpatientCare: 'no' });
  ok(await page.locator('[data-sev]').count() === 0, 'no OSHA call banner without an admission for care');
  await fill({ inpatientCare: 'yes' });
  ok((await page.getAttribute('[data-sev]', 'data-sev')) === 'sev24' && (await page.innerText('[data-sev]')).includes('fax o correo electrónico no cuenta'), 'admission for care of any length shows the 24 hour banner on the treatment step, with the voicemail warning');
  ok(!(await page.innerText('[data-sev]')).includes('carretera'), 'road exception stays off a case with no vehicle cause');
  await fill({ inpatient: 'yes' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'yes' }); await fill({ deathDate: inj }); await fill({ death: 'no', daysAway: 'yes' }); await fill({ firstDayAway: iso(-9) < inj ? inj : iso(-9), restricted: 'no', loc: 'no', significant: 'yes', amputation: 'no', eyeLoss: 'no', sharps: 'no', privacy: 'no' });
  const outcome = await page.innerText('#app');
  ok(outcome.includes('24 horas'), '24 hour OSHA banner shows for in-patient hospitalization');
  ok((await page.getAttribute('#sug', 'data-sug')) === 'yes' && !(await page.isChecked('[data-f="recordable"][value="yes"]')) && !(await page.isChecked('[data-f="recordable"][value="no"]')), 'tool suggests recordable but picks nothing for the owner');
  ok(outcome.includes('1904.9 a 1904.11'), 'suggestion says which special rules it does not check');
  await fill({ workRelated: 'no' });
  ok(await page.locator('[data-sev]').count() === 1 && (await page.innerText('[data-sev]')).includes('presume') && !(await page.locator('#sug').getAttribute('class')).includes('ok'), 'OSHA call banner stays up when work related is No, with no green "not recordable" box');
  await fill({ workRelated: 'yes', sharps: 'yes' });
  ok((await page.innerText('#sug')).includes('caso de privacidad'), 'contaminated sharps answer brings up the record as injury and privacy case advice');
  await fill({ sharps: 'no' });
  await page.click('#nx'); ok(await page.locator('.err').count() > 0 && await page.locator('[data-f="recordable"]').count() === 2, 'the log question has to be answered by hand');
  await fill({ recordable: 'yes' });
  await page.screenshot({ path: path.join(OUT, 'outcome-es.png'), fullPage: true });
  await page.click('#nx');
  ok(await page.locator('[data-f="carrierDate"]').count() === 0, 'carrier date and claim number stay hidden until the carrier question is Yes');
  await fill({ ppeRequired: 'no', rootCause: 'Escalón mojado.', corrective: 'Colocar cinta antideslizante.', reportedCarrier: 'yes' }); await fill({ carrierDate: iso(0), claimNo: 'WC-000001' }); await page.click('#nx');
  await page.setInputFiles('#fi', { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('revise que cada dato esté correcto y completo') && (await page.locator('[data-sev]').count()) === 1, 'sign step repeats the banner and says to check the log entry, not that saving meets the 7 day rule');
  ok((await page.innerText('#nx')).includes('Firmar y guardar'), 'Spanish button says sign and save, not sign and send');
  ok(await page.locator('canvas').count() === 0 && await page.inputValue('#sName') === '', 'the signing step has no drawing box, and asks for the name once');
  await page.click('#nx'); await page.waitForTimeout(200);
  ok((await page.locator('.needs').count()) === 2 && await page.evaluate(() => document.activeElement.id) === 'sName', 'a missing name and an unticked certify box are outlined in red, and the first one gets the cursor');
  await page.fill('#sName', 'Jane Doe'); await page.fill('#sTitle', 'Supervisora del parque'); await page.fill('#sPhone', '555-0101');
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  ok(!(await page.innerText('#app')).includes('compensación de trabajadores'), 'done screen skips the carrier reminder when the report says it was already reported');
  const caseNo = `${inj.slice(0, 4)}-EI-001`;
  ok((await page.innerText('#app')).includes(caseNo), 'case number assigned: ' + caseNo);
  await page.click('#v'); await page.waitForSelector('#u');
  ok((await page.innerText('#app')).includes('Ingresado en español'), 'report is tagged as entered in Spanish');
  // case update: back on restricted duty 3 days ago
  await page.click('#u'); await page.selectOption('#us', 'restricted'); await page.fill('#ue', iso(-3)); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#u');
  // amend
  await page.click('#a'); for (let i = 0; i < 7; i++) { if (i === 1) await page.fill('[data-f="jobTitle"]', 'Operador'); await page.click('#nx'); }
  await page.fill('#aBy', 'Jane Doe'); await page.fill('#aWhy', 'Corregir el puesto'); await page.click('#nx'); await page.waitForSelector('#u');
  ok((await page.innerText('#app')).includes('Corregir el puesto'), 'amendment is kept in the history');
  ok((await page.innerText('[data-through]')) === iso(0) && await page.locator('#printFoot').count() === 1, 'open case shows the date its days are counted through, and the page has a footer line for printing');
  // read back what was written to the folder
  const dump = await page.evaluate(async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; });
  const names = Object.keys(dump).sort(); console.log(names.join('\n'));
  const folder = `${inj.slice(0, 4)}/Employee Injury/${caseNo} ${inj} Doe J/`;
  ok(names.includes(folder + `${caseNo} data.json`), 'data file written in the incident folder');
  ok(names.includes(folder + `${caseNo} Incident Report.html`) && names.includes(folder + `${caseNo} Informe de incidente.html`), 'English and Spanish reports written');
  ok(names.includes(folder + `${caseNo} photo 01.png`), 'photo copied and renamed');
  const xl = names.find(n => /\/\d{4} Employee Injury Log\.xlsx$/.test(n)); ok(!!xl, 'yearly Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-log.xlsx'), Buffer.from(dump[xl]));
  const inc = JSON.parse(dump[folder + `${caseNo} data.json`]);
  const realLog = txt(dump[xl]), f301 = names.find(n => n.endsWith('OSHA 301 Data (confidential).xlsx'));
  ok(!!f301 && txt(dump[f301]).includes('John Doe') && !realLog.includes('(3) Date of birth') && !realLog.includes('123 Main Street') && !realLog.includes('SAMPLE'), '301 data is written to its own file in the folder, and a real log is not marked SAMPLE');
  ok(realLog.includes('Not legal advice.') && realLog.includes(`Day counts are through ${iso(0)}`), 'real log carries the footer line and the counted through date');
  ok(realLog.includes('Date reported to carrier') && realLog.includes('Claim number') && realLog.includes('WC-000001') && inc.data.claimNo === 'WC-000001', 'employee injury log carries the workers\' comp carrier columns');
  ok(inc.data.deathDate === undefined && !txt(dump[f301]).includes(inj + '</t></is></c><c r="Y'), 'a date of death typed and then switched back to No is not saved');
  ok(/[+-]\d\d:\d\d$/.test(inc.signature.at) && inc.signature.at.slice(0, 10) === iso(0) && inc.createdAt.slice(0, 10) === iso(0), 'time stamps carry the local date and time zone: ' + inc.signature.at);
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
    dead: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11', death: 'yes', deathDate: '2026-03-21' }), '2026-06-01'),
    future: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'full', effective: '2026-03-31' }]), '2026-03-15'),
    past: countDays(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'full', effective: '2026-03-31' }]), '2026-06-01'),
    noEst: (() => { const ago = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), r = { injuryDate: ago(6), daysAway: 'yes', firstDayAway: ago(5) }; return [openNoEst(mk(r)), openNoEst(mk(r, [{ status: 'away', effective: ago(5), expected: ago(-20) }])), openNoEst(mk(r, [{ status: 'full', effective: ago(2) }])), openNoEst(mk({ daysAway: 'yes', firstDayAway: '2020-03-11', injuryDate: '2020-03-10' }))]; })(),
    opt: ['nature', 'cause'].map(id => !!STEPS_EI.flatMap(x => x.fields).find(f => f.id === id).req).join(),
    cls: [classify(mk({ death: 'yes', daysAway: 'yes', firstDayAway: '2026-03-11' })), classify(mk({ daysAway: 'yes', firstDayAway: '2026-03-11' })), classify(mk({ restricted: 'yes', restrictStart: '2026-03-11' })), classify(mk({})), classify(mk({ recordable: 'no', daysAway: 'yes', firstDayAway: '2026-03-11' }))],
    prune: Object.keys(pruneHidden('EI', { death: 'no', deathDate: '2026-01-01', treatment: 'none', physician: 'Dr. X', facility: 'Clinic', facStreet: '1 Main', daysAway: 'yes', firstDayAway: '2026-01-02' })).join(),
    sug: [suggestion({ workRelated: 'yes', treatment: 'firstaid' }), suggestion({ workRelated: 'yes', treatment: 'medical' }), suggestion({ workRelated: 'no', treatment: 'medical' }), suggestion({ workRelated: 'unsure' }), suggestion({ workRelated: 'yes', treatment: 'none', loc: 'yes' }), suggestion({ workRelated: 'yes', treatment: 'firstaid', sharps: 'yes' }), suggestion({ workRelated: 'yes', treatment: 'firstaid', amputation: 'yes' }), suggestion({ workRelated: 'yes', treatment: 'none' }, { updates: [{ status: 'away' }] }), suggestion({ workRelated: 'yes', treatment: 'none' }, { updates: [{ status: 'full' }] })],
    sev: [severe({ death: 'yes' }), severe({ inpatient: 'yes', inpatientCare: 'no' }), severe({ inpatient: 'yes', inpatientCare: 'yes' }), severe({ amputation: 'yes' }), severe({ workRelated: 'no', death: 'yes' }), severe({ inpatient: 'no', inpatientCare: 'yes' })],
    ban: [bannersHtml({ death: 'yes', cause: 'vehicle' }).includes('carretera'), bannersHtml({ death: 'yes', cause: 'slip' }).includes('carretera'), bannersHtml({ death: 'yes', workRelated: 'unsure' }).includes('presume')],
    rev: [needsLogReview({ type: 'EI', data: { recordable: 'no' }, updates: [{ status: 'away', at: '2026-03-12T00:00:00Z' }] }), needsLogReview({ type: 'EI', data: { recordable: 'no' }, updates: [{ status: 'full', at: '2026-03-12T00:00:00Z' }] }), needsLogReview({ type: 'EI', data: { recordable: 'yes' }, updates: [{ status: 'away', at: '2026-03-12T00:00:00Z' }] }), needsLogReview({ type: 'EI', data: { recordable: 'no' }, updates: [{ status: 'away', at: '2026-03-12T00:00:00Z' }], logReviews: [{ at: '2026-03-13T00:00:00Z', decision: 'no' }] }), needsLogReview({ type: 'EI', data: { recordable: 'no' }, updates: [{ status: 'away', at: '2026-03-12T00:00:00Z' }, { status: 'deceased', at: '2026-03-20T00:00:00Z' }], logReviews: [{ at: '2026-03-13T00:00:00Z', decision: 'no' }] })],
  }; });
  console.log(JSON.stringify(logic));
  ok(logic.ex.away === 7 && logic.ex.restr === 14, 'brief example: 7 away, 14 restricted');
  ok(logic.sameDay.away === 1, 'day of injury is not counted');
  ok(logic.cap.away === 180 && logic.cap.capped, '180 day cap on days away');
  ok(logic.capMix.away === 100 && logic.capMix.restr === 80 && logic.capMix.capped, '180 day cap across away plus restricted');
  ok(logic.left.away === 10, 'count stops when employee leaves for unrelated reasons');
  ok(logic.est.away === 20 && logic.est.est, 'open case uses the expected return date as an estimate');
  ok(logic.perm.restr === 1, 'permanent modification counts at least one restricted day');
  ok(logic.dead.away === 10 && !logic.dead.est, `no days are counted from the date of death on (got ${logic.dead.away})`);
  ok(logic.future.away === 20 && logic.future.est && logic.past.away === 20 && !logic.past.est, 'a return date that is still ahead is counted as an estimate, and stops being one once it has passed');
  ok(logic.noEst.join() === 'true,false,false,false', 'open cases with no expected return date are picked out for the 300A; closed cases and cases at the 180 day cap are not');
  ok(logic.opt === 'false,false', 'type of injury and cause are optional, since OSHA does not ask for them');
  ok(logic.cls.join() === 'G,H,I,J,', 'most serious outcome picked for columns G to J');
  ok(logic.sug.join() === 'no,yes,no,unsure,yes,yes,yes,yes,no', 'recordability suggestion, including contaminated sharps, amputation and case updates');
  ok(JSON.stringify(logic.sev) === '[["sev8"],[],["sev24"],["sev24"],["sev8"],["sev24"]]', 'severe event banner rules, whatever the work related answer');
  ok(logic.prune === 'death,treatment,daysAway,firstDayAway', 'answers to questions that are no longer shown are dropped, including ones that depend on a dropped answer (got ' + logic.prune + ')');
  ok(logic.ban.join() === 'true,false,true', 'road exception only on vehicle cases; presumption note when work related is not Yes');
  ok(logic.rev.join() === 'true,false,false,false,true', 'log check is needed after an away, restricted or death update on an off log case, until someone decides');
  await page.screenshot({ path: path.join(OUT, 'incident-es.png'), fullPage: true });
  // ---- Part 3: vehicle accident with two other parties and an injured employee, then a linked injury report ----
  await page.click('#h'); await page.waitForSelector('#new'); await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.querySelector('#new') && document.querySelector('#new').innerText.includes('New incident'));
  await page.click('#new'); await page.click('[data-type="VA"]'); await page.waitForSelector('[data-f="location"]');
  ok(await page.inputValue('[data-f="location"]') === 'Parque principal', 'the location typed on the last report is filled in on the next one');
  await fill({ location: 'Parking lot' }); await page.click('#nx');
  await fill({ incidentDate: inj, incidentTime: '15:20', accidentPlace: 'Main Street and 2nd Street, Anytown', weather: 'rain', road: 'wet', light: 'day', whatHappened: 'Our shuttle van was struck from behind while stopped at a light.' }); await page.click('#nx');
  await fill({ driverName: 'John Smith', driverIsEmployee: 'yes', onBusiness: 'yes', vehOwner: 'company', vehYear: '2020', vehMake: 'Example', vehModel: 'Shuttle Van', vehPlate: '0TST000 XX', vehUnit: '7', drivable: 'no' }); await fill({ towedTo: 'Example Tow, 555-0188' }); await page.click('#nx');
  await fill({ otherInvolved: 'yes' });
  await page.fill('#f_otherParties0_name', 'John Q. Public'); await page.selectOption('#f_otherParties0_role', 'driver'); await page.fill('#f_otherParties0_insurer', 'Example Mutual (made up)'); await page.fill('#f_otherParties0_policy', 'EX-000000');
  await page.click('[data-add="otherParties"]'); await page.waitForSelector('#f_otherParties1_name');
  ok(await page.inputValue('#f_otherParties0_name') === 'John Q. Public', 'adding a second party keeps the first one');
  await page.fill('#f_otherParties1_name', 'Jane Q. Public'); await page.selectOption('#f_otherParties1_role', 'passenger');
  await page.click('[data-add="otherParties"]'); await page.waitForSelector('#f_otherParties2_name'); await page.click('[data-del="otherParties"][data-i="2"]');
  ok(await page.locator('fieldset.grp').count() === 2, 'a party can be removed');
  await page.screenshot({ path: path.join(OUT, 'vehicle-parties.png'), fullPage: true });
  await page.click('#nx');
  await fill({ anyoneInjured: 'yes' }); await fill({ injuredWho: 'Our driver, neck pain, taken to urgent care.', empInjured: 'yes', policeCalled: 'yes' }); await fill({ policeAgency: 'Anytown Police (made up)', policeReport: '00-000001' }); await page.click('#nx');
  await fill({ reportedCarrier: 'yes' }); await fill({ claimNo: 'CLM-000001', corrective: 'None.' }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('Photo checklist'), 'vehicle form shows the photo checklist');
  await page.click('#nx'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const vaNo = `${inj.slice(0, 4)}-VA-001`;
  ok((await page.innerText('#app')).includes(vaNo), 'vehicle case number assigned: ' + vaNo);
  ok(await page.locator('#lk').count() === 1, 'injured employee prompts a linked injury report');
  await page.click('#lk'); await page.waitForSelector('[data-f="area"]');
  ok(await page.inputValue('[data-f="area"]') === 'Main Street and 2nd Street, Anytown', 'linked report copies the accident location');
  await page.click('#nx'); ok(await page.inputValue('[data-f="empName"]') === 'John Smith', 'linked report copies the driver as the employee');
  await fill({ jobTitle: 'Shuttle driver' }); await page.click('#nx');
  ok(await page.inputValue('[data-f="injuryDate"]') === inj, 'linked report copies the date');
  await fill({ timeBegan: '07:00', activityBefore: 'Driving the guest shuttle van.', injuryDesc: 'Neck strain', bodyPart: 'neck', nature: 'sprain' }); await page.click('#nx');
  await fill({ treatment: 'medical', seen: 'no', inpatientCare: 'no' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no', privacy: 'no', recordable: 'yes' }); await page.click('#nx'); await page.click('#nx'); await page.click('#nx');
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const dump2 = await page.evaluate(async () => { const out = {}; async function walk(dir, p) { for await (const [n, h] of dir.entries()) { if (h.kind === 'directory') await walk(h, p + n + '/'); else { const f = await h.getFile(); out[p + n] = n.endsWith('.xlsx') ? Array.from(new Uint8Array(await f.arrayBuffer())) : n.endsWith('.json') ? await f.text() : f.size; } } } await walk(ROOT, ''); return out; });
  const n2 = Object.keys(dump2).sort(); console.log(n2.filter(n => n.includes('Vehicle')).join('\n'));
  const vf = `${inj.slice(0, 4)}/Vehicle Accident/${vaNo} ${inj} Unit 7/`;
  ok(n2.includes(vf + `${vaNo} data.json`) && n2.includes(vf + `${vaNo} Incident Report.html`), 'vehicle folder, data file and report written');
  const vxl = n2.find(n => n.endsWith('Vehicle Accident Log.xlsx')); ok(!!vxl, 'vehicle Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-vehicle-log.xlsx'), Buffer.from(dump2[vxl]));
  const va = JSON.parse(dump2[vf + `${vaNo} data.json`]), ei2 = JSON.parse(dump2[n2.find(n => n.includes('-EI-002') && n.endsWith('data.json'))]);
  ok(va.data.otherParties.length === 2 && va.data.otherParties[1].name === 'Jane Q. Public', 'both other parties saved');
  ok(va.linked.includes(ei2.caseNo) && ei2.linked.includes(vaNo), 'vehicle and injury reports link to each other');
  await page.click('#v'); await page.waitForSelector('#a');
  ok(await page.locator('#u').count() === 1, 'injury report still has case updates');
  await page.click('[data-link]'); await page.waitForFunction(v => document.querySelector('#app h2') && document.querySelector('#app h2').innerText.includes(v), vaNo);
  ok(await page.locator('#u').count() === 0 && await page.locator('#p301').count() === 0, 'vehicle report has no OSHA buttons');
  // amend the vehicle report: change a party, check history
  await page.click('#a'); await page.click('#nx'); await page.click('#nx'); await page.click('#nx'); await page.fill('#f_otherParties0_phone', '555-0144'); for (let i = 0; i < 4; i++) await page.click('#nx');
  await page.fill('#aBy', 'Jane Doe'); await page.fill('#aWhy', 'Added phone'); await page.click('#nx'); await page.waitForSelector('#a');
  ok((await page.innerText('#app')).includes('Added phone') && (await page.innerText('#app')).includes('555-0144'), 'vehicle amendment kept in the history');
  await page.screenshot({ path: path.join(OUT, 'vehicle-incident.png'), fullPage: true });

  // ---- Part 4: property damage or loss, saved to the same folder ----
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.click('[data-type="PD"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Main park', area: 'Maintenance shed' }); await page.click('#nx');
  await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'property form enforces required fields');
  await fill({ propType: 'equipment', ownership: 'leased' }); await fill({ ownerInfo: 'Example Rentals (made up), 555-0177', propDesc: 'One portable generator, serial EX-0001.' }); await page.click('#nx');
  await fill({ incidentDate: inj, dateEstimated: 1, timeUnknown: 1, cause: 'theft' });
  ok(await page.locator('[data-f="forcedEntry"]').count() > 0, 'theft shows the forced entry question');
  await fill({ forcedEntry: 'yes', whatHappened: 'The generator was missing from the maintenance shed when the crew arrived. The padlock was cut.', foundBy: 'Jane Doe', foundDate: inj, lastGood: 'The evening before, at lock up' }); await page.click('#nx');
  await fill({ extent: 'Generator gone. Padlock destroyed.', estimate: '$1,200', outOfService: 'no', vendorCalled: 'no' }); await page.click('#nx');
  await fill({ anyoneInjured: 'no', policeCalled: 'yes', fireCalled: 'no' }); await fill({ policeAgency: 'Anytown Police (made up)', policeReport: '00-000002' }); await page.click('#nx');
  await fill({ reportedCarrier: 'no', corrective: 'Add a second lock and a camera at the maintenance shed.' }); await page.click('#nx');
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
  await fill({ location: 'Main park', area: 'Gift shop' }); await page.click('#nx');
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
  ok(await page.inputValue('[data-f="area"]') === 'Gift shop', 'linked report copies the exact spot from the property report');
  await page.click('#homeLink'); await page.waitForSelector('#new');

  // ---- Part 5: non-employee injury (customer, visitor, vendor), saved to the same folder ----
  await page.click('#new'); await page.waitForSelector('[data-type]'); ok(await page.locator('[data-type]:not([disabled])').count() === 4 && await page.locator('button[disabled]').count() === 0, 'all four incident types can be started');
  await page.click('[data-type="TP"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Front gate' }); await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'non-employee form requires the exact spot');
  await fill({ area: 'By the ticket booth' }); await page.click('#nx');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.body.innerText.includes('La persona lesionada'));
  const esTp = await page.innerText('#app');
  ok(esTp.includes('¿Por qué estaba aquí?') && !esTp.includes('undefined'), 'non-employee form renders in Spanish');
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.body.innerText.includes('Why were they here?'));
  ok((await page.content()).includes('supervise day to day'), 'help note points supervised temp and contract workers to the employee form');
  await page.click('#nx'); ok(await page.locator('.err').count() > 0, 'non-employee form enforces required fields');
  await fill({ personName: 'Sarah Smith', personType: 'vendor' });
  ok(await page.locator('[data-f="personCompany"]').count() > 0 && await page.locator('[data-f="personTypeOther"]').count() === 0, 'vendor shows the company question only');
  await fill({ personCompany: 'Example Vending (made up)', personPhone: '555-0133', personAddress: 'declined' }); await page.click('#nx');
  await fill({ incidentDate: inj, incidentTime: '11:05', activity: 'Carrying a box of snacks to the food court.', whatHappened: 'The vendor stepped off the curb at the front gate and rolled the left ankle.', theirWords: 'I did not see the curb.' }); await page.click('#nx');
  await fill({ surface: 'stairs', lighting: 'good', surfaceDetail: 'Painted curb, dry.', outdoors: 'yes' });
  ok(await page.locator('[data-f="weather"]').count() > 0, 'outdoors shows the weather question');
  await fill({ weather: 'clear', warnings: 'na', footwear: 'Sneakers' }); await page.click('#nx');
  await fill({ complaint: 'Left ankle', visibleInjury: 'Limping. No swelling seen.', bodyPart: 'ankle', side: 'left', firstAidOffered: 'yes', ambulance: 'no', declined: 'yes' }); await fill({ firstAidDetail: 'Cold pack, by Jane Doe', takenWhere: 'Left on their own.' }); await page.click('#nx');
  await fill({ witnesses: 'Richard Roe 555-0199', photosTaken: 'yes', cameras: 'yes' });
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
  const tf = `${inj.slice(0, 4)}/Non-Employee Injury/${tpNo} ${inj} Smith S/`;
  ok(n4.includes(tf + `${tpNo} data.json`) && n4.includes(tf + `${tpNo} Incident Report.html`), 'non-employee folder, data file and report written');
  const txl = n4.find(n => n.endsWith('Non-Employee Injury Log.xlsx')); ok(!!txl, 'non-employee Excel log written');
  fs.writeFileSync(path.join(OUT, 'real-non-employee-log.xlsx'), Buffer.from(dump4[txl]));
  const tp = JSON.parse(dump4[tf + `${tpNo} data.json`]);
  ok(tp.data.personType === 'vendor' && tp.data.warnings === 'na' && tp.data.bodyPart === 'ankle' && tp.data.personCompany.includes('Example Vending'), 'non-employee answers saved as codes and text');
  const tpRep = dump4[tf + `${tpNo} Incident Report.html`];
  ok(tpRep.includes('Sarah Smith') && tpRep.includes('Vendor, contractor, or delivery person') && tpRep.includes('There was no hazard to mark'), 'printed report shows the labels, not the codes');
  ok(tpRep.includes('Not legal advice. Made with a free, open source tool based on federal OSHA rules.') && !tpRep.includes('{b}') && !tpRep.includes('No es asesoría'), 'saved report carries a short one language disclaimer line');
  await page.click('#v'); await page.waitForSelector('#a');
  ok(await page.locator('#u').count() === 0 && await page.locator('#p301').count() === 0, 'non-employee report has no OSHA buttons');
  await page.screenshot({ path: path.join(OUT, 'non-employee-incident.png'), fullPage: true });
  await page.click('#homeLink'); await page.waitForSelector('#new');

  // ---- Part 6: a first aid case kept off the log, then case updates that change the outcome ----
  await page.click('#new'); await page.click('[data-type="EI"]'); await page.waitForSelector('[data-f="area"]');
  await fill({ location: 'Front gate', area: 'Turnstile 1' }); await page.click('#nx');
  await fill({ empName: 'Jane Roe', jobTitle: 'Greeter' }); await page.click('#nx');
  await fill({ injuryDate: inj, activityBefore: 'Handing out park maps.', whatHappened: 'Twisted the left ankle stepping off the curb.', injuryDesc: 'Sprain', bodyPart: 'ankle', nature: 'sprain', cause: 'slip' }); await page.click('#nx');
  await fill({ treatment: 'firstaid', seen: 'no', inpatientCare: 'no' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no', category: 'injury', privacy: 'no' });
  ok((await page.getAttribute('#sug', 'data-sug')) === 'no' && (await page.locator('#sug').getAttribute('class')).includes('ok'), 'first aid only case is suggested as not recordable');
  await fill({ recordable: 'no' }); await page.click('#nx'); await page.click('#nx'); await page.click('#nx');
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const ei3 = (await page.innerText('#app h2')).match(/\d{4}-EI-\d{3}/)[0];
  await page.click('#v'); await page.waitForSelector('#u');
  ok(await page.locator('#lrNote').count() === 0, 'no log check asked for while the case has no qualifying update');
  await page.click('#u'); await page.selectOption('#us', 'away'); await page.fill('#ue', iso(-2) < inj ? inj : iso(-2)); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#lrb');
  ok((await page.innerText('#app')).includes('Check the OSHA log') && (await page.getAttribute('#sug', 'data-sug')) === 'yes', 'a days away update on an off log case opens the log check, and the tool now suggests recordable');
  await page.click('#c'); await page.waitForSelector('#lrNote');
  ok(true, 'deciding later leaves a warning on the incident page');
  await page.click('#h'); await page.waitForSelector('#new');
  ok(await page.locator(`[data-check="${ei3}"]`).count() === 1, 'home list flags the case with "Check log"');
  await page.click(`[data-open="${ei3}"]`); await page.waitForSelector('#lr'); await page.click('#lr'); await page.waitForSelector('#lrb');
  await page.check('[data-f="decision"][value="no"]'); await page.waitForSelector('#lrw'); await page.fill('#lrb', 'Jane Doe'); await page.click('#s');
  ok(await page.locator('#lrb').count() === 1, 'keeping a case off the log needs a reason');
  await page.fill('#lrw', 'Made up reason for the test.'); await page.click('#s'); await page.waitForSelector('#u');
  ok(await page.locator('#lrNote').count() === 0 && (await page.innerText('#app')).includes('Kept off the OSHA log') && (await page.innerText('#app')).includes('Made up reason for the test.'), 'the decision, name and reason are kept in the history');
  await page.click('#u'); await page.selectOption('#us', 'restricted'); await page.fill('#ue', iso(-1) < inj ? inj : iso(-1)); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#lrb');
  ok(await page.inputValue('#lrw') === 'Made up reason for the test.', 'a later qualifying update asks again, with the earlier reason filled in');
  await page.check('[data-f="decision"][value="yes"]'); await page.waitForSelector('#lrw'); await page.fill('#lrw', 'Doctor took the employee off work.'); await page.click('#s'); await page.waitForSelector('#u');
  const d6 = await page.evaluate(async no => { const i = await findCase(no); return { rec: i.data.recordable, am: i.amendments, lr: i.logReviews, cls: classify(i) }; }, ei3);
  ok(d6.rec === 'yes' && d6.am.length === 1 && d6.am[0].changes[0].field === 'recordable' && d6.am[0].changes[0].from === 'No' && d6.am[0].changes[0].to === 'Yes' && d6.lr.length === 2 && d6.cls === 'H', 'choosing Yes puts the case on the log with an amendment record, classed as days away');
  await page.click('#p301'); await page.waitForSelector('.formdoc');
  const miss = await page.innerText('#miss301');
  ok(miss.includes('3) Date of birth') && miss.includes('12) Time employee began work') && !miss.includes('1) Full name'), '301 screen lists the items left blank');
  ok((await page.innerText('.formdoc')).includes('OSHA has not reviewed or approved this tool'), '301 footer says the tool is not reviewed by OSHA');
  await page.click('#homeLink'); await page.waitForSelector('#new'); await page.click('#logs'); await page.click('#f300'); await page.waitForSelector('.formdoc');
  ok((await page.innerText('.formdoc')).includes('Jane Roe'), 'the case now shows on the 300');
  await page.click('#homeLink'); await page.waitForSelector('#new');
  // the case becomes a privacy case through an amendment
  await page.click(`[data-open="${ei3}"]`); await page.waitForSelector('#a'); await page.click('#a');
  for (let i = 0; i < 7; i++) { if (i === 4) { await fill({ privacy: 'yes' }); await fill({ privDesc: 'Sprain from a fall, treated by a doctor' }); } await page.click('#nx'); }
  await page.fill('#aBy', 'Jane Doe'); await page.fill('#aWhy', 'Employee asked for privacy.'); await page.click('#nx'); await page.waitForSelector('#u');
  const dump6 = await page.evaluate(DUMP), n6 = Object.keys(dump6).sort();
  const privDir = `${inj.slice(0, 4)}/Employee Injury/${ei3} ${inj} Privacy Case/`;
  ok(n6.includes(privDir + `${ei3} data.json`) && n6.includes(privDir + `${ei3} Incident Report.html`) && !n6.some(n => n.includes(`${ei3} ${inj} Roe J/`)), 'a case that becomes a privacy case gets its folder renamed, with every file moved');
  const log6 = txt(dump6[n6.find(n => /\/\d{4} Employee Injury Log\.xlsx$/.test(n))]);
  const ctx6 = ['Jane Roe', 'Roe J'].map(w => { const i = log6.indexOf(w); return i < 0 ? '' : log6.slice(Math.max(0, i - 160), i + 60).replace(/[^\x20-\x7e]/g, ''); }).filter(Boolean).join(' || ');
  ok(log6.includes('Sprain from a fall, treated by a doctor'), 'a privacy case puts its short general description in 300 column F');
  ok(!log6.includes('Jane Roe') && !log6.includes('Roe J') && log6.includes('Privacy case'), 'the yearly log no longer shows the name anywhere, including the folder column' + (ctx6 ? ' :: ' + ctx6 : ''));
  ok(txt(dump6[n6.find(n => n.endsWith('OSHA 301 Data (confidential).xlsx'))]).includes('Jane Roe') && txt(dump6[n6.find(n => n.endsWith('Privacy Case List (confidential).xlsx'))]).includes('Jane Roe'), 'the name stays in the two confidential files');
  await page.click('#h'); await page.waitForSelector('#new');

  // ---- Part 6b: not losing work. Dates, unfinished reports, failed saves, voiding ----
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.querySelector('#new') && document.querySelector('#new').innerText.includes('New'));
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="EI"]'); await page.waitForSelector('[data-f="area"]');
  await fill({ location: 'Front gate', area: 'Turnstile 1' }); await page.click('#nx');
  await fill({ empName: 'John Roe', jobTitle: 'Greeter' }); await page.click('#nx');
  await fill({ injuryDate: '0026-11-10', activityBefore: 'Handing out park maps.', whatHappened: 'Rolled the right ankle on the curb.', injuryDesc: 'Sprain', bodyPart: 'ankle', nature: 'sprain', cause: 'slip' }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('four digits') && await page.locator('[data-f="injuryDate"]').count() === 1, 'a date typed with a two digit year is refused on the step');
  await page.waitForTimeout(1100);
  const dr1 = await page.evaluate(() => readDraft());
  ok(dr1 && dr1.data.empName === 'John Roe' && dr1.step === 2, 'the unfinished report is kept in the records folder while you type');
  await page.click('#homeLink'); await page.waitForSelector('#draftNote');
  ok(await page.evaluate(() => DRAFT === null) && (await page.innerText('#draftNote')).includes('Unfinished report'), 'leaving the form keeps the report, and the home screen offers to continue it');
  await page.click('#new'); await page.waitForSelector('#draftWarn'); await page.click('#dCont2'); await page.waitForSelector('[data-f="injuryDate"]');
  ok(await page.inputValue('[data-f="whatHappened"]') === 'Rolled the right ankle on the curb.', 'Continue opens the form on the same step with the answers in place');
  await fill({ injuryDate: inj }); await page.click('#nx');
  await fill({ treatment: 'firstaid', seen: 'no', inpatientCare: 'no' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no', category: 'injury', privacy: 'no' });
  await fill({ recordable: 'no' }); await page.click('#nx'); await page.click('#nx'); await page.click('#nx'); await page.waitForSelector('#sName');
  await page.fill('#sName', 'Jane Doe Typed'); await page.check('#sCert');
  await page.click('[data-lang="es"]'); await page.waitForTimeout(400);
  ok(await page.inputValue('#sName') === 'Jane Doe Typed' && await page.isChecked('#sCert'), 'a language switch on the sign screen keeps what was typed');
  await page.click('[data-lang="en"]'); await page.waitForTimeout(400);
  await page.evaluate(() => { window.__wf = window.writeFile; window.writeFile = async () => { throw new Error('test: the folder is gone'); }; });
  await page.click('#nx'); await page.waitForSelector('#saveErr');
  ok((await page.innerText('#saveErr')).includes('This was not saved') && await page.inputValue('#sName') === 'Jane Doe Typed', 'a failed save says so in plain words and keeps the answers on screen');
  await page.evaluate(() => { window.writeFile = window.__wf; });
  await page.click('#nx'); await page.waitForSelector('#v');
  const b3 = (await page.innerText('#app h2')).match(/\d{4}-EI-\d{3}/)[0];
  const dA = await page.evaluate(DUMP), nA = Object.keys(dA);
  ok(new Set(nA.filter(n => n.includes(b3 + ' ')).map(n => n.split('/')[2])).size === 1 && nA.some(n => n.endsWith(b3 + ' data.json')) && !nA.includes('draft.json'), 'the second try keeps one case number and one folder, and the unfinished copy is cleared');
  // case updates: a two digit year, then a void
  const eff = iso(-2) < inj ? inj : iso(-2);
  await page.click('#v'); await page.waitForSelector('#u'); await page.click('#u'); await page.waitForSelector('#us');
  await page.selectOption('#us', 'away'); await page.fill('#ue', '0026-01-05'); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForTimeout(300);
  ok(await page.locator('#us').count() === 1 && (await page.innerText('#toast')).includes('four digits') && await page.evaluate(() => VIEW.dirty === true), 'a case update with a two digit year is refused, and typed work on the screen is flagged as unsaved');
  await page.fill('#ue', eff); await page.selectOption('#us', 'left_related'); await page.waitForSelector('#un'); await page.click('#s'); await page.waitForTimeout(300);
  ok(await page.locator('#us').count() === 1 && (await page.innerText('#toast')).includes('estimated remaining days'), 'leaving because of the injury cannot be saved without an estimate of the remaining days');
  await page.selectOption('#us', 'away'); await page.waitForFunction(() => !document.querySelector('#un'));
  await page.click('#s'); await page.waitForSelector('#lrb'); await page.click('#c'); await page.waitForSelector('#lrNote');
  await page.click('[data-voidu]'); await page.waitForSelector('#vb'); await page.fill('#vb', 'Jane Doe'); await page.fill('#vw', 'Entered on the wrong case.'); await page.click('#s'); await page.waitForSelector('[data-voided]');
  const v1 = await page.evaluate(async no => { const i = await findCase(no), c = countDays(i); return { away: c.away, cur: c.current, need: needsLogReview(i), by: i.updates[0].void.by }; }, b3);
  ok(v1.away === 0 && v1.cur === 'full' && !v1.need && v1.by === 'Jane Doe' && await page.locator('#lrNote').count() === 0 && (await page.innerText('[data-voided]')).includes('Entered on the wrong case.'), 'a voided case update stays in the history with a name and a reason, and stops counting');
  await page.click('#u'); await page.waitForSelector('#us'); await page.selectOption('#us', 'deceased'); await page.fill('#ue', eff); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#lrb'); await page.click('#c'); await page.waitForSelector('#lrNote');
  const dth = await page.evaluate(async no => (await findCase(no)).data.death, b3);
  await page.click('[data-voidu]'); await page.waitForSelector('#vb'); await page.fill('#vb', 'Jane Doe'); await page.fill('#vw', 'Wrong status picked.'); await page.click('#s'); await page.waitForFunction(() => document.querySelectorAll('[data-voided]').length === 2);
  const v2 = await page.evaluate(async no => { const i = await findCase(no); return { death: i.data.death, dd: i.data.deathDate, am: (i.amendments || []).some(a => a.changes.some(c => c.field === 'death' && c.to === 'No')) }; }, b3);
  ok(dth === 'yes' && v2.death === 'no' && v2.dd === undefined && v2.am, 'voiding a mistaken "Deceased" update takes the death back off the case, with a record of the change');
  // an amendment can't move a report to another year, and an unfinished amendment can be discarded
  await page.click('#a'); await page.waitForSelector('[data-f="reporterName"]'); await page.click('#nx'); await page.click('#nx'); await page.waitForSelector('[data-f="injuryDate"]');
  await fill({ injuryDate: `${+inj.slice(0, 4) - 1}-12-30` }); await page.click('#nx');
  ok((await page.innerText('#app')).includes('void this report and start a corrected copy'), 'changing the year on an amendment explains how to move a report to another year');
  await page.click('#homeLink'); await page.waitForSelector('#draftNote'); const dn = await page.innerText('#draftNote');
  await page.click('#dDrop'); await page.waitForFunction(() => !document.querySelector('#draftNote') && document.querySelector('#new'));
  ok(dn.includes(b3) && await page.evaluate(() => readDraft()) === null, 'an unfinished amendment is offered on the home screen and can be discarded');
  // void a whole report and start a corrected copy
  await page.click(`[data-open="${b3}"]`); await page.waitForSelector('#vr'); await page.click('#vr'); await page.waitForSelector('#vb');
  await page.fill('#vb', 'Jane Doe'); await page.fill('#vw', 'Filed under the wrong date.'); await page.click('#s2'); await page.waitForSelector('[data-f="area"]');
  for (let i = 0; i < 9 && !(await page.locator('#sName').count()); i++) { await page.click('#nx'); await page.waitForTimeout(150); }
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const b4 = (await page.innerText('#app h2')).match(/\d{4}-EI-\d{3}/)[0];
  const dB = await page.evaluate(DUMP), nB = Object.keys(dB), logB = txt(dB[nB.find(n => /\/\d{4} Employee Injury Log\.xlsx$/.test(n))]), sheet1 = logB.split('xl/worksheets/sheet1.xml<?xml')[1].split('xl/worksheets/sheet2.xml<?xml')[0];   // the Incident Log sheet only
  const vB = await page.evaluate(async ([a, b]) => { const o = await findCase(a), n = await findCase(b); return { void: isVoid(o), linked: (n.linked || []).includes(a) && (o.linked || []).includes(b) }; }, [b3, b4]);
  const cB = { copy: b4 !== b3, voided: vB.void, linked: vB.linked, offLog: !sheet1.includes(b3), copyOnLog: sheet1.includes(b4), sheet: logB.includes('Voided reports.'), reason: logB.includes('Filed under the wrong date.'), kept: nB.some(n => n.endsWith(b3 + ' data.json')) };
  ok(Object.values(cB).every(Boolean), 'a voided report keeps its files, moves to a Voided sheet in the log, and links to its corrected copy' + (Object.values(cB).every(Boolean) ? '' : ' ' + JSON.stringify(cB)));
  await page.click('#h'); await page.waitForSelector('#new');
  ok(await page.locator(`[data-voidrow="${b3}"]`).count() === 1, 'the home list marks the voided report');
  await page.click(`[data-open="${b3}"]`); await page.waitForSelector('#rs');
  ok(await page.locator('#voidBanner').count() === 1 && await page.locator('#a').count() === 0 && await page.locator('#u').count() === 0, 'a voided report shows a banner and can no longer be changed');
  await page.click('#rs'); await page.waitForSelector('#restoreBlock');
  ok((await page.innerText('#restoreBlock')).includes(b4) && await page.locator('#s').count() === 0 && await page.locator('#vb').count() === 0, 'a voided report can\'t be restored while its corrected copy is active');
  await page.evaluate(no => go('voidReport', no), b4); await page.waitForSelector('#s2'); await page.fill('#vb', 'Jane Doe'); await page.fill('#vw', 'The copy was the mistake.'); await page.click('#s'); await page.waitForSelector('#rs');
  await page.evaluate(no => go('voidReport', no), b3); await page.waitForSelector('#vb'); await page.fill('#vb', 'Jane Doe'); await page.fill('#vw', 'Voided by mistake.'); await page.click('#s'); await page.waitForSelector('#a');
  ok(await page.evaluate(async no => { const i = await findCase(no); return !isVoid(i) && i.voids.length === 2; }, b3), 'once the copy is voided, the report can be restored, and both steps stay in its history');
  await page.click('#h'); await page.waitForSelector('#new');

  // ---- Part 6c: review batch 5. Wrong numbers and lost records ----
  const L5 = await page.evaluate(() => { const mk = (d, u) => ({ data: { injuryDate: '2026-03-10', recordable: 'yes', ...d }, updates: u || [], createdAt: '2026-03-10T00:00:00Z' }), A = '2026-06-01', ago = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    const cd = (d, u) => { const i = mk(d, u), c = countDays(i, A); return [c.away, c.restr, classify(i, c), c.est].join(); };
    return {
      permFirst: cd({}, [{ status: 'permanent', effective: '2026-03-12' }]),
      permAfterAway: cd({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'permanent', effective: '2026-03-21' }]),
      leftFirst: cd({}, [{ status: 'left_related', effective: '2026-03-12', estDays: '30', estKind: 'away' }]),
      leftRestr: cd({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'full', effective: '2026-03-17' }, { status: 'left_related', effective: '2026-03-20', estDays: '30', estKind: 'restricted' }]),
      leftTwice: cd({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'left_related', effective: '2026-03-16', estDays: '45', estKind: 'away' }, { status: 'left_related', effective: '2026-03-16', estDays: '45', estKind: 'away' }]),
      leftOld: cd({}, [{ status: 'left_related', effective: '2026-03-12', estDays: '30' }]),
      clsRestrSameDay: cd({ daysAway: 'yes', firstDayAway: '2026-03-11' }, [{ status: 'restricted', effective: '2026-03-11' }, { status: 'full', effective: '2026-03-21' }]),
      clsNone: cd({ restricted: 'yes', restrictStart: '2026-03-11' }, [{ status: 'full', effective: '2026-03-11' }]),
      stale: (() => { const r = { injuryDate: ago(20), daysAway: 'yes', firstDayAway: ago(19) }, f = (d, u) => { const c = countDays(mk(d, u)); return c.stale + '/' + c.open; }; return [f(r, [{ status: 'away', effective: ago(19), expected: ago(5) }]), f(r, [{ status: 'away', effective: ago(19), expected: ago(-5) }]), f(r), f({ injuryDate: '2020-03-10', daysAway: 'yes', firstDayAway: '2020-03-11' }), f(r, [{ status: 'full', effective: ago(3) }])].join(); })(),
      merge: JSON.stringify([mergeDraft({ a: 1, b: 1, g: [{ x: 1 }] }, { a: 2, b: 1, g: [{ x: 1 }] }, { a: 1, b: 3, c: 'x', g: [{ x: 1 }] }), mergeDraft({ a: 1 }, { a: 2 }, { a: 3 }), mergeDraft({ a: 1, d: 'y' }, { a: 1 }, { a: 1, d: 'y' })]),
      names: [safeName('2026-VA-001 2026-01-02 Unit 7.'), safeName('N.A. '), safeName('ok')].join('|'),
      img: [safeImg('x" onerror="alert(1)'), safeImg('javascript:alert(1)'), safeImg('data:image/png;base64,iVBORw0KGgo=').length > 0].join(),
      dates: (() => { const F = fieldsOf('EI'), e = d => Object.keys(dateErrs('EI', { injuryDate: ago(10), ...d }, F)).join('+'); return [e({ death: 'yes', deathDate: ago(-3) }), e({ death: 'yes', deathDate: ago(40) }), e({ death: 'yes', deathDate: ago(2) }), e({ dob: ago(-400) }), e({ hireDate: ago(2) }), e({ daysAway: 'yes', firstDayAway: ago(-60) }), e({ daysAway: 'yes', firstDayAway: ago(-1) }), e({ dateReported: ago(-2000) }), e({ caDue: ago(-200) }), e({ reportedCarrier: 'yes', carrierDate: ago(30) })].join(); })(),
      cell: xesc('x'.repeat(40000)).length,
      consult: [helpHtml(H.work).includes('attorney'), helpHtml(H.away).includes('claims administrator (TPA)'), helpHtml(H.personal).includes('attorney'), bannersHtml({ death: 'yes' }).includes('data-consult'), exemptHtml(new Date().getFullYear()).includes('data-consult'), helpHtml(HT.who).includes('attorney'), ADVICE.size].join(),
      words: [H.away[0].includes('recommended days off, even if the employee came to work anyway'), H.restr[0].includes('"light duty"'), fieldsOf('EI').find(f => f.id === 'daysAway').l[0].includes('recommended by a doctor'), H.away[1].includes('recomendó'), H.restr[1].includes('trabajo liviano')].join(),
      small: (() => { const y = new Date().getFullYear(), keep = SETTINGS.peakEmp; const a = [smallBiz(y), smallNoteHtml(y).includes('does not require'), sevenHtml(y).includes('data-small="1"') && sevenHtml(y).includes('data-consult')]; SETTINGS.peakEmp = { [y - 1]: 12 }; a.push(smallBiz(y), smallNoteHtml(y) === '', sevenHtml(y).includes('data-small="0"') && sevenHtml(y).includes('data-consult')); SETTINGS.peakEmp = { [y - 1]: '<img src=x onerror=alert(1)>' }; a.push(exemptHtml(y).includes('<img')); SETTINGS.peakEmp = keep; return a.join(); })(),
    }; });
  ok(L5.permFirst === '0,1,I,false', `a permanent job change with no earlier restriction counts one restricted day and goes in column I (got ${L5.permFirst})`);
  ok(L5.permAfterAway === '10,1,H,false', `days away followed by a permanent job change: 10 away, 1 restricted (got ${L5.permAfterAway})`);
  ok(L5.leftFirst === '30,0,H,true', `"left because of the injury" as the first status still counts its estimate (got ${L5.leftFirst})`);
  ok(L5.leftRestr === '6,30,H,true', `the estimate goes in the column the person picked, not the last status (got ${L5.leftRestr})`);
  ok(L5.leftTwice === '50,0,H,true', `two updates with an estimate count the estimate once: 5 away plus 45 (got ${L5.leftTwice})`);
  ok(L5.leftOld === '30,0,H,true', `an older record with no column picked counts the estimate as days away (got ${L5.leftOld})`);
  ok(L5.clsRestrSameDay === '0,10,I,false' && L5.clsNone === '0,0,J,false', `the box in columns G to J agrees with the day counts (got ${L5.clsRestrSameDay} and ${L5.clsNone})`);
  ok(L5.stale === 'true/true,false/true,false/true,true/false,false/false', `a case past its expected return date, or at the 180 day cap, is flagged as needing an update (got ${L5.stale})`);
  ok(L5.merge === '[{"data":{"a":2,"b":3,"c":"x","g":[{"x":1}]},"kept":[]},{"data":{"a":3},"kept":["a"]},{"data":{"a":1},"kept":[]}]', 'continuing an old correction carries over only what the person changed, and keeps the newer answer where both changed ' + L5.merge);
  ok(L5.names === '2026-VA-001 2026-01-02 Unit 7|N.A|ok', `folder names never end in a dot or a space (got ${L5.names})`);
  ok(L5.img === ',,true', 'a drawn signature from a case file is shown only if it is a PNG picture');
  ok(L5.dates === 'deathDate,deathDate,,dob,hireDate,firstDayAway,,dateReported,,carrierDate', `dates are checked: not in the future, not before the injury, birth and hire before it (got ${L5.dates})`);
  ok(L5.cell === 32000, 'a cell is cut off below the Excel limit of 32,767 characters');
  ok(L5.consult === 'true,true,false,true,true,true,12', `notes that bear on reporting or recording end with "check with your attorney, carrier, or TPA" (got ${L5.consult})`);
  ok(L5.words === 'true,true,true,true,true', 'the days away and restriction questions ask what a doctor recommended, in English and Spanish');
  ok(L5.small === 'true,true,true,false,true,true,false', `with 10 or fewer employees the form says the log is not required and softens the 7 day line; a planted headcount is never put on the page as code (got ${L5.small})`);

  // records on disk: a helper that saves a made up case without walking the form
  const mkCase = (extra = {}, ups = []) => page.evaluate(async ([inj, extra, ups]) => { const inc = { schema: 1, tool: 'Incident Intake ' + VERSION, type: 'EI', year: +inj.slice(0, 4), lang: 'en', createdAt: nowStamp(), data: { dateReported: inj, reporterName: 'Jane Doe', location: 'Main park', area: 'Carousel', empName: 'John Doe', jobTitle: 'Ride operator', injuryDate: inj, injuryDesc: 'Sprain', bodyPart: 'ankle', workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', recordable: 'yes', category: 'injury', privacy: 'no', ...extra }, linked: [], updates: ups, amendments: [], files: [], signature: { name: 'Jane Doe', title: '', phone: '', at: nowStamp(), drawn: '' } }; await saveIncident(inc, [], true); return inc.caseNo; }, [inj, extra, ups]);
  // double click on Save
  const c5 = await mkCase({ daysAway: 'yes', firstDayAway: inj });
  await page.evaluate(no => go('update', no), c5); await page.waitForSelector('#us'); await page.selectOption('#us', 'left_related'); await page.waitForSelector('#un');
  await page.fill('#ue', iso(-4)); await page.fill('#un', '45'); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForTimeout(300);
  ok(await page.locator('#un').count() === 1 && await page.evaluate(async no => (await findCase(no)).updates.length, c5) === 0, 'an estimate is not saved until the person says which column it belongs in');
  await page.check('input[name="uk"][value="away"]'); await page.fill('#ue', '2066-01-01'); await page.click('#s'); await page.waitForTimeout(300);
  ok(await page.locator('#un').count() === 1 && await page.evaluate(async no => (await findCase(no)).updates.length, c5) === 0, 'a case update dated decades ahead is refused');
  await page.fill('#ue', iso(-4)); await page.evaluate(() => { const b = document.querySelector('#s'); b.click(); b.click(); b.click(); }); await page.waitForSelector('#u');
  const dbl = await page.evaluate(async no => { const i = await findCase(no), c = countDays(i); return [i.updates.length, c.away, i.updates[0].estKind].join(); }, c5);
  ok(dbl === `1,${Math.max(0, Math.round((new Date(iso(-4)) - new Date(inj)) / 864e5) - 1) + 45},away`, `three fast clicks on Save add one case update, not three (got ${dbl})`);
  ok((await page.innerText('[data-est]')).includes('45') && (await page.innerText('[data-est]')).includes('Days away from work'), 'the history shows the estimate and the column it counts in');
  // an old unfinished correction can't undo what changed since
  const c6 = await mkCase({ recordable: 'no' });
  await page.evaluate(no => go('incident', no), c6); await page.waitForSelector('#a'); await page.click('#a'); await page.waitForSelector('[data-f="area"]'); await fill({ area: 'Carousel, east gate' }); await page.waitForTimeout(900);
  await page.click('#homeLink'); await page.waitForSelector('#draftNote');
  await page.evaluate(async no => { const i = await findCase(no); i.updates.push({ status: 'deceased', effective: today(), date: today(), by: 'Jane Doe', at: nowStamp(), setDeath: true }); i.data.death = 'yes'; i.data.deathDate = today(); i.data.recordable = 'yes'; await saveIncident(i, [], true); }, c6);
  await page.click('#dCont'); await page.waitForSelector('[data-f="area"]');
  const m6 = await page.evaluate(() => [DRAFT.data.area, DRAFT.data.death, DRAFT.data.recordable, !!DRAFT.mergeNote].join());
  ok(m6 === 'Carousel, east gate,yes,yes,false', `continuing an old correction keeps the death and the log answer recorded since, and the person's own change (got ${m6})`);
  await page.evaluate(() => { DRAFT.step = wizOf('EI').length - 1; return render(); }); await page.waitForSelector('#aBy');
  await page.fill('#aBy', 'Jane Doe'); await page.fill('#aWhy', 'Better location.'); await page.click('#nx'); await page.waitForSelector('#a');
  const s6 = await page.evaluate(async no => { const i = await findCase(no); return [i.data.area, i.data.death, i.data.recordable, classify(i), i.amendments[i.amendments.length - 1].changes.map(c => c.field).join('+')].join(); }, c6);
  ok(s6 === 'Carousel, east gate,yes,yes,G,area', `after saving it the case is still a death on the OSHA log, and only the changed answer is in the change history (got ${s6})`);
  // a correction started by an older version is reset, not applied blind
  const old6 = await page.evaluate(async no => { const i = await findCase(no); await resumeDraft({ mode: 'amend', type: 'EI', caseNo: no, step: 3, data: { ...i.data, death: 'no', recordable: 'no' }, sign: {} }); await RENDERING; const r = [DRAFT.data.death, DRAFT.data.recordable, DRAFT.mergeNote.includes('older version'), DRAFT.step].join(); DRAFT = null; await dropDraft(); go('home'); return r; }, c6);
  ok(old6 === 'yes,yes,true,0', `an unfinished correction with nothing to compare against starts again from the report as it is (got ${old6})`);
  await page.waitForSelector('#new');
  // unreadable and copied case folders
  const yr5 = inj.slice(0, 4);
  const w5 = await page.evaluate(async ([y, no]) => { const td = await typeDir('EI', +y, true);
    const bad = await td.getDirectoryHandle(`${y}-EI-090 ${y}-01-02 Broken`, { create: true }); await writeFile(bad, `${y}-EI-090 data.json`, '{ "caseNo": "oops');
    const src = await findCase(no), from = await td.getDirectoryHandle(src.folder), cp = await td.getDirectoryHandle(src.folder + ' - Copy', { create: true }); await writeFile(cp, `${no} data.json`, await readText(from, `${no} data.json`));
    const list = await loadYear(+y, 'EI'), before = list.filter(i => i.caseNo === no).length; await rebuildLog(+y, 'EI', true);
    return { n: before, bad: list.bad.map(b => b.folder).join(), dup: list.dup.map(d => d.caseNo + '>' + d.kept + '>' + d.extra).join(), ok: list.dup.length === 1 && list.dup[0].kept === src.folder, log: await (await (await td.getFileHandle(logName(+y, 'EI'))).getFile()).text() }; }, [yr5, c5]);
  ok(w5.bad.includes('EI-090') && w5.n === 1 && w5.ok, `a case file that can't be read is reported, and a copied case folder is counted once (bad: ${w5.bad}; dup: ${w5.dup})`);
  ok(w5.log.includes('WARNING. 1 case folder(s) could not be read and are NOT in this file') && w5.log.includes('more than one folder'), 'the Excel log says on its first line that a case is missing or doubled');
  await page.evaluate(y => { YEAR = +y; go('home'); }, yr5); await page.waitForSelector('#loadWarn');
  const lw = await page.innerText('#loadWarn');
  ok(lw.includes('1 case folder(s) could not be read') && lw.includes('EI-090') && lw.includes('more than one folder') && lw.includes('- Copy'), 'the home screen shows a red box naming the unreadable folder and the copied one');
  await page.click('#logs'); await page.waitForSelector('#f300a'); ok(await page.locator('#loadWarn').count() === 1, 'the Logs screen shows the same warning'); await page.click('#f300'); await page.waitForSelector('.formdoc'); ok(await page.locator('#loadWarn').count() === 1, 'so does the on screen 300'); await page.click('#homeLink'); await page.waitForSelector('#new');
  const c7 = await mkCase();
  ok(c7 === `${yr5}-EI-091`, `a new case never reuses the number of a folder that can't be read (got ${c7})`);
  await page.evaluate(async ([y, no]) => { const td = await typeDir('EI', +y, true), src = await findCase(no); await td.removeEntry(`${y}-EI-090 ${y}-01-02 Broken`, { recursive: true }); await td.removeEntry(src.folder + ' - Copy', { recursive: true }); await rebuildLog(+y, 'EI', true); }, [yr5, c5]);
  // a failed save: nothing half saved, no photo lost on the second try, and a locked Excel log is reported
  const r5 = await page.evaluate(async inj => { const real = window.writeFile; let trip = true;
    window.writeFile = async (dir, name, content) => { if (trip && name.includes('photo 02')) { trip = false; throw new Error('disk hiccup'); } return real(dir, name, content); };
    const inc = { schema: 1, tool: 'x', type: 'EI', year: +inj.slice(0, 4), lang: 'en', createdAt: nowStamp(), data: { dateReported: inj, reporterName: 'Jane Doe', location: 'Main park', area: 'Carousel', empName: 'Sarah Smith', jobTitle: 'Greeter', injuryDate: inj, injuryDesc: 'Bruise', bodyPart: 'knee', workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', recordable: 'no', category: 'injury', privacy: 'no' }, linked: [], updates: [], amendments: [], files: [], signature: { name: 'Jane Doe', at: nowStamp() } };
    const files = [1, 2, 3].map(n => ({ file: new File(['x' + n], `p${n}.png`, { type: 'image/png' }) })); let failed = false, onFile = true;
    try { await saveIncident(inc, files, true); } catch { failed = true; onFile = !!(await findCase(inc.caseNo)); }
    await saveIncident(inc, files, true); window.writeFile = real;
    const saved = await findCase(inc.caseNo); return { failed, onFile, names: saved.files.map(f => f.name.replace(inc.caseNo + ' ', '')).join(), no: inc.caseNo }; }, inj);
  ok(r5.failed && !r5.onFile, 'when a save stops partway, the case is not on file, so "not saved" is true');
  ok(r5.names === 'photo 01.png,photo 02.png,photo 03.png', `the second try saves the photos that were left, once each (got ${r5.names})`);
  const p5 = await page.evaluate(async no => { const real = window.writeFile; window.writeFile = async (dir, name, content) => { if (name.endsWith('Log.xlsx')) throw new Error('locked'); return real(dir, name, content); };
    const i = await findCase(no); i.data.area = 'Carousel, north side'; const okLog = await saveIncident(i, [], true); window.writeFile = real;
    const r = { okLog, pend: [...PENDLOG].join(), file: await fileExists(ROOT, 'logs-to-update.json'), saved: (await findCase(no)).data.area }; go('done', no); return r; }, r5.no);
  await page.waitForSelector('#pendGo');
  ok(p5.okLog === false && p5.pend === `${yr5}|EI` && p5.file && p5.saved === 'Carousel, north side' && await page.locator('#doneLogBad').count() === 1 && await page.locator('#doneOk').count() === 0, 'when the Excel log is locked, the saved screen says the log was NOT updated instead of saying it was');
  await page.click('#pendGo'); await page.waitForSelector('#doneOk');
  ok(await page.evaluate(async () => PENDLOG.size === 0 && !(await fileExists(ROOT, 'logs-to-update.json'))), '"Update the logs now" rewrites the log and clears the warning');
  // a damaged settings file is not a first run
  const set5 = await page.evaluate(async () => { const good = await readText(ROOT, 'settings.json'); await writeFile(ROOT, 'settings.json', '{ "business": '); await loadSettings(); const r = [SETTINGS === null, SETTINGS_BAD].join(); go('setup'); return { r, good }; });
  await page.waitForSelector('#setBad');
  ok(set5.r === 'true,true' && (await page.innerText('#setBad')).includes('could not be read'), 'a settings file that can\'t be read brings up a warning, not a blank first run');
  await page.fill('#b_name', 'Acme Corporation (made up)'); await page.check('#acc'); await page.fill('#peak', '10.9'); await page.click('#save'); await page.waitForTimeout(300);
  ok(await page.locator('#b_name').count() === 1 && await page.evaluate(() => SETTINGS === null), 'a headcount of 10.9 is refused, not rounded down to "10 or fewer"');
  await page.fill('#peak', '9'); await page.click('#save'); await page.waitForSelector('#new');
  const kept5 = await page.evaluate(async good => { let kept = ''; for await (const [n] of ROOT.entries()) if (n.startsWith('settings (damaged')) kept = await readText(ROOT, n); await writeFile(ROOT, 'settings.json', good); await loadSettings(); return [kept === '{ "business": ', SETTINGS_BAD, JSON.stringify(SETTINGS) === JSON.stringify(JSON.parse(good))].join(); }, set5.good);
  ok(kept5 === 'true,false,true', `the damaged settings file is kept beside the new one (got ${kept5})`);
  // the Excel 300A sheet and the flags on screen
  const c8 = await mkCase({ daysAway: 'yes', firstDayAway: inj }, [{ status: 'away', effective: inj, expected: iso(-1), date: inj, by: 'Jane Doe', at: new Date().toISOString() }]);
  const x5 = await page.evaluate(async y => { const td = await typeDir('EI', +y, false); return (await (await (await td.getFileHandle(logName(+y, 'EI'))).getFile()).text()); }, yr5), a5 = x5.split('xl/worksheets/sheet3.xml<?xml')[1].split('xl/worksheets/sheet4.xml<?xml')[0];
  ok(a5.includes('I certify that I have examined this document') && a5.includes('have the right to review the OSHA Form 300 in its entirety') && a5.includes('Knowingly falsifying') && a5.includes('>Signature<') && a5.includes('Post this Summary page'), 'the Excel 300A sheet carries the access statement, the certification, and a signature line');
  await page.evaluate(y => { YEAR = +y; go('home'); }, yr5); await page.waitForSelector(`[data-stale="${c8}"]`);
  ok((await page.innerText(`[data-stale="${c8}"]`)).includes('Needs an update') && await page.locator('#loadWarn').count() === 0 && await page.locator('#pendLog').count() === 0, 'the home list flags a case whose expected return date has passed, and shows no warnings once the folder is clean');
  await page.click(`[data-open="${c8}"]`); await page.waitForSelector('#staleNote');
  ok((await page.innerText('#staleNote')).includes('expected return date has passed'), 'the incident screen says what to do about it');
  await page.click('#p301'); await page.waitForSelector('#miss301');
  ok((await page.getAttribute('#miss301', 'data-small')) === '1' && (await page.innerText('#miss301')).includes('not required for your business'), 'with 10 or fewer employees the blank 301 items are a plain note, not a red warning');
  await page.click('#homeLink'); await page.waitForSelector('#new');

  // ---- Part 6d: review batch 6. What the tool tells you ----
  const L6 = await page.evaluate(() => {
    const keep = SETTINGS.business.state, sp = v => { SETTINGS.business.state = v; const p = statePlan(); return p ? p.code : '-'; }, o = {};
    o.sp = ['CA', 'california', ' N.M. ', 'Puerto Rico', 'TX', 'NY', 'constructor', ''].map(sp).join();
    SETTINGS.business.state = 'OR'; const b1 = bannersHtml({ death: 'yes' }); o.bannerPlan = [b1.indexOf('data-stateplan="OR"') > 0 && b1.indexOf('data-stateplan') < b1.indexOf('⚠'), b1.includes('osha.gov/stateplans/or'), !b1.includes('data-sevstate'), b1.includes('data-consult')].join();
    o.notesPlan = [exemptHtml(YEAR), smallNoteHtml(YEAR) || 'data-stateplan'].every(h => h.includes('data-stateplan="OR"'));
    SETTINGS.business.state = 'TX'; const b2 = bannersHtml({ death: 'yes' }); o.bannerNone = [!b2.includes('data-stateplan'), b2.includes('data-sevstate'), b2.includes('href="https://www.osha.gov/stateplans"')].join();
    SETTINGS.business.state = keep;
    const w = H.work, n = (s, re) => (s.match(re) || []).length;
    o.work = [n(w[0], /solely/g), n(w[1], /únicamente/g), n(w[0], /•/g), n(w[1], /•/g), w[0].includes('1904.5(b)(2)'), w[0].includes('osha.gov/recordkeeping'), /broker|carrier/.test(w[0]), helpHtml(w).includes(esc(t('consult')))].join();
    o.amput = H.amput[0].includes('medical (surgical) amputation') && H.amput[1].includes('amputación médica');
    o.scope = UI.sugScope.every(x => x.includes('1904.6)'));
    o.peak = [UI.peakH[0].includes('1904.1)'), UI.peakH[0].includes('1904.31'), UI.peakH[0].includes('staffing agency'), UI.exSmall[0].includes('If that number is right'), UI.exBig[0].includes('If that number is right')].join();
    const pk = SETTINGS.peakEmp; SETTINGS.peakEmp = { [YEAR - 1]: 25 }; const big = exemptHtml(YEAR); SETTINGS.peakEmp = pk;
    o.naics = [big.includes('href="https://www.census.gov/naics/"'), big.includes('1904SubpartBAppA"'), big.includes('6 digit number'), !big.includes('{naics}') && !big.includes('{appA}')].join();
    const ye = rich(UI.yeNote); o.ye = [ye.includes('href="https://www.osha.gov/injuryreporting"'), ye.includes('March 2'), ye.includes('zeros'), ye.includes('1904.41'), !ye.includes('{ita}')].join();
    o.es = ['spLine', 'sevState', 'accessT', 'acc1', 'acc2', 'acc3', 'acc4', 'acc5', 'dl300only', 'uEvQ', 'uEvInp', 'uEvAmp', 'uEvEye', 'uEvH', 'yeNote', 'peakH', 'exBig', 'lrP'].filter(k => !UI[k] || !UI[k][1] || UI[k][1] === UI[k][0]).join();
    const md = sourcesMarkdown(), bare = RULES.filter(r => !r[2]); o.rules = [RULES.every(r => r.length === 3 && r[0] && r[1]), bare.length, !md.includes(']()'), bare.every(r => md.includes(`| ${r[0]} | ${r[1]} |`))].join();
    o.tags = fieldsOf('EI').filter(f => f.id === 'reporterTitle' || f.id === 'reporterPhone').map(f => f.src.slice(0, 2)).join();
    const mk = ups => ({ type: 'EI', data: { injuryDate: '2026-03-10', workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', treatment: 'firstaid', loc: 'no', significant: 'no', sharps: 'no', amputation: 'no', eyeLoss: 'no', inpatientCare: 'no', recordable: 'no' }, updates: ups, createdAt: '2026-03-10T00:00:00Z' });
    const up = x => ({ status: 'full', effective: '2026-03-20', at: '2026-03-20T10:00:00.000Z', by: 'Jane Doe', ...x });
    const a = mk([up({ evInp: true })]), v = mk([up({ evAmp: true, void: { at: '2026-03-21T10:00:00.000Z', by: 'Jane Doe', why: 'Entered on the wrong case' } })]), z = mk([up({})]);
    o.ev = [suggestion(a.data, a), severe(withUps(a)).join('+'), needsLogReview(a), suggestion(v.data, v), severe(withUps(v)).length, needsLogReview(v), suggestion(z.data, z), needsLogReview(z), evText(up({ evAmp: true, evEye: true }), 'en')].join('|');
    return o; });
  ok(L6.sp === 'CA,CA,NM,PR,-,-,-,-', `the State typed in setup is matched to the 22 State Plans that cover private employers, by code or by name (got ${L6.sp})`);
  ok(L6.bannerPlan === 'true,true,true,true' && L6.notesPlan, `in a State Plan state the red banner and the log notes start with a bold line that links to that plan (got ${L6.bannerPlan}, ${L6.notesPlan})`);
  ok(L6.bannerNone === 'true,true,true', `in any other state the banner keeps the general line, now with a link to OSHA's State Plans page (got ${L6.bannerNone})`);
  ok(L6.work === '5,5,9,9,true,true,false,true', `the work related help note lists OSHA's nine exceptions with "solely" where the rule has it, points to OSHA, and still ends with the consult line (got ${L6.work})`);
  ok(L6.amput && L6.scope, 'the amputation note includes medical amputations, and the suggestion says it does not check the new case test');
  ok(L6.peak === 'true,true,true,true,true', `the headcount hint follows 29 CFR 1904.1 and 1904.31, and the result is stated as depending on the number typed (got ${L6.peak})`);
  ok(L6.naics === 'true,true,true,true', `over 10 employees, the note says what a NAICS code is and links the Census lookup and OSHA's partly exempt list (got ${L6.naics})`);
  ok(L6.ye === 'true,true,true,true,true', `the year end note covers where to post, zeros, and electronic submission with a link (got ${L6.ye})`);
  ok(L6.es === '', `every new note has its Spanish text (missing: ${L6.es})`);
  ok(L6.rules === 'true,6,true,true' && L6.tags === 'P|,P|', `rules without a web source are listed as plain text, and the reporter title and phone are no longer tagged as OSHA fields (got ${L6.rules} and ${L6.tags})`);
  ok(L6.ev === 'yes|sev24|true|no|0|false|no|false|An amputation, including a surgical one; Loss of an eye', `an admission, amputation or eye loss on a case update feeds the banner, the suggestion and the log check, and a voided one does not (got ${L6.ev})`);
  // the case update form: the question, and the banner before Save
  const c9 = await mkCase({ recordable: 'no', treatment: 'firstaid' });
  await page.evaluate(no => { SETTINGS.business.state = 'OR'; go('update', no); }, c9); await page.waitForSelector('#uEv');
  const noBan = await page.locator('#uSev [data-sev]').count();
  await page.check('#u_evAmp'); await page.waitForSelector('#uSev [data-sev="sev24"]');
  const ban24 = await page.locator('#uSev [data-stateplan="OR"]').count(); await page.uncheck('#u_evAmp'); await page.waitForFunction(() => !document.querySelector('#uSev [data-sev]'));
  await page.selectOption('#us', 'deceased'); await page.waitForSelector('#uSev [data-sev="sev8"]');
  ok(noBan === 0 && ban24 === 1 && await page.evaluate(async no => (await findCase(no)).updates.length, c9) === 0, 'the case update form shows the call OSHA banner as soon as an amputation is ticked or Deceased is picked, before anything is saved');
  // outside review majors, Dec 14 2026: M1 numbering, M3 injury-day-only days, M6 privacy column F, M7 risky attachments
  const sameTime = await Promise.all([mkCase({ empName: 'Ann Alpha', recordable: 'no', treatment: 'firstaid' }), mkCase({ empName: 'Bob Beta', recordable: 'no', treatment: 'firstaid' }), mkCase({ empName: 'Cy Gamma', recordable: 'no', treatment: 'firstaid' })]);
  ok(new Set(sameTime).size === 3 && await page.evaluate(async y => { const l = await loadYear(+y, 'EI'); return l.dup.length === 0; }, inj.slice(0, 4)), `three reports saved at the same moment get three different case numbers (got ${sameTime.join(', ')})`);
  const MJ = await page.evaluate(i => { const base = { workRelated: 'yes', death: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no', inpatientCare: 'no', treatment: 'firstaid', injuryDate: i }, nx = n => { const x = new Date(i + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
    const r = { ...base, daysAway: 'no', restricted: 'yes', restrictStart: i }, up = (s, e) => ({ status: s, effective: e, date: e, at: nowStamp(), by: 'Jane Doe' });
    return [suggestion(r), suggestion(r, { type: 'EI', data: r, updates: [up('full', nx(1))] }), suggestion(r, { type: 'EI', data: r, updates: [up('full', nx(3))] }), colF({ data: { privacy: 'yes', privDesc: 'Cut from a sharp object', injuryDesc: 'Intimate detail', bodyPart: 'finger' } }), RISKY_EXT.test('.html') && RISKY_EXT.test('.svg') && !RISKY_EXT.test('.jpg')].join('|'); }, inj);
  ok(MJ === 'yes|no|yes|Cut from a sharp object|true', `restriction that ends on the injury day stops suggesting Yes, a privacy case uses its short text in column F, and web page attachments are flagged (got ${MJ})`);
  // a late-entered admission or death: the banner must not depend on the update's effective date, and the form never says no call is needed (outside review C1, Dec 12 2026)
  const plusDays = (s, n) => { const x = new Date(s + 'T12:00:00'); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const noCallTxt = () => page.evaluate(() => /does not need a call|no requiere una llamada/i.test(document.querySelector('#app').innerText));
  const lateEffs = [inj, plusDays(inj, 1), plusDays(inj, 3), await page.evaluate(() => today())], late = [];
  for (const eff of lateEffs) { await page.fill('#ue', eff); await page.dispatchEvent('#ue', 'change'); await page.waitForTimeout(150); late.push(`8:${await page.locator('#uSev [data-sev="sev8"]').count()}:${await noCallTxt()}`); }
  await page.selectOption('#us', 'full'); await page.waitForFunction(() => !document.querySelector('#uSev [data-sev]'));
  await page.check('#u_evInp'); await page.waitForSelector('#uSev [data-sev="sev24"]');
  for (const eff of lateEffs) { await page.fill('#ue', eff); await page.dispatchEvent('#ue', 'change'); await page.waitForTimeout(150); late.push(`24:${await page.locator('#uSev [data-sev="sev24"]').count()}:${await noCallTxt()}`); }
  ok(late.join() === '8:1:false,8:1:false,8:1:false,8:1:false,24:1:false,24:1:false,24:1:false,24:1:false', `a death or hospital admission entered days after the injury still shows the call OSHA banner on the case update form, and never says no call is needed (got ${late.join()})`);
  ok(await page.evaluate(() => JSON.stringify([severe({ inpatientCare: 'yes', injuryDate: '2026-01-05' }), severe({ amputation: 'yes', injuryDate: '2026-01-05' }), severe({ eyeLoss: 'yes', injuryDate: '2026-01-05' })])) === '[["sev24"],["sev24"],["sev24"]]', 'the 24 hour banner rule does not look at dates, so a late-entered admission, amputation or eye loss is never dropped');
  await page.uncheck('#u_evInp'); await page.selectOption('#us', 'deceased'); await page.waitForSelector('#uSev [data-sev="sev8"]');
  await page.selectOption('#us', 'full'); await page.waitForFunction(() => !document.querySelector('#uSev [data-sev]')); await page.check('#u_evInp'); await page.waitForSelector('#uSev [data-sev]'); await page.fill('#ue', await page.evaluate(() => today())); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#lrb');
  ok((await page.getAttribute('#sug', 'data-sug')) === 'yes' && (await page.innerText('.note.bad')).includes('in-patient admission') && await page.locator('[data-sev="sev24"]').count() === 1, 'a later hospital admission on a case that is off the log opens the log check, with the banner');
  await page.check('input[name="lrd"][value="yes"]'); await page.fill('#lrb', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#u');
  const x6 = await page.evaluate(async y => { const td = await typeDir('EI', +y, false); return (await (await (await td.getFileHandle(logName(+y, 'EI'))).getFile()).text()); }, yr5);
  ok((await page.innerText('[data-ev]')).includes('Admitted to a hospital') && await page.locator('[data-sev="sev24"]').count() === 1 && x6.includes('Admission, amputation, or eye loss') && x6.includes('Admitted to a hospital or clinic as an in-patient'), 'the admission shows in the case history, keeps the banner on the case, and is written to the case updates sheet');
  // who can ask for the records, and the 300 on its own
  await page.evaluate(y => { YEAR = +y; go('logs'); }, yr5); await page.waitForSelector('#accessNote');
  const acc = await page.innerText('#accessNote');
  ok(acc.includes('end of the next business day') && acc.includes('7 calendar days') && acc.includes('4 business hours') && acc.includes('first copy is free') && await page.locator('#accessNote [data-consult]').count() === 1 && await page.locator('#yeNote a[href="https://www.osha.gov/injuryreporting"]').count() === 1, 'the Logs screen says who can ask for the records and how fast');
  const [dl6] = await Promise.all([page.waitForEvent('download'), page.click('#dl300only')]); await dl6.saveAs(path.join(OUT, 'only-300.xlsx'));
  const only = txt(fs.readFileSync(path.join(OUT, 'only-300.xlsx')));
  ok(dl6.suggestedFilename() === `${yr5} OSHA 300 only.xlsx` && (only.match(/xl\/worksheets\/sheet\d+\.xml<\?xml/g) || []).length === 1 && only.includes("Equivalent to OSHA's Form 300") && only.includes(c9) && !only.includes('Reported to workers') && !only.includes('Update date') && !only.includes('300A'), 'the 300 can be downloaded on its own, without the incident log, the 300A or the case updates');
  await page.evaluate(() => { SETTINGS.business.state = 'XX'; }); await page.click('#h'); await page.waitForSelector('#new');

  // ---- Part 6e: review batch 7. Owner fit and Spanish ----
  const LB7 = await page.evaluate(() => { const o = {}, F = fieldsOf('EI'), f = id => F.find(x => x.id === id);
    o.prune = [pruneHidden('EI', { seen: 'no', er: 'yes', inpatient: 'yes', inpatientCare: 'no' }), pruneHidden('EI', { seen: 'unknown' }), pruneHidden('EI', { er: 'yes', inpatient: 'no' })].map(d => [d.er, d.inpatient].join('/')).join();
    o.gate = [onForm(f('er'), {}), onForm(f('er'), { seen: 'yes' }), onForm(f('er'), { seen: 'no' }), onForm(f('er'), { er: 'no', inpatient: 'no' }), onForm(f('inpatientCare'), { seen: 'no' }), isReq(f('seen'), {}), isReq(f('seen'), { er: 'no' }), onForm(f('facStreet'), { seen: 'no', facility: 'x' })].join();
    const b = { workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', sharps: 'no', amputation: 'no', eyeLoss: 'no', inpatientCare: 'no', treatment: 'firstaid', significant: 'no' };
    o.sug = [suggestion(b), suggestion({ ...b, treatment: 'unknown' }), suggestion({ ...b, significant: 'unknown' }), suggestion({ ...b, treatment: 'unknown', daysAway: 'yes' }), suggestion({ ...b, treatment: 'unknown', workRelated: 'no' }), suggestion({ ...b, treatment: 'unknown', workRelated: 'unsure' })].join();
    o.later = [UI.sugLater[0].includes('7 calendar days'), UI.sugLater[1].includes('7 días calendario'), UI.sugLater[0].includes('1904.29(b)(3)')].join();
    o.whelp = WSTATUS.every(s => WHELP[s[0]] && WHELP[s[0]][0] && WHELP[s[0]][1]);
    o.sign = ['EI', 'VA', 'PD', 'TP'].map(ty => fieldsOf(ty).filter(x => x.sign).map(x => x.id).join('+')).join();
    o.one = (() => { const keep = SETTINGS.locations, l = f('location'); SETTINGS.locations = ['Main park']; const r = [onForm(l, { location: 'Main park' }), onForm(l, { location: 'Old site' }), onForm(l, { location: '' })]; SETTINGS.locations = ['A', 'B']; r.push(onForm(l, { location: 'A' })); SETTINGS.locations = keep; return r.join(); })();
    const pc = { data: { privacy: 'yes', empName: 'Jane Roe' } };
    o.priv = [privBy(pc, ' jane roe '), privBy(pc, 'Sarah Smith'), privBy({ data: { privacy: 'no', empName: 'Jane Roe' } }, 'Jane Roe')].join();
    o.anchor = ['2027-01-10', '2027-02-14', '2027-02-15', '2027-07-01'].map(d => demoAnchor(d).y).join() + ',' + (demoAnchor('2027-01-10').dn === dayNum('2026-12-31'));
    o.cls = [classText('H', 'en'), classText('H', 'es'), classText('', 'en'), classText('', 'es')].join('|');
    o.sendEs = [UI.voidRCopyP[1], UI.draftP[1], HV.empInj[1]].some(x => /env[ií]/.test(x));
    o.miss = missing301({ data: { er: 'unknown', inpatient: 'no', reporterName: 'Jane Doe', reporterTitle: 'Owner' }, signature: {} }).filter(x => /^[89]\)|Completed|Title|Phone/.test(x)).join();
    o.yn = [yn('unknown'), valueText(f('er'), { data: { er: 'unknown' } }, 'es'), optLabel(TREAT, 'unknown', 'en')].join();
    o.hook = [...document.scripts].some(sc => sc.textContent.includes("location.hash === '#test-opfs' && /^(localhost|127"));
    return o; });
  ok(LB7.prune === 'no/no,unknown/unknown,yes/no', `"not seen anywhere" saves the emergency room and overnight questions as No, and "not known yet" as not known; an older report keeps its answers (got ${LB7.prune})`);
  ok(LB7.gate === 'false,true,false,true,true,true,false,false', `the emergency room question shows only after the gate says Yes, the admission question always shows, and an older report is not made to answer the gate (got ${LB7.gate})`);
  ok(LB7.sug === 'no,later,later,yes,no,unsure', `"Not known yet" on treatment or a significant diagnosis gives no Yes or No suggestion, unless another answer already decides it (got ${LB7.sug})`);
  ok(LB7.later === 'true,true,true' && LB7.whelp, 'the "not known yet" note states the 7 calendar days with its citation in both languages, and every work status has a help line in both languages');
  ok(LB7.sign === Array(4).fill('reporterName+reporterTitle+reporterPhone').join(), 'on all four forms the reporter name, title and phone are asked on the signing step only');
  ok(LB7.one === 'false,true,true,true', `with one location listed the location question is skipped; it shows when the saved answer is something else or there are several (got ${LB7.one})`);
  ok(LB7.priv === 'Privacy case,Sarah Smith,Jane Roe', `on a privacy case the employee's own name is not shown in the log's "Reported by" and "Updated by" columns (got ${LB7.priv})`);
  ok(LB7.anchor === '2026,2026,2027,2027,true', `in the first weeks of a year the demo counts back from December 31 of the year before (got ${LB7.anchor})`);
  ok(LB7.cls === 'Days away from work (column H)|Días fuera del trabajo (columna H)|Not on OSHA log|No está en el registro', `the log label says which column, in Spanish too (got ${LB7.cls})`);
  ok(!LB7.sendEs && LB7.hook, 'the Spanish text no longer says "send" for saving, and the test entry only works when the file is served from this computer');
  ok(LB7.miss === '8) Emergency room,Phone' && LB7.yn === 'Not known yet,Aún no se sabe,Not known yet', `a "not known yet" answer counts as blank on the 301, and the 301's "Completed by" reads the reporter answers (got ${LB7.miss}; ${LB7.yn})`);
  // a report with "not known yet" answers, a No against the suggestion, and one answer typed in Spanish
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="EI"]'); await page.waitForSelector('[data-f="area"]');
  await fill({ location: 'Front gate', area: 'Turnstile 3' }); await page.click('#nx');
  await fill({ empName: 'Richard Roe', jobTitle: 'Greeter' }); await page.click('#nx');
  await fill({ injuryDate: inj, activityBefore: 'Opening the gate.', whatHappened: 'Cut a hand on the gate latch.', injuryDesc: 'Cut', bodyPart: 'hand' }); await page.click('#nx');
  ok(await page.locator('[data-hint]').count() === 1 && (await page.innerText('[data-hint]')).includes('rigid brace') && await page.locator('[data-hint] + [data-consult]').count() === 1, 'the treatment question says in one line where a brace falls, with the consult line');
  await fill({ treatment: 'unknown', seen: 'yes' });
  await page.locator('[data-f="facility"]').pressSequentially('Any'); await page.waitForSelector('[data-f="facStreet"]');
  ok(await page.inputValue('[data-f="facility"]') === 'Any' && await page.evaluate(() => document.activeElement.dataset.f + document.activeElement.selectionStart) === 'facility3', 'the facility street and city boxes appear while the facility name is typed, and the cursor stays put');
  await page.locator('[data-f="facility"]').pressSequentially('town Urgent Care (made up)');
  await fill({ er: 'unknown', inpatient: 'no', inpatientCare: 'no' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'unknown', amputation: 'no', eyeLoss: 'no', sharps: 'no', category: 'injury', privacy: 'no' });
  ok((await page.getAttribute('#sug', 'data-sug')) === 'later' && (await page.innerText('#sug')).includes('Not known yet') && await page.locator('#sug [data-consult]').count() === 1, 'with the treatment not known yet the tool makes no Yes or No suggestion and says to come back');
  await fill({ significant: 'yes' }); await fill({ recordable: 'no' }); await page.waitForSelector('[data-f="recNoBy"]'); await page.click('#nx');
  ok(await page.locator('[data-f="recNoBy"]').count() === 1 && await page.locator('.err').count() >= 3, 'answering No where the tool suggested Yes asks who decided and why, and both are required');
  await fill({ recNoBy: 'Jane Doe', recNoWhy: 'Made up reason for the test.' }); await page.click('#nx'); await page.waitForSelector('[data-f="rootCause"]');
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.body.innerText.includes('Causa raíz'));
  await page.locator('[data-f="rootCause"]').pressSequentially('Pestillo con filo.'); await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.body.innerText.includes('Root cause'));
  await page.click('#nx'); await page.click('#nx'); await page.waitForSelector('#sName');
  ok((await page.inputValue('#sName')).length > 0 && (await page.innerText('#signNote')).includes('only place'), 'the signing step fills in the last reporter name and says it is the only place that asks');
  await page.fill('#sName', 'Jane Doe'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const caseB7 = (await page.innerText('h2')).match(/\d{4}-EI-\d{3}/)[0];
  const savedB7 = await page.evaluate(async no => { const i = await findCase(no), d = i.data, x = todoOf(i); return [i.lang, (i.esFields || []).join(), 'drawn' in i.signature, d.reporterName, d.er, d.facility, x.n, x.car, x.pend.map(f => f.id).join('+'), keptOff(i)].join('|'); }, caseB7);
  ok(savedB7 === 'es|rootCause|false|Jane Doe|unknown|Anytown Urgent Care (made up)|2|todoCarrier|treatment+er|Jane Doe: Made up reason for the test.', `an answer typed while the screen was in Spanish tags the report as Spanish even when signed in English; no drawn signature is saved; the open items are listed (got ${savedB7})`);
  await page.click('#v'); await page.waitForSelector('#todo');
  const todoB7 = await page.innerText('#todo');
  ok(todoB7.includes('workers\' compensation carrier') && todoB7.includes('Treatment received') && await page.locator('#todo [data-consult]').count() === 1 && (await page.innerText('#app')).includes('Entered in Spanish'), 'the report keeps a "To do" box: the carrier report and the answers still not known');
  ok((await page.innerText('[data-asfirst]')).includes('as reported on') && await page.locator('p.conf[data-conf]').count() === 1, 'the report says its answers are as first reported, and carries a confidential mark for printing');
  await page.click('#car'); await page.waitForSelector('#cd'); await page.fill('#cb', ''); await page.click('#s'); await page.waitForTimeout(200);
  ok(await page.locator('#cb.needs').count() === 1 && await page.locator('#cd').count() === 1, 'the carrier form outlines a missing name in red and does not save');
  ok(await page.inputValue('#cd') === '', 'the carrier report date starts empty, so it has to be typed');
  await page.fill('#cd', await page.evaluate(() => today())); await page.fill('#cb', 'Jane Doe'); await page.fill('#cn', 'CLM-000007'); await page.click('#s'); await page.waitForSelector('#u');
  const carB7 = await page.evaluate(async no => { const i = await findCase(no), d = i.data, a = i.amendments[i.amendments.length - 1]; return [d.reportedCarrier, d.carrierDate === today(), d.claimNo, a.by, a.reason, a.changes.map(c => c.field).join('+'), todoOf(i).n, !!document.querySelector('#todo [data-td="carrier"]'), !!document.querySelector('#todo [data-td="unknown"]')].join('|'); }, caseB7);
  ok(carB7 === 'yes|true|CLM-000007|Jane Doe|Workers\' compensation carrier report added|reportedCarrier+carrierDate+claimNo|1|false|true', `the quick carrier form adds the date and claim number in one step and keeps it in the change history (got ${carB7})`);
  await page.click('#u'); await page.waitForSelector('#us');
  ok((await page.locator('#us option').allInnerTexts()).includes('Job transfer or restriction (light duty)') && await page.locator('#uHelp').count() === 0, 'the work status list calls a restriction light duty');
  await page.selectOption('#us', 'restricted'); await page.waitForSelector('#uHelp');
  ok((await page.innerText('#uHelp')).startsWith('Light duty.') && await page.locator('#uHelp [data-consult]').count() === 1, 'picking a work status shows what it means, with the consult line');
  await page.fill('#ub', ''); await page.fill('#ue', ''); await page.click('#s'); await page.waitForTimeout(200);
  ok((await page.locator('.needs').evaluateAll(a => a.map(x => x.id).join())) === 'ue,ub', 'the case update form outlines what is missing in red');
  await page.click('#c'); await page.waitForSelector('#u'); await page.click('#h'); await page.waitForSelector('#new');
  ok(await page.locator(`[data-todo="${caseB7}"]`).count() === 1 && (await page.innerText(`tr:has([data-open="${caseB7}"]) [data-recno]`)).includes('Jane Doe'), 'the home list flags the report as "To do" and shows who kept it off the log');
  const dump7e = await page.evaluate(DUMP), n7e = Object.keys(dump7e), log7e = txt(dump7e[n7e.find(n => n.startsWith(yr5) && /\/\d{4} Employee Injury Log\.xlsx$/.test(n))]);
  ok(log7e.includes('Kept off the OSHA log by, and why') && log7e.includes('Jane Doe: Made up reason for the test.') && log7e.includes('Not known yet: Treatment received'), 'the yearly log shows who kept the case off the OSHA log and why, and what is still not known');
  const rep7e = dump7e[n7e.find(n => n.includes(caseB7) && n.endsWith('Incident Report.html'))];
  ok(rep7e.includes('data-conf') && rep7e.includes('<b>Acme Corporation (made up)</b>') && rep7e.includes('data-asfirst') && !rep7e.includes('data-sample') && n7e.some(n => n.includes(caseB7) && n.endsWith('Informe de incidente.html')), 'the saved report has the business name, a confidential mark and the "as reported" line, and a Spanish copy is kept');
  ok(['Vehicle Accident', 'Property Damage', 'Non-Employee Injury'].every(k => { const n = n7e.find(x => x.startsWith(yr5) && x.endsWith(`${k} Log.xlsx`)); return n && txt(dump7e[n]).includes(`Acme Corporation (made up), ${yr5}. This file is rebuilt`); }), 'the vehicle, property and non-employee logs start with the business name and the year');
  // setup: duplicate locations, and one location skips the question
  await page.click('#set'); await page.waitForSelector('#locs'); await page.fill('#locs', 'Main park\nMain park\n'); await page.click('#save'); await page.waitForSelector('#new');
  ok(await page.evaluate(() => SETTINGS.locations.join('|')) === 'Main park', 'a location typed twice in setup is kept once');
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="PD"]'); await page.waitForSelector('[data-f="area"]');
  ok(await page.locator('[data-f="location"]').count() === 0 && await page.evaluate(() => DRAFT.data.location) === 'Main park', 'with one location in setup the form fills it in and does not ask');
  await page.click('#bk'); await page.waitForSelector('#new');
  await page.evaluate(async () => { SETTINGS.locations = []; await saveSettings(); });
  // year end numbers
  await page.click('#logs'); await page.waitForSelector('#y_avgEmp'); await page.fill('#y_avgEmp', '-3'); await page.click('#ys'); await page.waitForTimeout(400);
  ok(await page.evaluate(() => ((SETTINGS.yearEnd || {})[YEAR] || {}).avgEmp) !== '-3' && (await page.innerText('#toast')).includes('zero or more'), 'a negative number of employees is not saved for the 300A');
  await page.fill('#y_avgEmp', ''); await page.click('#f300'); await page.waitForSelector('#scrollHint');
  ok((await page.innerText('#scrollHint')).includes('18 columns'), 'the on screen 300 says to scroll sideways');
  await page.click('[data-lang="es"]'); await page.waitForSelector('[data-formsen]');
  ok((await page.innerText('[data-formsen]')).includes('en inglés'), 'in Spanish the form screen says the OSHA forms are shown in English');
  await page.evaluate(() => go('about')); await page.waitForSelector('#rulesEn');
  ok((await page.innerText('#rulesEn')).includes('inglés') && (await page.innerText('#aboutWho')).includes('0.4.9') && (await page.innerText('#aboutWho')).includes('2026-') && await page.locator('#aboutWho a[href^="mailto:"]').count() === 1, 'About gives the version, its date and where to ask for the current one, and says the rule list is in English');
  await page.click('[data-lang="en"]'); await page.click('#h'); await page.waitForSelector('#new');
  // ---- Part 6f: review batch 8. Wrong numbers and missed warnings ----
  const dlg8 = []; page.on('dialog', d => dlg8.push(d.message()));
  const L8 = await page.evaluate(() => { const o = {}, D0 = '2026-03-10', day = n => { const x = new Date(Date.UTC(2026, 2, 10 + n)); return x.toISOString().slice(0, 10); };
    const mk = (d, u) => ({ type: 'EI', data: { injuryDate: D0, recordable: 'yes', workRelated: 'yes', ...d }, updates: u || [], createdAt: D0 + 'T00:00:00Z' }), away = { daysAway: 'yes', firstDayAway: day(1) };
    const exp = [{ status: 'away', effective: day(1), expected: day(6) }], cd = (i, asOf) => { const c = countDays(i, asOf); return [c.away, c.restr, c.est ? 'est' : '', c.stale ? 'stale' : '', c.capped ? 'cap' : ''].join('/'); };
    o.exp = [cd(mk(away, exp), day(3)), cd(mk(away, exp), day(5)), cd(mk(away, exp), day(6)), cd(mk(away, exp), day(7)), cd(mk(away, exp), day(30)), cd(mk(away, [...exp, { status: 'full', effective: day(9) }]), day(30)), cd(mk(away, [...exp, { status: 'away', effective: day(20), expected: day(40) }]), day(30))].join(' ');
    o.cap = cd(mk({ restricted: 'yes', restrictStart: day(1) }, [{ status: 'away', effective: day(101) }, { status: 'full', effective: day(251) }]), day(300));
    o.left = [cd(mk(away, [{ status: 'left_related', effective: day(4), estDays: 30, estKind: 'away' }]), day(60)), cd(mk(away, [{ status: 'left_related', effective: day(4), estDays: 30, estKind: 'away' }, { status: 'full', effective: day(8) }]), day(60))].join(' ');
    const F = fieldsOf('EI'), de = d => dateErrs('EI', { injuryDate: D0, ...d }, F);
    o.same = [(de({ daysAway: 'yes', restricted: 'yes', firstDayAway: day(1), restrictStart: day(1) }).restrictStart || '').includes('never both'), !de({ daysAway: 'yes', restricted: 'yes', firstDayAway: day(1), restrictStart: day(4) }).restrictStart, !de({ daysAway: 'no', restricted: 'yes', firstDayAway: day(1), restrictStart: day(1) }).restrictStart, !!de({ dateReported: day(-1) }).dateReported, !de({ dateReported: D0 }).dateReported].join();
    const b = { workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', sharps: 'no', amputation: 'no', eyeLoss: 'no', inpatientCare: 'no', treatment: 'firstaid', significant: 'no', seen: 'yes', er: 'yes', inpatient: 'yes' };
    o.sug = [suggestion(b), suggestion({ ...b, inpatient: 'no' }), suggestion({ ...b, inpatientCare: 'yes' }), suggestion({ ...b, workRelated: 'no' }), suggestion({ ...b, treatment: 'unknown' })].join();
    const cau = (ty, d) => cautionsHtml(ty, d);
    o.inp = [cau('EI', b).includes('1904.39(b)(9)'), cau('EI', b).includes('data-consult'), cau('EI', { ...b, inpatientCare: 'yes' }) === '', cau('EI', { ...b, inpatient: 'no' }) === ''].join();
    const va = cau('VA', { anyoneInjured: 'yes', empInjured: 'yes' }), pd = cau('PD', { anyoneInjured: 'yes', empInjured: 'yes' }), tp = cau('TP', { personType: 'employee' });
    o.emp = [va.includes('1-800-321-OSHA') && va.includes('within 8 hours') && va.includes('public street') && va.includes('data-consult'), pd.includes('1-800-321-OSHA') && !pd.includes('public street'), tp.includes('employee injury form') && tp.includes('1-800-321-OSHA') && tp.includes('data-consult'), cau('TP', { personType: 'customer' }) === '', cau('VA', { anyoneInjured: 'yes', empInjured: 'no' }) === '', cau('VA', { anyoneInjured: 'no', empInjured: 'yes' }) === ''].join();
    o.need = [needsEI({ type: 'TP', data: { personType: 'employee' } }), needsEI({ type: 'TP', data: { personType: 'employee' }, linked: ['2026-EI-001'] }), needsEI({ type: 'VA', data: { empInjured: 'yes' }, linked: ['2026-VA-002'] }), needsEI({ type: 'TP', data: { personType: 'visitor' } })].join();
    const good = { caseNo: '2026-EI-001', type: 'EI', year: 2026, data: { injuryDate: D0, category: 'injury', timeUnknown: true, empName: 'John Doe' }, updates: [{ status: 'away', effective: day(1), at: 'x' }], voids: [], amendments: [], files: [], linked: [] }, bad = ch => !!caseProblem({ ...good, ...ch }, 'EI', 2026);
    o.shape = [caseProblem(good, 'EI', 2026) === '', bad({ data: { category: 'injury' } }), bad({ data: { ...good.data, injuryDate: '0026-03-10' } }), bad({ type: 'ZZ' }), bad({ caseNo: '2026-VA-001' }), bad({ year: 2025 }), bad({ updates: 'none' }), bad({ voids: [{ action: 'void' }] }), bad({ amendments: [{ at: 'x' }] }), bad({ data: { ...good.data, category: 'made up' } }), bad({ data: { ...good.data, empName: { a: 1 } } }), bad({ linked: [5] }), caseProblem({ ...good, caseNo: '2026-VA-001', type: 'VA', data: { incidentDate: D0, otherParties: [{ name: 'John Q. Public' }] } }, 'VA', 2026) === ''].join();
    const off = mk({ recordable: 'no', treatment: 'firstaid' }, [{ status: 'full', effective: day(2), evMed: true, at: '2026-03-12T10:00:00' }]);
    o.ev = [upEvent({ evMed: true }), upEvent({ evSig: true }), upEvent({ evLoc: true }), upEvent({}), tlOutcome(off), needsLogReview(off), severe(withUps(off)).length, suggestion(off.data, off), evText(off.updates[0], 'en'), evText({ evLoc: true }, 'es')].join('|');
    o.strip = [JSON.stringify(stripAuto('EI', { seen: 'no', er: 'no', inpatient: 'no' })), JSON.stringify(stripAuto('EI', { seen: 'yes', er: 'no', inpatient: 'no' })), JSON.stringify(stripAuto('EI', { er: 'no' })), JSON.stringify(stripAuto('VA', { seen: 'no', er: 'no' }))].join();
    o.es = ['conflictP', 'conflictAmend', 'conflictNew', 'scrErrT', 'scrErrP', 'sameStart', 'injAfterUpd', 'uSameDay', 'uLaterDay', 'uEffH', 'inpMismatch', 'sugInp', 'empSev', 'tpEmp', 'uEvMore', 'uEvMed', 'uEvSig', 'uEvLoc', 'copyNote', 'restoreBlock', 'restoreAsk', 'twiceP'].filter(k => { const v = UI[k]; return !Array.isArray(v) || v.length !== 2 || !v[0] || !v[1] || v[0] === v[1]; }).join();
    return o; });
  ok(L8.exp === '5/0/est// 5/0/// 5/0/// 5/0//stale/ 5/0//stale/ 8/0/// 39/0/est//', `with an expected return date the count stops at the day before it, is flagged only once the date has passed, and counts the days in between after the next case update (got ${L8.exp})`);
  ok(L8.cap === '80/100///cap', `the 180 day cap takes the days in date order: 100 restricted days, then 80 of the 150 days away (got ${L8.cap})`);
  ok(L8.left === '33/0/est// 3/0///', `an estimate for an employee who left stops counting once a later update shows them back at work (got ${L8.left})`);
  ok(L8.same === 'true,true,true,true,true', `the first day away and the first day of restriction can't be the same date, and the date reported can't be before the injury (got ${L8.same})`);
  ok(L8.sug === 'check,no,yes,no,later', `hospitalized overnight with no admission for care gets no "does not look recordable" suggestion (got ${L8.sug})`);
  ok(L8.inp === 'true,true,true,true', `overnight Yes with admitted No shows a caution that cites the observation rule, with the consult line (got ${L8.inp})`);
  ok(L8.emp === 'true,true,true,true,true,true', `an employee hurt on a vehicle, property or non-employee report brings up the 8 and 24 hour deadlines and the OSHA phone number (got ${L8.emp})`);
  ok(L8.need === 'true,false,true,false', `those reports ask for a linked employee injury report until one exists (got ${L8.need})`);
  ok(L8.shape === 'true,true,true,true,true,true,true,true,true,true,true,true,true', `a case file with a missing date, the wrong type or year, or lists and answers of the wrong kind is not counted (got ${L8.shape})`);
  ok(L8.ev === 'true|true|true|false|true|true|0|yes|Medical treatment beyond first aid|Pérdida de conocimiento', `a case update can add later medical treatment, a significant diagnosis, or a loss of consciousness, which opens the log check without the 24 hour banner (got ${L8.ev})`);
  ok(L8.strip === '{"seen":"no"},{"seen":"yes","er":"no","inpatient":"no"},{"er":"no"},{"seen":"no","er":"no"}', `the automatic emergency room and overnight answers are left out of a correction (got ${L8.strip})`);
  ok(L8.es === '', 'every new line of on-screen text has an English and a Spanish version' + (L8.es ? ': ' + L8.es : ''));
  // two windows on one folder
  const c81 = await mkCase({ recordable: 'no', treatment: 'firstaid' }), td8 = await page.evaluate(() => today());
  const [pageB] = await Promise.all([page.context().waitForEvent('page'), page.evaluate(() => { window.open(location.href); })]); pageB.on('pageerror', e => errors.push(String(e))); pageB.on('dialog', d => d.accept()); await pageB.waitForSelector('#b_name');
  await pageB.evaluate(async n => { ROOT = await (await navigator.storage.getDirectory()).getDirectoryHandle(n); await loadSettings(); go('home'); }, await page.evaluate(() => ROOT.name)); await pageB.waitForSelector('#new');   // a second window on the same records folder
  await page.evaluate(no => go('update', no), c81); await page.waitForSelector('#us');
  ok(await page.inputValue('#ue') === '' && await page.locator('#uEffH').count() === 1 && await page.inputValue('#ud') === td8, 'the effective date of a case update starts empty, with a line on what to enter');
  await page.selectOption('#us', 'restricted'); await page.fill('#ue', td8); await page.fill('#ub', 'Jane Doe');
  await pageB.evaluate(no => go('carrier', no), c81); await pageB.waitForSelector('#cd'); await pageB.fill('#cd', td8); await pageB.fill('#cb', 'John Smith'); await pageB.fill('#cn', 'CLM-000081'); await pageB.click('#s'); await pageB.waitForSelector('#u');
  await page.click('#s'); await page.waitForFunction(() => document.querySelector('#toast') && document.querySelector('#toast').innerText.includes('another window'));
  const w1 = await page.evaluate(async no => { const i = await findCase(no); return [i.updates.length, i.data.claimNo, i.rev, !!document.querySelector('#us'), document.querySelector('#us').value, document.querySelector('#ue').value].join('|'); }, c81);
  ok(w1 === `0|CLM-000081|2|true|restricted|${td8}`, `a save from a window that holds an older copy of the report is refused, says why, and keeps what was typed (got ${w1})`);
  await page.waitForFunction(() => !SAVING); await page.click('#s'); await page.waitForSelector('#lrb'); await page.click('#c'); await page.waitForSelector('#u');
  const w2 = await page.evaluate(async no => { const i = await findCase(no); return [i.updates.length, i.data.claimNo, i.rev].join('|'); }, c81);
  ok(w2 === 'CLM-000081|3'.replace(/^/, '1|'), `saving again goes through, and both windows' changes are on file (got ${w2})`);
  // a correction that meets a change made in another window
  await page.click('#a'); await page.waitForSelector('[data-f="area"]'); await fill({ area: 'Carousel gate' });
  await pageB.evaluate(no => go('carrier', no), c81); await pageB.waitForSelector('#cn'); await pageB.fill('#cn', 'CLM-000082'); await pageB.fill('#cb', 'John Smith'); await pageB.click('#s'); await pageB.waitForSelector('#u');
  await page.evaluate(() => { DRAFT.step = wizOf('EI').length - 1; render(); }); await page.waitForSelector('#aBy');   // straight to the last step
  await page.fill('#aBy', 'Jane Doe'); await page.fill('#aWhy', 'Wrong spot.'); await page.click('#nx'); await page.waitForSelector('#mergeNote');
  const w3 = await page.evaluate(async no => { const i = await findCase(no); return [i.data.area, i.data.claimNo, DRAFT.data.area, DRAFT.data.claimNo, DRAFT.step, document.querySelector('#mergeNote').innerText.includes('carried over')].join('|'); }, c81);
  ok(w3 === 'Carousel|CLM-000082|Carousel gate|CLM-000082|0|true', `a correction that meets a newer version saves nothing, carries its changes over to that version, and says so (got ${w3})`);
  await page.evaluate(() => { DRAFT.step = wizOf('EI').length - 1; render(); }); await page.waitForSelector('#aBy');   // straight to the last step
  await page.fill('#aBy', 'Jane Doe'); await page.fill('#aWhy', 'Wrong spot.'); await page.click('#nx'); await page.waitForSelector('#u');
  const w4 = await page.evaluate(async no => { const i = await findCase(no); return [i.data.area, i.data.claimNo, i.updates.length, i.amendments[i.amendments.length - 1].changes.map(c => c.field).join('+')].join('|'); }, c81);
  ok(w4 === 'Carousel gate|CLM-000082|1|area', `the second save of the correction changes only what the person changed (got ${w4})`);
  await pageB.close();
  // a status that starts on the same day as another, or before a later one
  const c82 = await mkCase({ daysAway: 'yes', firstDayAway: iso(-6) < inj ? inj : iso(-6) }, []), fda = iso(-6) < inj ? inj : iso(-6);
  await page.evaluate(no => go('update', no), c82); await page.waitForSelector('#us'); dlg8.length = 0;
  await page.selectOption('#us', 'restricted'); await page.fill('#ue', fda); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#u');
  const same8 = dlg8.join(' ');
  await page.click('#u'); await page.waitForSelector('#us'); dlg8.length = 0; await page.selectOption('#us', 'full'); await page.fill('#ue', inj); await page.fill('#ub', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#u');
  ok(same8.includes('already starts on ' + fda) && same8.includes('Days away from work') && dlg8.join(' ').includes('starts after this date'), 'a case update dated on the same day as another work status, or before a later one, asks before it saves');
  // later medical treatment on a case update
  const c83 = await mkCase({ recordable: 'no', treatment: 'firstaid' });
  await page.evaluate(no => go('update', no), c83); await page.waitForSelector('#u_evMed'); await page.check('#u_evMed'); await page.selectOption('#us', 'full'); await page.fill('#ue', td8); await page.fill('#ub', 'Jane Doe');
  const noBan8 = await page.locator('#uSev [data-sev]').count(); await page.click('#s'); await page.waitForSelector('#lrb');
  ok(noBan8 === 0 && (await page.getAttribute('#sug', 'data-sug')) === 'yes' && (await page.innerText('#sug')).includes('medical treatment beyond first aid'), 'ticking later medical treatment on a case update opens the OSHA log check, with no 24 hour banner');
  // the "who kept it off, and why" answers stay in the history when the log check says Yes
  const c84 = await mkCase({ recordable: 'no', treatment: 'medical', loc: 'no', significant: 'no', sharps: 'no', amputation: 'no', eyeLoss: 'no', inpatientCare: 'no', recNoBy: 'John Smith', recNoWhy: 'Made up reason for the test.' }, [{ status: 'away', effective: td8, date: td8, by: 'Jane Doe', at: new Date().toISOString() }]);
  await page.evaluate(no => go('logReview', no), c84); await page.waitForFunction(no => document.querySelector('#lrb') && document.querySelector('h2').innerText.includes(no), c84); await page.check('input[name="lrd"][value="yes"]'); await page.fill('#lrb', 'Jane Doe'); await page.click('#s'); await page.waitForSelector('#u');
  const lr8 = await page.evaluate(async no => { const i = await findCase(no), a = i.amendments[i.amendments.length - 1]; return [i.data.recordable, i.data.recNoBy === undefined, a.changes.map(c => c.field + '=' + c.from + '>' + c.to).join(';')].join('|'); }, c84);
  ok(lr8 === 'yes|true|recordable=No>Yes;recNoBy=John Smith>;recNoWhy=Made up reason for the test.>', `adding a case to the log at the log check keeps who had kept it off, and why, in the change history (got ${lr8})`);
  // a corrected copy: the original stays active until the copy is submitted, and its case updates go along
  await page.evaluate(no => go('voidReport', no), c82); await page.waitForSelector('#s2'); await page.fill('#vb', 'Jane Doe'); await page.fill('#vw', 'Wrong employee picked.'); await page.click('#s2'); await page.waitForSelector('#copyNote');
  const cp1 = await page.evaluate(async no => { const i = await findCase(no); return [isVoid(i), DRAFT.copyOf === no, (await readDraft() || {}).copyOf === no || 'draft not written yet'].join('|'); }, c82);
  await page.evaluate(() => { DRAFT.step = wizOf('EI').length - 1; render(); }); await page.waitForSelector('#sName');
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const c85 = (await page.innerText('#app h2')).match(/\d{4}-EI-\d{3}/)[0];
  const cp2 = await page.evaluate(async ([a, b]) => { const o = await findCase(a), n = await findCase(b), v = o.voids[o.voids.length - 1]; return [isVoid(o), v.copy === b, v.by, v.why, n.copyOf === a, n.updates.length, countDays(n).away === countDays(o).away, countDays(n).current].join('|'); }, [c82, c85]);
  ok(cp1.startsWith('false|true') && cp2 === 'true|true|Jane Doe|Wrong employee picked.|true|2|true|restricted', `a corrected copy leaves the original active until it is submitted, then voids it and takes its case updates along (got ${cp1} and ${cp2})`);
  // correcting "seen at a clinic" from No to Yes asks the emergency room and overnight questions afresh
  const c86 = await mkCase({ treatment: 'firstaid', seen: 'no', er: 'no', inpatient: 'no', inpatientCare: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no' });
  await page.evaluate(no => go('incident', no), c86); await page.waitForSelector('#a'); await page.click('#a'); await page.waitForSelector('[data-f="area"]');
  await page.evaluate(() => { DRAFT.step = wizOf('EI').indexOf('treatment'); render(); }); await page.waitForSelector('[data-f="seen"]');
  await page.check('[data-f="seen"][value="yes"]'); await page.waitForSelector('[data-f="er"]');
  const g1 = await page.evaluate(() => [...document.querySelectorAll('[data-f="er"],[data-f="inpatient"]')].filter(x => x.checked).length); await page.click('#nx'); await page.waitForTimeout(200);
  ok(g1 === 0 && await page.locator('[data-f="er"]').count() > 0 && await page.locator('.err').count() >= 2, 'changing "seen at a clinic" to Yes in a correction leaves the emergency room and overnight questions blank and required');
  await fill({ er: 'yes', inpatient: 'yes', inpatientCare: 'no' }); await page.waitForSelector('[data-caution="inpatientCare"]');
  ok((await page.innerText('[data-caution="inpatientCare"]')).includes('observation or diagnostic testing') && await page.locator('[data-caution="inpatientCare"] [data-consult]').count() === 1, 'overnight Yes with admitted No shows the caution under the answer');
  await page.click('#nx'); await page.waitForSelector('#sug');
  ok((await page.getAttribute('#sug', 'data-sug')) === 'check' && await page.locator('#sug.ok').count() === 0 && (await page.innerText('#sug')).includes('can\'t suggest Yes or No yet'), 'and the suggestion box no longer says "does not look recordable"');
  await page.click('#homeLink'); await page.waitForSelector('#draftNote'); await page.click('#dDrop'); await page.waitForFunction(() => !document.querySelector('#draftNote') && document.querySelector('#new'));
  // an employee entered on the non-employee form
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="TP"]'); await page.waitForSelector('[data-f="area"]');
  await fill({ location: 'Main park', area: 'Carousel' }); await page.click('#nx'); await page.waitForSelector('[data-f="personType"]');
  const tp0 = await page.locator('[data-caution]').count(); await fill({ personName: 'John Doe', personType: 'employee' }); await page.waitForSelector('[data-caution="personType"]');
  ok(tp0 === 0 && (await page.innerText('[data-caution="personType"]')).includes('1-800-321-OSHA') && (await page.innerText('[data-caution="personType"]')).includes('employee injury form'), 'picking "They work for us" on the non-employee form shows the OSHA deadlines and points to the employee injury form');
  await page.click('#homeLink'); await page.waitForSelector('#draftNote'); await page.click('#dDrop'); await page.waitForFunction(() => !document.querySelector('#draftNote') && document.querySelector('#new'));
  const c87 = await page.evaluate(async inj => { const inc = { schema: 1, type: 'VA', year: +inj.slice(0, 4), lang: 'en', createdAt: nowStamp(), data: { dateReported: inj, reporterName: 'Jane Doe', location: 'Main park', incidentDate: inj, accidentPlace: 'Parking lot', driverName: 'Tom Smith', driverIsEmployee: 'yes', whatHappened: 'Backed into a post.', anyoneInjured: 'yes', empInjured: 'yes' }, linked: [], updates: [], amendments: [], files: [] }; await saveIncident(inc, [], true); return inc.caseNo; }, inj);
  await page.evaluate(no => go('incident', no), c87); await page.waitForSelector('[data-caution="empInjured"]');
  ok((await page.innerText('[data-caution="empInjured"]')).includes('within 8 hours') && await page.locator('#lk').count() === 1, 'a saved vehicle accident with an injured employee keeps the OSHA deadlines on screen until an employee injury report is linked');
  // a save that stopped halfway, a case file of the wrong shape, and a screen that fails
  const h8 = await page.evaluate(async y => { const td = await typeDir('EI', +y, true), half = `${y}-EI-070 ${y}-01-05 Doe J`, full = `${y}-EI-071 ${y}-01-05 Doe J`;
    const a = await td.getDirectoryHandle(half, { create: true }); await writeFile(a, `${y}-EI-070 Incident Report.html`, 'x');
    await writeFile(ROOT, 'draft.json', JSON.stringify({ mode: 'new', type: 'EI', step: 0, data: {}, sign: {}, saved: { caseNo: `${y}-EI-070`, folder: half, year: +y, files: [] } }));
    const bad1 = (await loadYear(+y, 'EI')).bad.map(x => x.folder).includes(half); await dropDraft();
    const gone = !(await loadYear(+y, 'EI')).bad.map(x => x.folder).includes(half), names = []; for await (const [n] of td.entries()) names.push(n);
    const src = (await loadYear(+y, 'EI'))[0]; await writeFile(ROOT, 'draft.json', JSON.stringify({ mode: 'new', type: 'EI', step: 0, data: {}, sign: {}, saved: { caseNo: src.caseNo, folder: src.folder, year: +y, files: [] } })); await dropDraft();
    const kept = !!(await findCase(src.caseNo));
    const odd = await td.getDirectoryHandle(full, { create: true }); await writeFile(odd, `${y}-EI-071 data.json`, JSON.stringify({ caseNo: `${y}-EI-071`, type: 'EI', year: +y, data: { empName: 'John Doe' }, updates: 'none' }));
    return [bad1, gone, !names.includes(half), kept].join('|'); }, yr5);
  ok(h8 === 'true|true|true|true', `throwing away the unfinished report of a save that stopped halfway also clears its leftover folder, and never a folder that holds a case file (got ${h8})`);
  await page.evaluate(y => { YEAR = +y; go('home'); }, yr5); await page.waitForSelector('#loadWarn');
  ok((await page.innerText('#loadWarn [data-bad]')).includes(`${yr5}-EI-071`) && await page.locator('[data-open]').count() > 3, 'a case file with a missing date and a list of the wrong kind lands on the "could not be read" list, and the rest of the screen still works');
  await page.evaluate(async y => { const td = await typeDir('EI', +y, false); await td.removeEntry(`${y}-EI-071 ${y}-01-05 Doe J`, { recursive: true }); window.__ab = SCREENS.about; SCREENS.about = async () => { throw new Error('made up failure'); }; go('about'); }, yr5); await page.waitForSelector('#scrErr');
  ok((await page.innerText('#scrErr')).includes('could not be shown') && await page.locator('#errHome').count() === 1, 'a screen that fails shows a plain message and a way back, never an empty page');
  await page.evaluate(() => { SCREENS.about = window.__ab; }); await page.click('#errHome'); await page.waitForSelector('#new');
  for (let i = errors.length - 1; i >= 0; i--) if (errors[i].includes('made up failure')) errors.splice(i, 1);   // that one was on purpose
  // English typed while the screen is in Spanish is not tagged Spanish; Translate only touches the answers typed in Spanish
  await page.evaluate(inj => { DRAFT = { mode: 'new', type: 'EI', step: wizOf('EI').length - 1, files: [], sign: {}, data: { dateReported: inj, reporterName: 'Jane Doe', location: 'Main park', area: 'Carousel', empName: 'John Doe', jobTitle: 'Ride operator', injuryDate: inj, whatHappened: 'Tripped on a cable.', injuryDesc: 'Sprain', bodyPart: 'ankle', treatment: 'firstaid', seen: 'no', inpatientCare: 'no', workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no', recordable: 'no', category: 'injury', privacy: 'no' } }; LANG = 'es'; go('wizard'); }, inj); await page.waitForSelector('#sName');
  await page.fill('#sName', 'Jane Doe'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#v');
  const c88 = (await page.innerText('#app h2')).match(/\d{4}-EI-\d{3}/)[0]; await page.click('[data-lang="en"]'); await page.waitForTimeout(300);
  const es8 = await page.evaluate(async no => { const i = await findCase(no), was = i.lang + '/' + (i.esFields || []).length; i.lang = 'es'; i.esFields = ['whatHappened']; await saveIncident(i, [], true); self.Translator = { create: async () => ({ translate: async s => 'EN: ' + s }) }; go('incident', no); return was + '/' + i.rev; }, c88); await page.waitForSelector('#tr'); await page.click('#tr');
  await page.waitForFunction(() => document.querySelector('#toast') && !document.querySelector('#tr'));
  const tr8 = await page.evaluate(async no => { const i = await findCase(no); delete self.Translator; return Object.keys(i.translations).join() + '|' + i.translations.whatHappened; }, c88);
  ok(es8 === 'en/0/2' && tr8 === 'whatHappened|EN: Tripped on a cable.', `a report typed in English is saved as English even when the screen is in Spanish at signing, and Translate only touches the answers typed in Spanish (got ${es8}, ${tr8})`);
  await page.click('#h'); await page.waitForSelector('#new');

  // ---- Part 7: the clock moves forward five days; opening the folder brings open cases up to date ----
  await page.clock.setFixedTime(new Date(Date.now() + 5 * 864e5));
  const fut = await page.evaluate(() => today()), nOpen = await page.evaluate(() => refreshOpenLogs());
  const dump7 = await page.evaluate(DUMP), n7 = Object.keys(dump7).sort(), y7 = inj.slice(0, 4);
  const log7 = txt(dump7[n7.find(n => n.startsWith(y7) && /\/\d{4} Employee Injury Log\.xlsx$/.test(n))]), rep7 = dump7[n7.find(n => n.includes(`${y7}-EI-001`) && n.endsWith('Incident Report.html'))];
  ok(nOpen >= 1 && fut !== iso(0) && log7.includes(`Day counts are through ${fut}`) && rep7.includes(`data-through>${fut}<`), `open cases are recounted when the folder is opened: log and saved report now run through ${fut}`);

  // ---- Part 9: the demo says plainly that nothing is saved, and has a way out ----
  page = await browser.newPage({ viewport: { width: 1100, height: 900 } }); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('dialog', d => d.accept());
  await page.goto(`http://localhost:${port}/`); await page.waitForSelector('#demo'); await page.click('[data-lang="en"]'); await page.click('#demo'); await page.waitForSelector('#demoNote');
  ok((await page.innerText('#demoNote')).includes('Nothing here is saved') && await page.locator('#leaveDemo').count() === 1, 'the demo home screen says nothing is saved and offers a way out');
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="EI"]'); await page.waitForSelector('[data-f="area"]');
  await fill({ location: 'Front gate', area: 'Turnstile 1' }); await page.click('#nx');
  await fill({ empName: 'John Doe', jobTitle: 'Greeter' }); await page.click('#nx');
  await fill({ injuryDate: iso(0), activityBefore: 'Handing out park maps.', whatHappened: 'Rolled the right ankle on the curb.', injuryDesc: 'Sprain', bodyPart: 'ankle', nature: 'sprain', cause: 'slip' }); await page.click('#nx');
  await fill({ treatment: 'firstaid', seen: 'no', inpatientCare: 'no' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'no', restricted: 'no', loc: 'no', significant: 'no', amputation: 'no', eyeLoss: 'no', sharps: 'no', category: 'injury', privacy: 'no' });
  await fill({ recordable: 'no' }); await page.click('#nx'); await page.click('#nx'); await page.click('#nx'); await page.waitForSelector('#sName');
  await page.fill('#sName', 'Jane Doe'); await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#doneDemo');
  ok(await page.evaluate(() => localStorage.getItem('ii_reporter')) === null, 'a name typed in the demo is not remembered by the browser');
  const doneTxt = await page.innerText('#app');
  ok(doneTxt.includes('nothing was saved') && doneTxt.includes('disappears') && !doneTxt.includes('The incident folder was created'), 'after a report in the demo, the screen no longer says it was saved');
  await page.evaluate(() => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('leave-demo-' + Date.now(), { create: true }); });
  await page.click('#leaveDemo'); await page.waitForSelector('#b_name');
  ok(await page.evaluate(() => MODE === 'folder' && !(ROOT instanceof MemDir)) && await page.locator('#modeBadge .badge.warn').count() === 0, '"Leave the demo and pick my records folder" switches to a real folder');

  ok(errors.length === 0, 'no browser errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  // ---- Part 8: a time zone where the local date is not the UTC date ----
  const tz = new Date().getUTCHours() < 11 ? 'Pacific/Pago_Pago' : 'Pacific/Kiritimati';
  const ctx = await browser.newContext({ timezoneId: tz }), p8 = await ctx.newPage(); await p8.goto('file://' + FILE + '#test-opfs'); await p8.waitForSelector('#demo');
  ok(await p8.locator('#b_name').count() === 0, 'opening the file itself with the test address in the link still starts at the welcome screen');
  const st = await p8.evaluate(() => [nowStamp(), today(), new Date().toISOString(), stampText(nowStamp()), stampText('2026-03-10T12:00:00.000Z')]);
  ok(st[0].slice(0, 10) === st[1] && st[0].slice(0, 10) !== st[2].slice(0, 10) && !st[3].includes('UTC') && st[4].endsWith('UTC'), `in ${tz} a record is stamped with the local date ${st[1]}, not the UTC date ${st[2].slice(0, 10)}`);
  await ctx.close();
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})();
