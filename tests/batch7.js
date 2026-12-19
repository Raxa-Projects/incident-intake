const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const checks = {};

async function show(page, name, arg) {
  await page.evaluate(async ([name, arg]) => { go(name, arg); await RENDERING; }, [name, arg]);
}

async function language(page, lang) {
  await page.click('[data-lang="' + lang + '"]');
  await page.evaluate(() => RENDERING);
}

async function example(page, type = 'EI') {
  return page.evaluate(async type => (await loadYear(YEAR, type))[0], type);
}

checks['2M14'] = async page => {
  const sample = await example(page);
  await page.evaluate(async id => { const i = await findCase(id); delete i.data.carrierDate; await saveIncident(i); }, sample.caseNo);
  await show(page, 'home');
  const row = page.locator('tr').filter({ has:page.locator('[data-open="'+sample.caseNo+'"]') });
  assert.match(await row.innerText(), /To do/);
  await show(page, 'incident', sample.caseNo);
  assert.ok(await page.locator('#carrierTodo').isVisible());
  await language(page, 'es');
  assert.match(await page.innerText('#carrierTodo'), /Pendiente/);
  await page.locator('details').filter({has:page.locator('#carrierForm')}).locator('summary').click();
  await page.fill('#f_carrierDate', sample.data.dateReported);
  await page.fill('#f_claimNo', 'CLM-000004');
  await page.fill('#f_carrierBy', 'John Smith');
  await page.click('#carrierForm button');
  await page.waitForSelector('#carrierTodo', {state:'detached'});
  const record = await page.evaluate(id => findCase(id), sample.caseNo);
  assert.equal(record.data.claimNo, 'CLM-000004');
  assert.equal(record.data.carrierDate, sample.data.dateReported);
  assert.equal(record.amendments.at(-1).by, 'John Smith');
  assert.equal(record.amendments.at(-1).reason, 'Se agregaron los datos del reporte a la aseguradora');
  await show(page, 'home');
  assert.doesNotMatch(await row.innerText(), /Pendiente/);
};

checks['2M15'] = async page => {
  const sample = await example(page);
  const results = await page.evaluate(async id => {
    const inc = await findCase(id);
    Object.assign(inc.data, {er:'unknown', treatment:'unknown', significant:'unknown', daysAway:'no', restricted:'no'});
    inc.updates = [];
    const result = [suggestion(inc.data), suggestion({...inc.data, daysAway:'yes'}), suggestion({workRelated:'yes', treatment:'firstaid'})];
    await saveIncident(inc);
    return [...result, form301(inc), await buildWorkbook(YEAR,[inc]).text(), reportDoc(inc,'es')];
  }, sample.caseNo);
  assert.deepEqual(results.slice(0,3), ['unknown','yes','no']);
  assert.match(results[3], /Not known yet/);
  assert.match(results[4], /Not known yet/);
  assert.match(results[5], /Aún no se sabe/);
  for (const [lang, flag] of [['en','Answers to finish'],['es','Respuestas pendientes']]) {
    await language(page,lang);
    for (const screen of ['home','incident']) {
      await show(page,screen,sample.caseNo);
      assert.ok((await page.innerText('#app')).includes(flag));
    }
  }
};

checks['2M16'] = async page => {
  const sample = await example(page);
  for (const lang of ['en','es']) {
    await language(page,lang);
    const verify = async id => {
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
      assert.equal(await page.locator('#'+id).getAttribute('aria-invalid'), 'true');
      assert.equal(await page.innerText('#'+id+'Required'), lang === 'en' ? 'Required' : 'Obligatorio');
      assert.ok(await page.locator('#'+id).evaluate(el => {const r=el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight;}));
    };
    await show(page,'setup');
    await page.uncheck('#acc'); await page.click('#save'); await verify('acc');
    await show(page,'update',sample.caseNo);
    await page.click('#s'); await verify('us');
    await page.evaluate(async data => {await startDraft('EI'); Object.assign(DRAFT.data,data); DRAFT.step=wizOf('EI').indexOf('sign'); await render();},sample.data);
    await page.click('#nx'); await verify('sCert');
    await page.evaluate(async () => {await dropDraft(); DRAFT=null;});
  }
};

