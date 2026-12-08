// Takes the README screenshots from the built in demo. All data shown is made up.
// Run: node tools/screenshots.js   (needs Node.js and Playwright)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FILE = path.resolve(__dirname, '..', 'incident-intake.html');
const OUT = path.resolve(__dirname, '..', 'assets'); fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1120, height: 760 }, deviceScaleFactor: 2 });
  page.on('dialog', d => d.accept());   // leaving a half filled form asks first; the answers here are throwaway
  const shot = async (name, fullPage) => { await page.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.style.display = 'none'; });   // no passing message in the pictures
    return page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: !!fullPage }); };
  const fill = async o => { for (const [k, v] of Object.entries(o)) { const el = page.locator(`[data-f="${k}"]`).first(); const tag = await el.evaluate(e => e.tagName + ':' + (e.type || ''));
    if (tag.startsWith('SELECT')) await el.selectOption(v); else if (tag.endsWith(':radio')) await page.check(`[data-f="${k}"][value="${v}"]`); else if (tag.endsWith(':checkbox')) await el.check(); else await el.fill(v); } };
  const top = () => page.evaluate(() => window.scrollTo(0, 0));

  await page.goto('file://' + FILE);
  await page.click('#demo'); await page.waitForSelector('[data-open]');
  await shot('home');

  // OSHA 300 equivalent, built from the sample incidents
  await page.click('#logs'); await page.click('#f300'); await page.waitForSelector('.formdoc');
  // the 300 is wider than the screen column, so for this one picture the column is let out to show all 18 columns
  await page.setViewportSize({ width: 1640, height: 760 });
  const fits = await page.evaluate(() => { const st = document.createElement('style'); st.id = 'shotWide'; st.textContent = 'main{max-width:none}'; document.head.appendChild(st); const f = document.querySelector('.formdoc'); return f.scrollWidth <= f.clientWidth; });
  if (!fits) throw new Error('the form 300 picture would be cut off');
  await shot('form300', true);
  await page.evaluate(() => document.querySelector('#shotWide').remove()); await page.setViewportSize({ width: 1120, height: 760 });
  await page.click('#b'); await page.click('#homeLink'); await page.waitForSelector('#new');

  // Employee injury: stop on the outcome step, where the tool suggests and the owner decides
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="EI"]'); await page.waitForSelector('[data-f="area"]');
  await fill({ location: 'Main park', area: 'Carousel platform' }); await page.click('#nx');
  await fill({ empName: 'John Doe', jobTitle: 'Ride operator', empStreet: '123 Main Street', empCity: 'Anytown', empState: 'XX', empZip: '00000', dob: '1988-01-01', hireDate: '2020-01-06', sex: 'male' }); await page.click('#nx');
  await fill({ injuryDate: '2026-11-18', timeBegan: '07:00', timeEvent: '09:30', activityBefore: 'Helping guests step off the carousel.', whatHappened: 'Slipped stepping down from the carousel platform and landed on the right wrist.', injuryDesc: 'Fracture', bodyPart: 'wrist', side: 'right', object: 'platform floor', nature: 'fracture', cause: 'slip' });
  await top(); await shot('wizard');
  await page.click('#nx');
  await fill({ treatment: 'medical' }); await fill({ seen: 'yes' }); await fill({ physician: 'Dr. C. Example', facility: 'Example Hospital (made up)', er: 'yes', inpatient: 'yes' }); await fill({ inpatientCare: 'yes' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'yes' }); await fill({ firstDayAway: '2026-11-19', restricted: 'no', loc: 'no', significant: 'yes', amputation: 'no', eyeLoss: 'no', sharps: 'no', privacy: 'no', recordable: 'yes' });
  await top(); await shot('outcome', true);

  // Same step in Spanish
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.body.innerText.includes('24 horas'));
  await top(); await shot('spanish');
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.body.innerText.includes('24 hours'));

  // Vehicle accident: other parties step
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="VA"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Parking lot' }); await page.click('#nx');
  await fill({ incidentDate: '2026-11-20', incidentTime: '15:20', accidentPlace: 'Main Street and 2nd Street, Anytown', weather: 'rain', road: 'wet', light: 'day', whatHappened: 'Our shuttle van was struck from behind while stopped at a light.' }); await page.click('#nx');
  await fill({ driverName: 'John Smith', driverIsEmployee: 'yes', onBusiness: 'yes', vehOwner: 'company', vehYear: '2020', vehMake: 'Example', vehModel: 'Shuttle Van', vehPlate: '0TST000 XX', vehUnit: '7', drivable: 'no' }); await fill({ towedTo: 'Example Tow, 555-0188' }); await page.click('#nx');
  await fill({ otherInvolved: 'yes' });
  await page.fill('#f_otherParties0_name', 'John Q. Public'); await page.selectOption('#f_otherParties0_role', 'driver'); await page.fill('#f_otherParties0_insurer', 'Example Mutual (made up)'); await page.fill('#f_otherParties0_policy', 'EX-000000');
  await top(); await shot('vehicle', true);

  // Property damage or loss: the what happened step, with a theft
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="PD"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Main park', area: 'Maintenance shed' }); await page.click('#nx');
  await fill({ propType: 'equipment', ownership: 'leased' }); await fill({ ownerInfo: 'Example Rentals (made up), 555-0177', propDesc: 'One portable generator, serial EX-0001.' }); await page.click('#nx');
  await fill({ incidentDate: '2026-11-23', dateEstimated: 1, timeUnknown: 1, cause: 'theft' });
  await fill({ forcedEntry: 'yes', whatHappened: 'The generator was missing from the maintenance shed when the crew arrived. The padlock was cut.', foundBy: 'Jane Doe', foundDate: '2026-11-23', foundTime: '06:50', lastGood: 'The evening before at lock up, about 5:30 PM' });
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await top(); await shot('property', true);

  // Non-employee injury: the conditions step, with a guest who slipped at a ride exit
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.waitForSelector('[data-type]'); await page.click('[data-type="TP"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ location: 'Main park', area: 'Water ride exit walkway' }); await page.click('#nx');
  await fill({ personName: 'Jane Q. Public', personType: 'customer', personPhone: '555-0122' }); await page.click('#nx');
  await fill({ incidentDate: '2026-11-24', incidentTime: '10:40', activity: 'Walking off the water ride toward the exit.', whatHappened: 'The guest slipped on the wet walkway at the ride exit and landed on the right knee.' }); await page.click('#nx');
  await fill({ surface: 'wet', lighting: 'good', surfaceDetail: 'Concrete walkway, wet from ride splash. A wet floor sign was out.', outdoors: 'yes' }); await fill({ weather: 'clear', warnings: 'yes', footwear: 'Flip flops' });
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await top(); await shot('visitor', true);

  // README banner, built from tools/banner.html and the wizard screenshot
  const b = await browser.newPage({ viewport: { width: 1280, height: 440 }, deviceScaleFactor: 2 });
  await b.goto('file://' + path.resolve(__dirname, 'banner.html'));
  await b.screenshot({ path: path.join(OUT, 'banner.png'), omitBackground: true });

  await browser.close();
  console.log(fs.readdirSync(OUT).join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
