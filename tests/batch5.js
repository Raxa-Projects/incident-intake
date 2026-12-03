const { pathToFileURL } = require('url');
const path = require('path');
const checks = {};

checks["2B1"] = async page => {
  const sheet = await page.evaluate(async () => (await buildWorkbook(2026, []).text()).split('sheet3.xml<?xml')[1].split('sheet4.xml<?xml')[0]);
  const expected = ['Employees, former employees', 'I certify that I have examined', 'Los empleados', 'Certifico que he examinado', 'Signature', 'Firma', 'Date', 'Fecha', 'Title', 'Cargo', 'Phone', 'Teléfono'];
  for (const phrase of expected) require('assert').ok(sheet.includes(phrase), phrase);
};

checks["2B2"] = async page => {
  const actual = await page.evaluate(() => {
    const permanent = { status: 'permanent', effective: '2026-03-12' };
    return [[], [{ status: 'away', effective: '2026-03-02' }]].map(prior => {
      const inc = { data: { injuryDate: '2026-03-01', recordable: 'yes' }, updates: [...prior, permanent] };
      const c = countDays(inc);
      return [c.away, c.restr, classify(inc, c)];
    });
  });
  require('assert').deepStrictEqual(actual, [[0, 1, 'I'], [10, 1, 'H']]);
};

checks["2B3"] = async page => {
  const result = await page.evaluate(() => {
    const away = { status: 'away', effective: '2026-03-02' }, full = { status: 'full', effective: '2026-03-08' };
    return [['away', []], ['restricted', []], ['restricted', [away, full]]].map(([estKind, prior]) => {
      const inc = { data: { injuryDate: '2026-03-01', recordable: 'yes' }, updates: [...prior, { status: 'left_related', effective: '2026-03-10', estDays: 30, estKind }] };
      const c = countDays(inc);
      return [c.away, c.restr, classify(inc, c)];
    });
  });
  require('assert').deepStrictEqual(result, [[30, 0, 'H'], [0, 30, 'I'], [6, 30, 'H']]);
};

checks["2B4"] = async page => {
  await page.click('#demo');
  await page.waitForSelector('#new');
  const result = await page.evaluate(async () => {
    const inc = (await loadYear(YEAR, 'EI')).find(i => i.data.recordable === 'no');
    const counts = [];
    for (const [name, state, list] of [
      ['update', { u: { status: 'away', effective: today(), date: today(), by: 'Sarah Smith' } }, 'updates'],
      ['logReview', { r: { decision: 'yes', by: 'Sarah Smith' } }, 'logReviews'],
      ['voidReport', { r: { by: 'Sarah Smith', why: 'Duplicate entry' } }, 'voids']
    ]) {
      VIEW = { name, arg: inc.caseNo, ...state };
      await SCREENS[name]();
      const save = document.querySelector('#s').onclick;
      await Promise.all([save(), save()]);
      await RENDERING;
      counts.push((await findCase(inc.caseNo))[list].length - (inc[list] || []).length);
    }
    const estimate = { status: 'left_related', effective: '2026-04-07', estKind: 'away', estDays: 45 };
    const sample = { data: { injuryDate: '2026-04-01', daysAway: 'yes', firstDayAway: '2026-04-02' }, updates: [estimate, estimate] };
    counts.push(countDays(sample).away);
    sample.updates.unshift({ ...estimate, effective: '2026-04-06' });
    counts.push(countDays(sample).away);
    return counts;
  });
  require('assert').deepStrictEqual(result, [1, 1, 1, 50, 49]);
};

checks["2B5"] = async page => {
  const fields = await page.evaluate(() => fieldsOf('EI').filter(f => ['daysAway', 'restricted'].includes(f.id)).map(f => [f.l, f.help]));
  for (const [question, help] of fields) {
    require('assert').match(question[0], /licensed health care professional.*employer/);
    require('assert').match(question[1], /profesional de la salud autorizado.*empleador/);
    require('assert').match(help[0], /even if/);
    require('assert').match(help[1], /aunque/);
  }
};