checks['2M17'] = async page => {
  const sample = await example(page);
  await show(page,'update',sample.caseNo);
  for (const [lang,light,last] of [['en','light duty','within 8 hours'],['es','trabajo liviano','8 horas']]) {
    await language(page,lang);
    assert.ok((await page.innerText('#us')).includes(light));
    const help = await page.locator('label[for="us"] [role="note"]').textContent();
    assert.equal(help.split('\n').length,7);
    assert.ok(help.includes(last));
  }
  const forms = await page.evaluate(async () => {const list=await loadYear(YEAR,'EI');return [form300(YEAR,list), form300A(YEAR,list)];});
  for (const form of forms) assert.doesNotMatch(form, /light duty|trabajo liviano/i);
};

checks['2M18'] = async page => {
  const sample = await example(page);
  await language(page,'es');
  const leftovers = /Person who made the decision|New work status|First aid only|Full name|Days away from work|Emergency room|The tool never|A case is suggested|Information about the employee|antes de enviar/;
  await show(page,'about');
  assert.doesNotMatch(await page.innerText('#app'),leftovers);
  await show(page,'home'); assert.doesNotMatch(await page.innerText('#app'),leftovers);
  await page.evaluate(async data => {
    await startDraft('EI'); Object.assign(DRAFT.data, data); await render();
  }, { ...sample.data, clinicVisit: 'yes' });
  for (let step = 0; step < await page.evaluate(() => wizOf('EI').length - 1); step++) {
    if (await page.locator('#f_whatHappened').count()) await page.fill('#f_whatHappened','Se cortó la mano con el pestillo.');
    assert.doesNotMatch(await page.innerText('#app'),leftovers);
    await page.click('#nx'); await page.evaluate(() => RENDERING);
  }
  await language(page,'en'); await page.check('#sCert'); await page.click('#nx'); await page.click('#v'); await page.waitForSelector('#a');
  const id = await page.evaluate(() => VIEW.arg);
  const stored = await page.evaluate(async id => {const i=await findCase(id);return [i.data.fieldLang.whatHappened,spanishAnswers(i),answerLanguage({lang:'es',data:{}},{},'whatHappened')];},id);
  assert.deepEqual(stored,['es',true,'es']);
  assert.match(await page.innerText('#app'),/Entered in Spanish/);
  await language(page,'es');
  for (const [name,arg] of [['incident',id],['form',{kind:'301',caseNo:id}],['logs'],['home']]) {
    await show(page,name,arg);
    assert.doesNotMatch(await page.innerText('#app'),leftovers);
  }
};

