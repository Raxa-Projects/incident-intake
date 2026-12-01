// Takes the README screenshots from the built in demo. All data shown is made up.
// Run: node tools/screenshots.js   (needs Node.js and Playwright)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const FILE = path.resolve(__dirname, '..', 'incident-intake.html');
const OUT = path.resolve(__dirname, '..', 'assets'); fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1120, height: 760 }, deviceScaleFactor: 2 });
  const shot = (name, fullPage) => page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: !!fullPage });
  const fill = async o => { for (const [k, v] of Object.entries(o)) { const el = page.locator(`[data-f="${k}"]`).first(); const tag = await el.evaluate(e => e.tagName + ':' + (e.type || ''));
    if (tag.startsWith('SELECT')) await el.selectOption(v); else if (tag.endsWith(':radio')) await page.check(`[data-f="${k}"][value="${v}"]`); else if (tag.endsWith(':checkbox')) await el.check(); else await el.fill(v); } };
  const top = () => page.evaluate(() => window.scrollTo(0, 0));

  await page.goto('file://' + FILE);
  await page.click('#demo'); await page.waitForSelector('[data-open]');
  await shot('home');

  // OSHA 300 equivalent, built from the sample incidents
  await page.click('#logs'); await page.click('#f300'); await page.waitForSelector('.formdoc');
  await shot('form300', true);
  await page.click('#b'); await page.click('#homeLink'); await page.waitForSelector('#new');

  // Employee injury: stop on the outcome step, where the tool suggests and the owner decides
  await page.click('#new'); await page.click('[data-type="EI"]'); await page.waitForSelector('[data-f="reporterName"]');
  await fill({ reporterName: 'Morgan Ellis', reporterTitle: 'Shop manager', reporterPhone: '555-0101', location: 'Main warehouse', area: 'Aisle 3' }); await page.click('#nx');
  await fill({ empName: 'Jordan Reyes', jobTitle: 'Forklift operator', empStreet: '56 Sample Lane', empCity: 'Springfield', empState: 'CA', empZip: '90000', dob: '1988-02-02', hireDate: '2020-01-06', sex: 'male' }); await page.click('#nx');
  await fill({ injuryDate: '2026-11-18', timeBegan: '07:00', timeEvent: '09:30', activityBefore: 'Lowering a pallet with the forklift.', whatHappened: 'Slipped stepping down from the forklift and landed on the right wrist.', injuryDesc: 'Fracture', bodyPart: 'wrist', side: 'right', object: 'concrete floor', nature: 'fracture', cause: 'slip' });
  await top(); await shot('wizard');
  await page.click('#nx');
  await fill({ treatment: 'medical' }); await fill({ physician: 'Dr. C. Example', facility: 'Example Hospital', er: 'yes', inpatient: 'yes' }); await fill({ inpatientCare: 'yes' }); await page.click('#nx');
  await fill({ workRelated: 'yes', death: 'no', daysAway: 'yes' }); await fill({ firstDayAway: '2026-11-19', restricted: 'no', loc: 'no', significant: 'yes', amputation: 'no', eyeLoss: 'no', privacy: 'no' });
  await top(); await shot('outcome', true);

  // Same step in Spanish
  await page.click('[data-lang="es"]'); await page.waitForFunction(() => document.body.innerText.includes('24 horas'));
  await top(); await shot('spanish');
  await page.click('[data-lang="en"]'); await page.waitForFunction(() => document.body.innerText.includes('24 hours'));

  // Vehicle accident: other parties step
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.click('[data-type="VA"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ reporterName: 'Morgan Ellis', reporterTitle: 'Shop manager', reporterPhone: '555-0101', location: 'Delivery route' }); await page.click('#nx');
  await fill({ incidentDate: '2026-11-20', incidentTime: '15:20', accidentPlace: 'Example Ave and 2nd Street, Springfield, CA', weather: 'rain', road: 'wet', light: 'day', whatHappened: 'Our truck was struck from behind while stopped at a light.' }); await page.click('#nx');
  await fill({ driverName: 'Dana Whitfield', driverIsEmployee: 'yes', onBusiness: 'yes', vehOwner: 'company', vehYear: '2020', vehMake: 'Example', vehModel: 'Box Truck', vehPlate: '0TST000 CA', vehUnit: '7', drivable: 'no' }); await fill({ towedTo: 'Example Tow, 555-0188' }); await page.click('#nx');
  await fill({ otherInvolved: 'yes' });
  await page.fill('#f_otherParties0_name', 'Pat Sample'); await page.selectOption('#f_otherParties0_role', 'driver'); await page.fill('#f_otherParties0_insurer', 'Example Mutual (made up)'); await page.fill('#f_otherParties0_policy', 'EX-000001');
  await top(); await shot('vehicle', true);

  // Property damage or loss: the what happened step, with a theft
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.click('[data-type="PD"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ reporterName: 'Morgan Ellis', reporterTitle: 'Shop manager', reporterPhone: '555-0101', location: 'Main warehouse', area: 'Tool crib' }); await page.click('#nx');
  await fill({ propType: 'equipment', ownership: 'leased' }); await fill({ ownerInfo: 'Example Rentals (made up), 555-0177', propDesc: 'One portable generator, serial EX-0001.' }); await page.click('#nx');
  await fill({ incidentDate: '2026-11-23', dateEstimated: 1, timeUnknown: 1, cause: 'theft' });
  await fill({ forcedEntry: 'yes', whatHappened: 'The generator was missing from the tool crib when the crew arrived. The padlock was cut.', foundBy: 'Morgan Ellis', foundDate: '2026-11-23', foundTime: '06:50', lastGood: 'The evening before at lock up, about 5:30 PM' });
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await top(); await shot('property', true);

  // Non-employee injury: the conditions step, with a customer who slipped at the entrance
  await page.click('#homeLink'); await page.waitForSelector('#new');
  await page.click('#new'); await page.click('[data-type="TP"]'); await page.waitForSelector('[data-f="location"]');
  await fill({ reporterName: 'Morgan Ellis', reporterTitle: 'Shop manager', reporterPhone: '555-0101', location: 'Front office', area: 'Front entrance, just inside the door' }); await page.click('#nx');
  await fill({ personName: 'Jamie Flores', personType: 'customer', personPhone: '555-0122' }); await page.click('#nx');
  await fill({ incidentDate: '2026-11-24', incidentTime: '10:40', activity: 'Walking in from the parking lot.', whatHappened: 'The customer slipped on the tile just inside the front door and landed on the right knee.' }); await page.click('#nx');
  await fill({ surface: 'wet', lighting: 'good', surfaceDetail: 'Tile floor, wet from rain tracked in. The entrance mat was in place.', outdoors: 'no', warnings: 'yes', footwear: 'Flat sandals' });
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await top(); await shot('visitor', true);

  // README banner, built from tools/banner.html and the wizard screenshot
  const b = await browser.newPage({ viewport: { width: 1280, height: 440 }, deviceScaleFactor: 2 });
  await b.goto('file://' + path.resolve(__dirname, 'banner.html'));
  await b.screenshot({ path: path.join(OUT, 'banner.png'), omitBackground: true });

  await browser.close();
  console.log(fs.readdirSync(OUT).join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