checks["2B6"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const no = await page.evaluate(async () => (await loadYear(YEAR, 'EI')).find(i => i.data.recordable === 'no').caseNo);
  await page.click('[data-open="' + no + '"]'); await page.click('#a');
  await page.fill('[data-f="area"]', 'Sample loading bay'); await page.click('#bk');
  await page.waitForSelector('#u'); await page.click('#u');
  await page.selectOption('#us', 'deceased'); await page.fill('#ub', 'Sample reviewer');
  await page.click('#s'); await page.waitForSelector('#lrb');
  await page.check('[data-f="decision"][value="yes"]'); await page.fill('#lrb', 'Sample reviewer');
  await page.click('#s'); await page.waitForSelector('#a'); await page.click('#h');
  await page.click('#dCont'); await page.waitForFunction(() => document.querySelector('#freshCorrection') || document.querySelector('#nx'));
  const message = await page.locator('#app').innerText();
  require('assert').match(message, /Sample loading bay/);
  require('assert').match(message, /death|die/i);
  await page.click('#freshCorrection'); await page.waitForSelector('#nx');
  const data = await page.evaluate(() => DRAFT.data);
  require('assert').strictEqual(data.death, 'yes');
  require('assert').strictEqual(data.recordable, 'yes');
  require('assert').notStrictEqual(data.area, 'Sample loading bay');
};

checks["2B7"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const results = await page.evaluate(async () => {
    const inc = (await loadYear(YEAR, 'EI'))[0], rows = [];
    delete inc.data.dob; await saveIncident(inc);
    for (const lang of ['en', 'es']) for (const size of [10, 11]) {
      LANG = lang; SETTINGS.peakEmp[YEAR - 1] = size;
      const prefix = lang === 'es' ? 'Solo si lleva registros de OSHA:' : 'Only if you keep OSHA logs:';
      DRAFT = { mode: 'new', type: 'EI', data: { ...inc.data, recordable: 'yes' }, files: [], sign: {} };
      for (const step of ['outcome', 'sign']) {
        DRAFT.step = wizOf('EI').indexOf(step); await SCREENS.wizard();
        rows.push(!!document.querySelector('#smallEmployer') === (size === 10));
        if (step === 'sign') rows.push(app().textContent.includes(prefix) === (size === 10));
      }
      VIEW = { name: 'form', arg: { kind: '301', caseNo: inc.caseNo } }; await SCREENS.form();
      const warning = document.querySelector('#miss301');
      rows.push(!!warning && warning.textContent.startsWith(prefix) === (size === 10));
    }
    return rows;
  });
  require('assert').ok(results.every(Boolean), JSON.stringify(results));
};

checks["2M1"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const result = await page.evaluate(async () => {
    const td = await typeDir('EI', YEAR, false), folder = YEAR + '-EI-077 Sample';
    const bad = await td.getDirectoryHandle(folder, { create: true });
    await writeFile(bad, YEAR + '-EI-077 data.json', '{');
    await SCREENS.home();
    const warning = document.querySelector('#unreadable')?.textContent;
    const next = structuredClone((await loadYear(YEAR, 'EI'))[0]);
    delete next.caseNo; delete next.folder; await saveIncident(next);
    return [warning || '', folder, next.caseNo];
  });
  require('assert').ok(result[0].includes('1 case could not be read') && result[0].includes(result[1]));
  require('assert').match(result[2], /-078$/);
};

checks["2M2"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const result = await page.evaluate(async () => {
    MODE = 'folder';
    const source = (await loadYear(YEAR, 'PD'))[0], td = await typeDir('PD', YEAR, false);
    const original = writeFile;
    writeFile = async (dir, name, data) => {
      if (name === logName(YEAR, 'PD')) throw new Error('locked');
      return original(dir, name, data);
    };
    DRAFT = { mode: 'new', type: 'PD', step: wizOf('PD').indexOf('sign'), data: { ...source.data, caDue: today(), propDesc: 'Synthetic new item' }, files: [], sign: { name: 'Sarah Smith', cert: true } };
    await SCREENS.wizard(); await document.querySelector('#nx').onclick(); await RENDERING;
    const warning = app().textContent, stale = await readText(td, logName(YEAR, 'PD'));
    writeFile = original; await enterRoot(ROOT, 'folder'); await RENDERING;
    return [warning, stale.includes('Synthetic new item'), (await readText(td, logName(YEAR, 'PD'))).includes('Synthetic new item')];
  });
  require('assert').match(result[0], /yearly log was not updated/i);
  require('assert').deepStrictEqual(result.slice(1), [false, true]);
};