checks['2M19'] = async page => {
  for (const type of ['EI','VA','PD','TP']) {
    const result = await page.evaluate(async type => {
      const [inc] = await loadYear(YEAR,type);
      const inspect = lang => {
        const doc = new DOMParser().parseFromString(reportDoc(inc,lang),'text/html');
        return [doc.querySelector('thead').textContent,doc.body.textContent];
      };
      return {en:inspect('en'),es:inspect('es'),name:SETTINGS.business.name,book:await buildLog(YEAR,type,[inc]).text()};
    },type);
    assert.ok(result.en[0].includes(result.name));
    assert.match(result.en[0], /Confidential/);
    assert.match(result.es[0], /Confidencial/);
    assert.match(result.en[1], /As first reported on \d{4}/); assert.match(result.en[1], /As of \d{4}/);
    assert.match(result.es[1], /Según el informe inicial del/);
    assert.ok(result.book.includes(result.name));
  }
  // An older, already amended case must keep its original values after the next amendment.
  const legacy=await page.evaluate(async () => {
    const [inc]=await loadYear(YEAR,'VA'); delete inc.firstReported;
    inc.data.area='Corrected gate';
    inc.amendments=[{at:nowStamp(),by:'Sarah Smith',reason:'Corrected location and party',changes:[
      {field:'area',from:'Original gate',to:'Corrected gate'},
      {field:'otherParties',from:'Original passenger',to:'Changed passenger'}]}];
    await saveIncident(inc); return inc.caseNo;
  });
  await show(page,'incident',legacy);
  await page.locator('details').filter({has:page.locator('#carrierForm')}).locator('summary').click();
  await page.fill('#f_claimNo','CLM-000004');await page.fill('#f_carrierBy','Sarah Smith');await page.click('#carrierForm button');
  await page.waitForFunction(async id => (await findCase(id)).amendments.length===2,legacy);
  const original=await page.evaluate(async id=>firstReportHtml(await findCase(id),'en'),legacy);
  assert.match(original,/Original passenger/);assert.doesNotMatch(original,/Changed passenger/);
};

checks['m3'] = async page => {
  const sample = await example(page);
  await page.evaluate(async data => {
    await startDraft('EI'); Object.assign(DRAFT.data,data); DRAFT.step=wizOf('EI').indexOf('sign'); await render();
  },sample.data);
  await page.check('#sCert'); await page.click('#nx'); await page.waitForSelector('#doneDemo');
  assert.deepEqual(await page.evaluate(() => ['ii_reporter','ii_reporterTitle','ii_reporterPhone','ii_location'].map(key=>store.get(key))),[null,null,null,null]);
  await page.evaluate(async () => { await enterRoot(new MemDir('Example'), 'folder'); });
  await page.waitForSelector('#b_name');
  assert.match(await page.innerText('#app'), /This browser remembers the last reporter/);
  await language(page,'es');
  assert.match(await page.innerText('#app'), /Este navegador recuerda/);
  await page.evaluate(async () => {await startDraft('EI'); await RENDERING;});
  assert.equal(await page.evaluate(()=>DRAFT.data.reporterName),'');
};

checks['m4'] = async page => {
  const result = await page.evaluate(async () => {
    const i=(await loadYear(YEAR,'EI')).find(item=>item.data.privacy==='yes');
    i.data.reporterName=i.data.empName;
    i.updates.push({status:'full',by:i.data.empName,at:nowStamp(),effective:today()});
    await saveIncident(i);
    const saved=await findCase(i.caseNo);
    return [saved.data.empName,saved.data.reporterName,await buildWorkbook(YEAR,[saved]).text(),reportDoc(saved,'en')];
  });
  assert.equal(result[0],result[1]); assert.ok(!result[2].includes(result[0])); assert.ok(result[3].includes(result[0]));
};

checks['m6'] = async page => {
  await page.evaluate(async () => {
    await startDraft('EI'); await RENDERING;
    const getFile=ROOT.getFileHandle.bind(ROOT);
    ROOT.getFileHandle = (name,opts) => name === 'draft.json' && opts?.create ? Promise.reject(Error('Disconnected')) : getFile(name,opts);
    window.restoreFolder=()=>{ROOT.getFileHandle=getFile;};
  });
  await page.fill('#f_area','Carousel loading gate');
  await page.waitForSelector('#draftWriteFailed:visible');
  await language(page,'es');
  assert.match(await page.innerText('#draftWriteFailed'), /No cierre esta pestaña/);
  await page.click('#homeLink'); await page.waitForSelector('#dCont');
  await page.evaluate(() => window.restoreFolder()); await page.click('#dCont');
  await page.waitForSelector('#f_area'); assert.equal(await page.inputValue('#f_area'),'Carousel loading gate');
  await page.waitForFunction(async () => (await readDraft(true))?.data.area==='Carousel loading gate');
  assert.ok(await page.locator('#draftWriteFailed').isHidden());
};

