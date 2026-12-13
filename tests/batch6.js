const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const checks = {};
async function demo(page) {
  await page.click('#demo');
  await page.waitForSelector('#new');
}

checks["2M8"] = async page => {
  await demo(page); await page.click('#logs');
  for (const [lang, days, hours] of [['en','7 calendar days','4 business hours'],['es','7 días calendario','4 horas hábiles']]) {
    await page.click('[data-lang="'+lang+'"]'); await page.waitForFunction(lang => LANG === lang,lang); await page.evaluate(() => RENDERING);
    const note = page.locator('#recordAccess');
    assert.match(await note.innerText(), new RegExp(days)); assert.match(await note.innerText(), new RegExp(hours));
    assert.equal(await note.locator('a[href$="1904.35"][target="_blank"]').count(),4);
    assert.equal(await note.locator('a[href$="1904.40"]').count(),1);
    assert.doesNotMatch(await page.locator('#filesNote').innerText(), /anything you hand over|revise 29 CFR/);
  }
  const [download] = await Promise.all([page.waitForEvent('download'),page.click('#only300')]);
  assert.match(download.suggestedFilename(), /\d{4} OSHA 300 Log only\.xlsx$/);
  const book = fs.readFileSync(await download.path()).toString('utf8');
  assert.equal((book.match(/<sheet name="/g)||[]).length,1);
  for (const text of ['OSHA 300','(A) Case no.','(M6)','Privacy case']) assert.ok(book.includes(text),text);
  assert.doesNotMatch(book,/Jane Roe|Claim number|<f[ >]/);
};

checks["2M9"] = async page => {
  await demo(page);
  for (const lang of ['en','es']) {
    await page.evaluate(async lang=>{LANG=lang;go('setup');await RENDERING},lang);
    assert.match(await page.locator('#app').innerText(),/Self-employed owners|cuenta propia/);
    assert.doesNotMatch(await page.locator('#app').innerText(),/Count everyone on the payroll|Cuente a todos los que están en la nómina/);
    for(const n of ['10.9','-3']){await page.fill('#peak',n);await page.click('#save');assert.ok(await page.locator('#peakError').isVisible());}
    for(const n of ['10','11']){await page.fill('#peak',n);await page.click('#save');await page.click('#logs');assert.equal(await page.locator('#exNote').getAttribute('data-ex'),n==='10'?'small':'big');await page.evaluate(async()=>{go('setup');await RENDERING});}
  }
};

async function language(page, lang) {
  await page.click('[data-lang="' + lang + '"]');
  await page.evaluate(() => RENDERING);
}

checks['2M10'] = async page => {
  await demo(page); await page.click('#logs');
  for (const lang of ['en','es']) {
    await language(page, lang);
    for (const [state, expected] of [['CA',true],['california',true],[' C.A. ',true],['Puerto Rico',true],['Calif',false],['TX',false]]) {
      const banners = await page.evaluate(async state => {
        SETTINGS.business.state = state; await render();
        return [{ death:'yes' },{ amputation:'yes' },{ death:'yes', eyeLoss:'yes' }].map(d => {
          const box = document.createElement('div'); box.innerHTML = bannersHtml(d);
          return !!box.querySelector('[data-sev] > .statePlan strong a[href="https://www.osha.gov/stateplans"]');
        });
      },state);
      assert.deepEqual(banners,[expected,expected,expected]);
      assert.equal(await page.locator('.statePlan strong a[target="_blank"]').count(), Number(expected));
      if (expected) assert.match(await page.innerText('.statePlan'), lang === 'en' ? /Your state runs its own OSHA plan/ : /Su estado administra su propio plan de OSHA/);
    }
  }
};

checks['2M11'] = async page => {
  await demo(page);
  for (const lang of ['en','es']) {
    await language(page, lang);
    const id = await page.evaluate(async () => {
      const inc = (await loadYear(YEAR,'EI')).find(i => i.data.recordable === 'yes');
      inc.data.injuryDate = '2025-01-01'; await saveIncident(inc); go('update',inc.caseNo); await RENDERING;
      return inc.caseNo;
    });
    assert.equal(await page.locator('#app input[type=radio]:checked').count(), 0);
    assert.match(await page.evaluate(() => L(H.amput)), lang === 'en' ? /medical amputation/ : /amputación médica/);
    await page.selectOption('#us','full');
    const alert = page.locator('#updateAlerts [data-sev]');
    const assertAlert = async (severity, timing) => {
      await page.evaluate(() => RENDERING);
      assert.equal(await alert.getAttribute('data-sev', { timeout: 2000 }), severity);
      const visible = await alert.innerText();
      assert.match(visible, timing);
      assert.match(visible, /1-800-321-OSHA \(6742\)/);
      assert.doesNotMatch(visible, /does not need a call|no requiere una llamada/);
    };
    const withinDay = lang === 'en' ? /within 24 hours of the work incident/ : /24 horas posteriores al incidente de trabajo/;
    const withinMonth = lang === 'en' ? /within 30 days of the work incident/ : /30 días posteriores al incidente de trabajo/;
    for (const event of ['uAdmission','uAmputation','uEyeLoss']) {
      // The work status can start days after an event, or still be blank.
      await page.fill('#ue','2025-01-04');
      await page.check('[data-f="'+event+'"][value=yes]');
      await assertAlert('sev24', withinDay);
      await page.fill('#ue','');
      await assertAlert('sev24', withinDay);
      await page.fill('#ue','2025-01-02');
      await assertAlert('sev24', withinDay);
      await page.check('[data-f="'+event+'"][value=no]');
      await page.evaluate(() => RENDERING);
      assert.equal(await alert.count(), 0);
    }
    await page.fill('#ue','2025-02-01');
    await page.selectOption('#us','deceased');
    await assertAlert('sev8', withinMonth);
    await page.check('[data-f="uEyeLoss"][value=yes]');
    await assertAlert('sev8 sev24', withinDay);
    assert.match(await alert.innerText(), withinMonth);
    assert.equal(await alert.locator('details').count(), 1);
    await page.fill('#ub','Sarah Smith');
    await page.click('#s'); await page.waitForSelector('#u');
    const values = await page.evaluate(async id => {
      const inc = await findCase(id), u = inc.updates.at(-1);
      return [u.uAdmission,u.uAmputation,u.uEyeLoss, historyHtml(inc).includes(t('uEyeLoss'))];
    },id);
    assert.deepEqual(values,['no','no','yes',true]);
  }
};

checks['2M12'] = async page => {
  for (const lang of ['en','es']) {
    await language(page,lang);
    const note = await page.evaluate(() => {
      const box = document.createElement('div'); box.innerHTML = helpHtml(H.work);
      return {text:box.textContent, urls:[...box.querySelectorAll('a[target="_blank"]')].map(a => a.href)};
    });
    assert.match(note.text,lang === 'en' ? /solely outside work.*mental illness/ : /exclusivamente ajena al trabajo.*enfermedad mental/);
    assert.doesNotMatch(note.text,/carrier|broker|aseguradora|corredor/i);
    assert.deepEqual(note.urls,['https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5','https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5','https://www.osha.gov/recordkeeping']);
  }
  assert.ok(fs.readFileSync(path.join(root,'docs/FLOWCHARTS.md'),'utf8').includes("No suggestion. Check OSHA's rule, 29 CFR 1904.5"));
};

checks['2M20'] = async page => {
  await demo(page); await page.click('#logs');
  for (const lang of ['en','es']) {
    await language(page,lang);
    const note = page.locator('#exNote');
    assert.match(await note.innerText(),lang === 'en' ? /6 digit code/ : /código de 6 dígitos/);
    assert.doesNotMatch(await note.innerText(),/Check your NAICS code|Compare su código NAICS/);
    assert.equal(await note.locator('a[href="https://www.census.gov/naics/"][target="_blank"]').count(),1);
    const list = note.locator('a[href="https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904SubpartBAppA"][target="_blank"]');
    assert.equal(await list.innerText(), lang === 'en' ? "OSHA's list of partly exempt industries" : 'la lista de OSHA de industrias parcialmente exentas');
  }
};

checks['m10'] = async page => {
  await demo(page);
  for (const lang of ['en','es']) {
    await language(page,lang);
    await page.evaluate(async () => {
      const inc = (await loadYear(YEAR,'EI'))[0];
      DRAFT = {mode:'new',type:'EI',step:wizOf('EI').indexOf('outcome'),data:{...inc.data},files:[],sign:{}};
      go('wizard'); await RENDERING;
    });
    const scope = await page.innerText('#sug');
    assert.match(scope,lang === 'en' ? /new case.*same type.*same part.*not fully recovered/ : /caso nuevo.*mismo tipo.*misma parte.*recuperado por completo/);
    assert.ok(scope.includes('29 CFR 1904.6'));
  }
};

checks['m12'] = async page => {
  await demo(page); await page.click('#logs');
  for (const lang of ['en','es']) {
    await language(page,lang);
    const note = page.locator('#yeNote'), lines = await note.locator('p').allTextContents();
    assert.equal(lines.length,3);
    assert.match(lines[0],lang === 'en' ? /where notices to employees.*no cases/ : /avisos para los empleados.*no hubo casos/);
    assert.equal(lines[1],lang === 'en' ? 'Keep these records for 5 years after the year ends.' : 'Conserve estos registros durante 5 años después de terminar el año.');
    assert.match(lines[2],lang === 'en' ? /March 2.*250.*20 to 249.*100.*300 and 301/ : /2 de marzo.*250.*20 y 249.*100.*300 y del 301/);
    assert.doesNotMatch(lines[2],/check whether that applies to you|verifique si eso le aplica/);
    assert.deepEqual(await note.locator('a[target="_blank"]').evaluateAll(a=>a.map(el=>el.href)),['https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.32','https://www.osha.gov/injuryreporting','https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.41']);
  }
};

checks['m11b'] = async page => {
  await demo(page);
  const cases = await page.evaluate(async () => {
    const base = (await loadYear(YEAR,'EI'))[0], ids = [];
    const now = today(), tomorrow = new Date((dayNum(now)+1)*864e5).toISOString().slice(0,10);
    for (const [kind,viaUpdate] of [['away',false],['restricted',false],['away',true],['restricted',true]]) {
      const inc = {type:'EI',year:YEAR,lang:'en',data:{...base.data,injuryDate:now,daysAway:'no',restricted:'no',recordable:'yes'},updates:[]};
      if (viaUpdate) inc.updates.push({status:kind,effective:now,date:now});
      else if (kind === 'away') Object.assign(inc.data,{daysAway:'yes',firstDayAway:tomorrow});
      else Object.assign(inc.data,{restricted:'yes',restrictStart:tomorrow});
      await saveIncident(inc); ids.push([inc.caseNo,classify(inc),countDays(inc).away,countDays(inc).restr]);
    }
    const past = {data:{recordable:'yes',injuryDate:'2025-02-01',daysAway:'yes',firstDayAway:'2025-02-01'},updates:[{status:'full',effective:'2025-02-02'}]};
    return {ids,past:[classify(past),countDays(past).pendingDays],fields:['firstDayAway','restrictStart'].map(k=>dateError(k,tomorrow,now))};
  });
  assert.deepEqual(cases.ids.map(row=>row.slice(1)),[['H',0,0],['I',0,0],['H',0,0],['I',0,0]]);
  assert.deepEqual(cases.past,['J','']); assert.deepEqual(cases.fields,['','']);
  for (const lang of ['en','es']) {
    await language(page,lang);
    const label = lang === 'en' ? 'Days not counted yet' : 'Aún no se han contado los días';
    await page.evaluate(async()=>{go('home');await RENDERING;});
    const row = page.locator('tr').filter({has:page.locator('[data-open="'+cases.ids[0][0]+'"]')});
    assert.ok((await row.innerText()).includes(label)); await row.locator('button').click();
    await page.waitForSelector('#u'); assert.ok((await page.innerText('#app')).includes(label));
  }
};

checks['2M21'] = async page => {
  const generated = await page.evaluate(() => sourcesMarkdown());
  assert.equal(generated, fs.readFileSync(path.join(root,'docs/SOURCES.md'),'utf8'));
  assert.match(generated,/Reporter's title \| General industry practice/);
  assert.match(generated,/Reporter's phone \| General industry practice/);
  for (const marker of ['Next steps','Photo checklist:','Year-end electronic filing of OSHA forms','https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.41']) assert.ok(generated.includes(marker));
  assert.doesNotMatch(generated,/\| (?:Vehicles|Police report|Other party insurance|Description of the incident) \|\n|\{rule5\}|\{osha\}/);
  assert.ok(fs.readFileSync(path.join(root,'README.md'),'utf8').includes('The rest are marked general industry practice.'));
};

checks['2M21 source statement'] = async page => {
  const generated = await page.evaluate(() => sourcesMarkdown());
  assert.ok(generated.startsWith('# Sources\n\n'));
  const statement = generated.split('\n## Statement\n')[1]?.split('\n## ')[0];
  assert.ok(statement?.includes('No employer or client data, forms, screenshots, field lists, procedures, or proprietary material was used.'));
  assert.match(generated, /^## Public sources consulted$/m);
};

checks['2M22'] = async page => {
  const docs = ['README.md',...fs.readdirSync(path.join(root,'docs')).filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)];
  for (const file of docs) assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/outside review|\b(?:2[MB]\d+|[MmBY]\d+b?)\b|drawn signature/i,file);
  const log = fs.readFileSync(path.join(root,'docs/BUILD-LOG.md'),'utf8');
  for (const n of [5,6]) assert.ok(log.includes('| 2026-12-02 | Batch '+n+' | AI coding assistant |'));
  const readme = fs.readFileSync(path.join(root,'README.md'),'utf8');
  assert.ok(readme.includes('Two rounds of review by AI reviewers'));
  assert.match(readme,/works.offline/i);
  const requests = [];
  page.on('request', request => { if (/^https?:/i.test(request.url())) requests.push(request.url()); });
  await page.reload(); await demo(page); await page.click('#logs'); await page.waitForSelector('#only300');
  assert.deepEqual(requests,[]);
};

checks['Y1'] = async page => {
  for (const file of ['README.md','incident-intake.html',...fs.readdirSync(path.join(root,'docs')).filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)]) {
    assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/\b(?:Claude|Anthropic|Codex|OpenAI|ChatGPT)\b/i,file);
  }
  await demo(page); await page.click('#logs');
  for (const lang of ['en','es']) {
    await language(page,lang);
    assert.equal(await page.innerText('[data-dl="EI"]'),lang === 'en' ? 'Download a copy of the Excel log' : 'Descargar una copia del registro de Excel');
  }
};

// Checks

module.exports = async function batch6(browser, ok) {
  for (const [id, check] of Object.entries(checks)) {
    const page = await browser.newPage();
    try {
      await page.goto(pathToFileURL(path.join(root, 'incident-intake.html')).href);
      await page.waitForSelector('#demo');
      await check(page);
      ok(true, id);
    } catch (error) { ok(false, id + ' ' + error.message); }
    finally { await page.close(); }
  }
};