checks["2M3"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const actual = await page.evaluate(async () => {
    const source = (await loadYear(YEAR, 'PD'))[0];
    const files = ['a','b','c'].map(n => ({file: new File([n], n+'.png', {type:'image/png'})}));
    DRAFT = { mode:'new', type:'PD', step:wizOf('PD').indexOf('sign'), data: {...source.data, caDue: today()}, files, sign:{name:'Sarah Smith',cert:true} };
    VIEW.name = 'wizard'; const original = writeFile, writes = [];
    writeFile = async (dir, name, content) => {
      if (name.endsWith('.png')) {
        if (writes.length === 1 && content.name === 'b.png') { writes.push('retry'); throw Error('synthetic interruption'); }
        writes.push(content.name);
      }
      return original(dir,name,content);
    };
    await SCREENS.wizard(); await $('#nx').onclick(); await RENDERING;
    await $('#nx').onclick(); await RENDERING;
    const inc = await findCase(VIEW.arg), dir = await (await typeDir('PD',YEAR,false)).getDirectoryHandle(inc.folder);
    const bytes = []; for (const f of inc.files) bytes.push(await readText(dir,f.name));
    return [writes, bytes];
  });
  require('assert').deepStrictEqual(actual, [['a.png','retry','b.png','c.png'], ['a','b','c']]);
};

checks["2M4"] = async page => {
  const result = await page.evaluate(async () => {
    const root = new MemDir('Synthetic records'), damaged = '{"business":';
    await writeFile(root, 'settings.json', damaged);
    await enterRoot(root,'folder'); await RENDERING;
    const warning = app().textContent;
    const backups = []; for await (const [name] of root.entries()) if (name !== 'settings.json') backups.push(await readText(root,name));
    $('#b_name').value = 'Acme Corporation (made up)'; $('#acc').checked = true;
    window.confirm = () => false; await $('#save').onclick(); const kept = await readText(root,'settings.json');
    window.confirm = () => true; await $('#save').onclick(); await RENDERING;
    return [warning, backups, kept, JSON.parse(await readText(root,'settings.json')).business.name];
  });
  require('assert').match(result[0], /settings file is damaged/i);
  require('assert').deepStrictEqual(result.slice(1), [['{"business":'], '{"business":', 'Acme Corporation (made up)']);
};

checks["2M5"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const result = await page.evaluate(async () => {
    const original = (await loadYear(YEAR,'EI'))[0], td = await typeDir('EI',YEAR,false), name = original.folder + ' - Copy';
    const copy = await td.getDirectoryHandle(name,{create:true});
    const data = {...original, data:{...original.data, jobTitle:'Updated synthetic title'}};
    await writeFile(copy,original.caseNo+' data.json',JSON.stringify(data));
    const list = await loadYear(YEAR,'EI'), newest = list.find(i=>i.caseNo===original.caseNo);
    await SCREENS.home(); const warning = document.querySelector('#duplicates')?.textContent || '';
    const table = new DOMParser().parseFromString(form300(YEAR,list),'text/html');
    const rows = [...table.querySelectorAll('tr')].filter(row=>row.firstElementChild?.textContent===original.caseNo);
    return [rows.length, totals(list).H, newest.data.jobTitle, warning.includes(original.folder) && warning.includes(name)];
  });
  require('assert').deepStrictEqual(result,[1,1,'Updated synthetic title',true]);
};

checks["2M6"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const result = await page.evaluate(async () => {
    const inc = (await loadYear(YEAR, 'EI'))[0], errors = [];
    VIEW = {name:'update',arg:inc.caseNo,u:{status:'full',by:'Sarah Smith',date:today(),effective:'2066-05-05'}};
    await SCREENS.update(); await $('#s').onclick(); await RENDERING;
    errors.push(!!$('#us') && $('#toast').textContent.includes('future'));
    for (const [field,value] of [['deathDate','2000-01-01'],['dob','2099-05-05']]) {
      const data = {...inc.data,death:'yes',[field]:value};
      DRAFT = {mode:'new',type:'EI',step:stepsOf('EI').findIndex(s=>s.fields.some(f=>f.id===field)),data,files:[],sign:{}};
      VIEW = {name:'wizard'}; await SCREENS.wizard(); await $('#nx').onclick(); await RENDERING;
      errors.push(!!DRAFT.errs?.[field]);
    }
    for (const dob of ['2020-01-01','1905-01-01']) {
      let prompts = 0; window.confirm = () => { prompts++; return true; };
      DRAFT = {mode:'new',type:'EI',step:wizOf('EI').indexOf('sign'),data:{...inc.data,dob},files:[],sign:{name:'Sarah Smith',cert:true}};
      VIEW = {name:'wizard'}; await SCREENS.wizard(); await $('#nx').onclick(); await RENDERING;
      errors.push(prompts === 1 && VIEW.name === 'done');
    }
    errors.push(dateError('expected','2066-01-01',inc.data.injuryDate) === '');
    return errors;
  });
  require('assert').deepStrictEqual(result,[true,true,true,true,true,true]);
};