checks['m7'] = async page => {
  await show(page,'setup');
  for (const n of ['-3','2.5']) { await page.fill('#peak',n); await page.click('#save'); assert.ok(await page.locator('#peakError').isVisible()); }
  await page.fill('#peak','0'); await page.fill('#locs',' Main park\nmain PARK '); await page.click('#save'); assert.ok(await page.locator('#locsRequired').isVisible());
  await show(page,'logs');
  for (const field of ['avgEmp','hours']) {
    for (const n of ['-3','2.5']) { await page.fill('#y_'+field,n); await page.click('#ys'); assert.equal(await page.evaluate(()=>document.activeElement.id),'y_'+field); }
    await page.fill('#y_'+field,'0');
  }
  const result = await page.evaluate(async () => {
    const workbooks = [];
    for (const type of Object.keys(TYPES)) workbooks.push(await buildLog(YEAR,type,await loadYear(YEAR,type)).text());
    const employees = await loadYear(YEAR,'EI');
    workbooks.push(await build301Data(YEAR,employees).text(),await buildPrivacyList(YEAR,employees).text());
    const sheets=workbooks.flatMap(book=>[...book.matchAll(/<worksheet\b[\s\S]*?<\/worksheet>/g)].map(m=>new DOMParser().parseFromString(m[0],'text/xml')));
    const widths=sheets.every(doc=>{
      const cells=[...doc.querySelectorAll('c')];
      const last=Math.max(...cells.map(c=>[...c.getAttribute('r').match(/^[A-Z]+/)[0]].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)));
      return doc.querySelectorAll('col').length >= last && !doc.querySelector('parsererror');
    });
    const text='x'.repeat(33000);
    return [sheets.length,widths,excelText(text).length,excelText(text).endsWith('[cut, see the case file]')];
  });
  assert.ok(result[0]>7); assert.deepEqual(result.slice(1),[true,32767,true]);
};

checks['m8'] = async page => {
  const source = fs.readFileSync(path.join(root,'incident-intake.html'),'utf8');
  assert.doesNotMatch(source, /test-opfs|automated test hook/);
  await page.goto(pathToFileURL(path.join(root,'incident-intake.html')).href+'#test-opfs');
  await page.reload();
  await page.waitForSelector('#demo');
  assert.equal(await page.evaluate(()=>ROOT),null);
};

checks['m9'] = async (page, port) => {
  await page.goto(`http://localhost:${port}/`); await page.waitForSelector('#demo');
  page.on('dialog', d=>d.accept());
  await page.evaluate(async () => {
    const dir=await (await navigator.storage.getDirectory()).getDirectoryHandle('example-records',{create:true});
    localStorage.setItem('ii_rememberFolder','yes');   // this check is about a remembered folder, which is now opt-in (outside review M7)
    await kvSet('root', dir); await enterRoot(dir,'folder');
    SETTINGS={business:{name:'Acme Corporation (made up)'},locations:[],yearEnd:{}};
    await saveSettings(); await startDraft('EI'); await RENDERING;
  });
  for (let n=0;n<12;n++) {
    const value='Carousel gate '+n;
    await page.fill('#f_area',value);
    await page.reload();
    await page.waitForSelector('#dCont'); await page.click('#dCont');
    assert.equal(await page.inputValue('#f_area'),value);
  }
};

checks['m13'] = async page => {
  for (const date of ['2026-01-05','2026-07-15']) {
    await page.clock.setFixedTime(new Date(date+'T12:00:00'));
    await page.reload(); await page.click('#demo'); await page.waitForSelector('#new');
    assert.equal(await page.locator('[data-open]').count(),7);
    const counts=await page.evaluate(async () => {
      const cases=await loadYear(YEAR,'EI');
      return cases.map(i=>[countDays(i).away,countDays(i).restr,i.year===Number(i.data.injuryDate.slice(0,4))]);
    });
    assert.deepEqual(counts[0],[7,14,true]); assert.deepEqual(counts[1],[0,12,true]);
    assert.ok(counts.every(c=>c[2]));
  }
};

