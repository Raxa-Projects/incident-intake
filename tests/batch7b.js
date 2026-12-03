const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');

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
  } finally { await page.close(); }
};