checks["2M7"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const flags = await page.evaluate(async () => {
    const inc = (await loadYear(YEAR,'EI'))[0], results = [];
    inc.data.death='no'; inc.data.daysAway='no'; inc.data.restricted='no'; inc.data.injuryDate='2025-01-01';
    for (const effective of [today(), '2025-01-02']) {
      const start = effective===today() ? new Date(Date.now()-8*864e5).toISOString().slice(0,10) : effective;
      const expected = new Date(new Date(start+'T12:00:00Z').getTime()+864e5).toISOString().slice(0,10);
      inc.updates=[{status:'away',effective:start,date:start,expected}]; await saveIncident(inc); await SCREENS.home();
      results.push(document.querySelector('[data-open="'+inc.caseNo+'"]').closest('tr').textContent.includes('Needs an update'));
    }
    inc.updates.push({status:'full',effective:today(),date:today()}); await saveIncident(inc); await SCREENS.home();
    results.push(document.querySelector('[data-open="'+inc.caseNo+'"]').closest('tr').textContent.includes('Needs an update'));
    return results;
  });
  require('assert').deepStrictEqual(flags,[true,true,false]);
};

checks["m1"] = async page => {
  const names = await page.evaluate(() => ['Unit 7.', 'Unit 7 ', 'Unit 7. .', 'a'.repeat(59)+'.more'].map(safeName));
  require('assert').deepStrictEqual(names,['Unit 7','Unit 7','Unit 7','a'.repeat(59)]);
};

checks["m2"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const results = await page.evaluate(async () => {
    const inert='<script type="text/plain">sample</script>';
    SETTINGS.peakEmp[YEAR-1]=inert; await SCREENS.logs();
    const log=document.querySelector('#exNote');
    const inc=(await loadYear(YEAR,'EI'))[0]; inc.data.empName=inert; inc.signature.drawn=inert;
    const report=new DOMParser().parseFromString(reportDoc(inc,'en'),'text/html');
    return [!log.querySelector('script'), log.textContent.includes(inert), !report.querySelector('script'), !report.querySelector('img[src*="<script"]')];
  });
  require('assert').deepStrictEqual(results,[true,true,true,true]);
};

checks["m5"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const result = await page.evaluate(async () => {
    const source = (await loadYear(YEAR,'PD'))[0], before = (await loadYear(YEAR,'PD')).length;
    const original = writeFile;
    DRAFT={mode:'new',type:'PD',step:wizOf('PD').indexOf('sign'),dirty:true,data:{...source.data,caDue:today()},files:[],sign:{name:'Sarah Smith',cert:true}};
    VIEW={name:'wizard'}; await writeDraft(); await SCREENS.wizard();
    writeFile = async (dir,name,data)=>{ if(name.endsWith('Incident Report.html')) throw Error('interrupted report'); return original(dir,name,data); };
    await $('#nx').onclick(); await RENDERING;
    const first = DRAFT.saved.caseNo, draft = await readDraft();
    writeFile = original; DRAFT=null; await resumeDraft(draft); await RENDERING;
    $('#sCert').checked=true; await $('#nx').onclick(); await RENDERING;
    const list=await loadYear(YEAR,'PD'), inc=await findCase(first);
    const dir=await (await typeDir('PD',YEAR,false)).getDirectoryHandle(inc.folder);
    return [list.length-before, VIEW.arg===first, await fileExists(dir,first+' Incident Report.html')];
  });
  require('assert').deepStrictEqual(result,[1,true,true]);
};

checks["m11"] = async page => {
  const classes = await page.evaluate(() => {
    const inc={data:{recordable:'yes',daysAway:'yes',restricted:'yes'}};
    return [[0,0,'deceased'],[2,1,'full'],[0,1,'full'],[0,0,'full']].map(([away,restr,current])=>classify(inc,{away,restr,current}));
  });
  require('assert').deepStrictEqual(classes,['G','H','I','J']);
};

checks["Y4"] = async page => {
  await page.click('#demo'); await page.waitForSelector('#new');
  const result=await page.evaluate(async()=>{
    const old=(await loadYear(YEAR,'EI'))[0];
    old.signature.drawn='data:image/png;base64,AAAA'; await saveIncident(old);
    const doc=new DOMParser().parseFromString(reportDoc(old,'en'),'text/html');
    const unchanged=(await findCase(old.caseNo)).signature.drawn;
    DRAFT={mode:'new',type:'EI',step:wizOf('EI').indexOf('sign'),data:{...old.data},files:[],sign:{}};
    VIEW={name:'wizard'}; await SCREENS.wizard();
    const pad=!!$('#sig'); $('#sName').value='Synthetic signer'; $('#sCert').checked=true;
    await $('#nx').onclick(); await RENDERING; const saved=await findCase(VIEW.arg);
    return [pad,!!doc.querySelector('img[alt="signature"]'),unchanged,saved.signature.name,Object.hasOwn(saved.signature,'drawn')];
  });
  require('assert').deepStrictEqual(result,[false,false,'data:image/png;base64,AAAA','Synthetic signer',false]);
};