checks['m14'] = async page => {
  await page.evaluate(async () => {await startDraft('EI'); DRAFT.step=wizOf('EI').indexOf('treatment'); DRAFT.data.treatment='medical'; await render();});
  assert.ok(await page.locator('#f_facStreet').isHidden());
  await page.check('[data-f="clinicVisit"][value="yes"]');
  await page.locator('#f_facility').pressSequentially('A');
  assert.ok(await page.locator('#f_facStreet').isVisible()); assert.ok(await page.locator('#f_facCity').isVisible());
  assert.equal(await page.evaluate(()=>document.activeElement.id),'f_facility');
  await page.fill('#f_facility',''); assert.ok(await page.locator('#f_facStreet').isVisible());
  await page.check('[data-f="clinicVisit"][value="no"]'); assert.ok(await page.locator('#f_facStreet').isHidden());
};

checks['m15'] = async () => {
  const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');
  const section=readme.split('## Using it tomorrow')[1].split('\n## ')[0];
  assert.match(section,/Reconnect to folder/); assert.match(section,/copy the entire records folder/); assert.match(section,/rebuilds the yearly Excel logs/);
  const link=section.match(/\]\((samples\/[^)]+)\)/)[1];
  const report=fs.readFileSync(path.join(root,decodeURIComponent(link)),'utf8');
  for(const label of ['SAMPLE','Acme Corporation (made up)','John Smith','Confidential','As first reported on']) assert.ok(report.includes(label),label);
};

checks['m17'] = async page => {
  await show(page,'about');
  const prefix=await page.evaluate(()=>'Incident Intake '+VERSION+', '+RELEASE_DATE+'. ');
  for(const [lang,credit] of [['en','Made by RaxaRisk, LLC.'],['es','Creado por RaxaRisk, LLC.']]) {
    await language(page,lang); assert.equal(await page.innerText('#aboutVersion'),prefix+credit);
  }
};

checks['m18'] = async page => {
  const sample=await example(page);
  for (const [lang,label,scroll] of [['en','On the OSHA log as:','Scroll sideways to see every column.'],['es','En el registro de OSHA como:','Desplácese de lado para ver todas las columnas.']]) {
    await language(page,lang);
    for (const name of ['home','incident']) {await show(page,name,sample.caseNo);assert.ok((await page.innerText('#app')).includes(label));}
    await show(page,'form',{kind:'300'});assert.equal(await page.innerText('#scroll300'),scroll);
    assert.ok(!(await page.innerText('.formdoc')).includes(label));
  }
};

checks['m19'] = async page => {
  const samples = await page.evaluate(async () => {
    const [v]=await loadYear(YEAR,'VA');
    return [SETTINGS.business.name,v.data.driverName,v.data.otherParties[0].insurer,v.data.otherParties[0].policy,v.data.claimNo,v.data.whatHappened,v.data.factors];
  });
  assert.deepEqual(samples.slice(0,5),['Acme Corporation (made up)','Tom Smith','Example Mutual (made up)','EX-000001','CLM-000001']);
  assert.doesNotMatch(samples.slice(5).join(' '), /following too closely|did not stop in time/);
  const book=fs.readFileSync(path.join(root,'samples','2026 Vehicle Accident Log (made up data).xlsx')).toString('utf8');
  for (const value of samples.slice(0,6)) assert.ok(book.includes(value),value);
  await page.evaluate(async () => {await startDraft('EI');DRAFT.step=wizOf('EI').indexOf('outcome');await render();});
  assert.equal(await page.inputValue('#f_category'),'');
};

checks['m23'] = async page => {
  const sample = await example(page);
  for(const [lang,rootCause,ppe,establishment,voidGloss] of [
    ['en','the underlying reason it happened','protective gear such as gloves','one physical location','cancel the record'],
    ['es','la razón de fondo','equipo de protección como guantes','un lugar físico','cancelar el registro']]) {
    await language(page,lang);
    await show(page,'logs'); assert.ok((await page.locator('#app').textContent()).includes(establishment));
    await show(page,'incident',sample.caseNo); assert.ok((await page.locator('#app').textContent()).includes(voidGloss));
    await page.evaluate(async () => {await startDraft('EI');DRAFT.step=wizOf('EI').indexOf('investigation');await render();});
    const notes=await page.locator('#app [role="note"]').allTextContents();
    assert.ok(notes.some(note=>note.includes(rootCause)));
    assert.equal(await page.locator('#f_ppeRequired').count(), 0);
    assert.ok((await page.evaluate(()=>L(GLOSS.ppe))).includes(ppe));
  }
};

checks['SP1'] = async page => {
  for (const lang of ['en','es']) {
    await language(page,lang);
    for (const state of ['CA','TX']) {
      const results = await page.evaluate(state => {
        SETTINGS.business.state=state;
        return [bannersHtml({death:'yes'}), updateAlerts({injuryDate:today()},{effective:today(),uAmputation:'yes'})].map(html=>{
          const node=document.createElement('div'); node.innerHTML=html;
          return [node.querySelectorAll('.statePlan strong').length,node.textContent.includes(t('sevState'))];
        });
      },state);
      for(const flags of results) assert.deepEqual(flags,state==='CA' ? [1,false] : [0,true]);
    }
  }
};

module.exports = async function batch7(browser, ok, port) {
  for (const [id, check] of Object.entries(checks)) {
    const page = await browser.newPage();
    try {
      await page.goto(pathToFileURL(path.join(root, 'incident-intake.html')).href);
      await page.click('#demo');
      await page.waitForSelector('#new');
      await check(page, port);
      ok(true, id);
    } catch (error) {
      ok(false, id + ' ' + error.stack);
    } finally {
      await page.close();
    }
  }
};

checks['2M13'] = async page => {
  const sample = await example(page);
  await page.evaluate(async data => {
    await startDraft('EI');
    Object.assign(DRAFT.data, data, { recordable: 'no' });
    DRAFT.step = wizOf('EI').indexOf('outcome');
    await render();
  }, sample.data);
  await page.click('#nx');
  assert.deepEqual(await page.evaluate(() => Object.keys(DRAFT.errs).sort()), ['logDecisionBy','logDecisionWhy']);
  for (const [lang, label] of [['es','Persona que tomó la decisión'], ['en','Person who made the decision']]) {
    await language(page, lang);
    assert.equal(await page.getByLabel(label, { exact: false }).count(), 1);
  }
  await page.fill('#f_logDecisionBy', 'John Smith');
  await page.fill('#f_logDecisionWhy', 'Example decision for this case.');
  await page.click('#nx');
  await page.evaluate(async () => { DRAFT.step = wizOf('EI').indexOf('sign'); await render(); });
  await page.check('#sCert');
  await page.click('#nx');
  await page.click('#v');
  await page.waitForSelector('#a');
  const id = await page.evaluate(() => VIEW.arg);
  assert.match(await page.innerText('#app'), /Kept off the log against the suggestion/);
  assert.match(await page.innerText('#app'), /Example decision for this case/);
  const data = await page.evaluate(async id => {
    const inc = await findCase(id);
    const book = await buildWorkbook(YEAR, [inc]).text();
    return [inc.data.logDecisionBy, book.includes(inc.data.logDecisionWhy), againstSuggestion({recordable:'no', treatment:'firstaid'})];
  }, id);
  assert.deepEqual(data, ['John Smith', true, false]);
  await show(page, 'home');
  assert.match(await page.locator('tr').filter({has:page.locator('[data-open="'+id+'"]')}).innerText(), /Kept off the log/);
};