checks['legacy-departure'] = async page => {
  const assert = require('node:assert/strict');
  for (const [kind, lang] of [['away', 'en'], ['restricted', 'es']]) {
    const no = await page.evaluate(async lang => {
      LANG = lang; YEAR = 2026; ROOT = new MemDir('Synthetic records'); MODE = 'folder';
      SETTINGS = {business: {name: 'Acme Corporation (made up)'}, locations: []};
      const inc = {type:'EI', year:YEAR, lang, data:{injuryDate:'2026-01-05', recordable:'yes', category:'injury'},
        updates:[{status:'left_related', effective:'2026-01-06', date:'2026-01-06', estDays:30, by:'Sarah Smith'}]};
      await saveIncident(inc); go('home'); await RENDERING; return inc.caseNo;
    }, lang);
    const row = page.locator('tr').filter({has:page.locator('[data-open="'+no+'"]')});
    assert.match(await row.innerText(), lang === 'en' ? /30 estimated days/ : /30 días estimados/);
    await row.locator('[data-estimate-case]').click();
    const choice = page.locator('#departureKind'), save = page.locator('#saveDepartureKind');
    assert.equal(await choice.inputValue(), '');
    assert.equal(await save.isDisabled(), true);
    assert.match(await page.locator('#departureReview').innerText(), /30/);
    await choice.selectOption(kind); await save.click();
    await page.waitForFunction(() => !document.querySelector('#departureReview'));
    const actual = await page.evaluate(async no => {
      const inc = await findCase(no);
      go('form', {kind:'300'}); await RENDERING;
      const row = [...document.querySelectorAll('.formdoc tr')].find(r => r.cells[0].textContent === no);
      const form300 = Array.from(row.cells, c => c.textContent).slice(6,12);
      go('form', {kind:'300A'}); await RENDERING;
      const form300a = [...document.querySelectorAll('.formdoc tr')].slice(0,6).map(r => Number(r.cells[1].textContent));
      const dir = await typeDir('EI',YEAR,false), book = await readText(dir, logName(YEAR,'EI'));
      const sheetRows = n => {
        const xml = book.split('sheet'+n+'.xml<?xml')[1].split('</worksheet>')[0];
        return [...new DOMParser().parseFromString('<?xml'+xml+'</worksheet>','application/xml').querySelectorAll('row')];
      };
      const excelRow = sheetRows(2).find(r => r.querySelector('c')?.textContent === no);
      const excel300 = [...'GHIJKL'].map(col => excelRow.querySelector('c[r="'+col+excelRow.getAttribute('r')+'"]')?.textContent || '');
      const excel300a = sheetRows(3).filter(r => /\([G-L]\)$/.test(r.querySelector('c')?.textContent)).map(r => Number(r.lastElementChild.textContent));
      go('home'); await RENDERING;
      return {kind:inc.updates[0].estKind, days:inc.updates[0].estDays, updates:inc.updates.length,
        form300, form300a, excel300, excel300a, stillPending:!!document.querySelector('[data-estimate-case]')};
    }, no);
    const log = kind === 'away' ? ['', 'X', '', '', '30', '0'] : ['', '', 'X', '', '0', '30'];
    const summary = kind === 'away' ? [0,1,0,0,30,0] : [0,0,1,0,0,30];
    assert.deepEqual(actual,{kind,days:30,updates:1,form300:log,form300a:summary,excel300:log,excel300a:summary,stillPending:false});
  }
};

// Next regression

async function runChecks(browser, ok, only) {
  for (const [id, check] of Object.entries(checks)) {
    if (only && id !== only) continue;
    const page = await browser.newPage();
    try {
      await page.goto(pathToFileURL(path.resolve(__dirname, '../incident-intake.html')).href);
      await page.waitForSelector('#demo');
      await check(page);
      ok(true, id);
    } catch (error) {
      ok(false, id + ' ' + error.message);
    } finally {
      await page.close();
    }
  }
}
module.exports = runChecks;
if (require.main === module) {
  (async () => {
    const browser = await require('playwright').chromium.launch();
    try {
      await runChecks(browser, (pass, message) => {
        console.log((pass ? 'PASS ' : 'FAIL ') + message);
        if (!pass) process.exitCode = 1;
      }, process.argv[2]);
    } finally { await browser.close(); }
  })();
}
