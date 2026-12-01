import io, sys
p = 'incident-intake.html'
s = io.open(p, encoding='utf-8').read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        print('MISMATCH', n, 'expected', count, '::', old[:90]); sys.exit(1)
    s = s.replace(old, new)

rep("Incident Intake v0.1.0", "Incident Intake v0.2.0")
rep("const VERSION = '0.1.0';", "const VERSION = '0.2.0';")
rep(".c{text-align:center}", ".c{text-align:center}\nfieldset.grp{border:1px solid var(--line);border-radius:8px;margin:0 0 12px;padding:10px 14px 12px}fieldset.grp legend{font-weight:600;font-size:14.5px;padding:0 6px}")

# ---- words ----
rep("  field: ['Field', 'Campo'],", """  remove: ['Remove', 'Quitar'], addParty: ['Add another party', 'Agregar otra parte'], type: ['Type', 'Tipo'], who: ['Person or vehicle', 'Persona o vehículo'],
  filesVA: ['Photo checklist: all four sides of each vehicle, license plates, the scene and road, the other driver\\'s license and insurance card, and any property that was hit.', 'Lista de fotos: los cuatro lados de cada vehículo, las placas, el lugar y el camino, la licencia y la tarjeta de seguro del otro conductor, y cualquier propiedad golpeada.'],
  linked: ['Linked reports', 'Informes vinculados'], startLinked: ['Start a linked employee injury report', 'Iniciar un informe vinculado de lesión de empleado'],
  linkedP: ['An employee was injured. OSHA questions live on the employee injury form, so file a linked report. Shared details are copied over.', 'Un empleado resultó lesionado. Las preguntas de OSHA están en el formulario de lesión de empleado, así que presente un informe vinculado. Los datos compartidos se copian.'],
  sevRoad: ['Exception: OSHA does not require this report for a motor vehicle accident on a public street or highway outside a construction work zone. The case may still belong on your log.', 'Excepción: OSHA no exige este reporte por un accidente de vehículo en una calle o carretera pública fuera de una zona de construcción. El caso aún puede pertenecer a su registro.'],
  log: ['Excel log', 'Registro de Excel'], oshaForms: ['OSHA forms (employee injuries)', 'Formularios de OSHA (lesiones de empleados)'],
  field: ['Field', 'Campo'],""")

# ---- lists ----
rep("const optLabel = (opts, code, lang = LANG)", """const WEATHER = [['clear', 'Clear', 'Despejado'], ['rain', 'Rain', 'Lluvia'], ['fog', 'Fog', 'Niebla'], ['snow', 'Snow or ice', 'Nieve o hielo'], ['wind', 'High wind', 'Viento fuerte'], ['other', 'Other', 'Otro']];
const ROAD = [['dry', 'Dry', 'Seco'], ['wet', 'Wet', 'Mojado'], ['icy', 'Icy or snowy', 'Con hielo o nieve'], ['gravel', 'Gravel or dirt', 'Grava o tierra'], ['construction', 'Construction zone', 'Zona de construcción'], ['lot', 'Parking lot or private property', 'Estacionamiento o propiedad privada'], ['other', 'Other', 'Otro']];
const LIGHT = [['day', 'Daylight', 'Luz de día'], ['dawn', 'Dawn or dusk', 'Amanecer o atardecer'], ['darklit', 'Dark, street lights on', 'Oscuro, con alumbrado'], ['dark', 'Dark, no lights', 'Oscuro, sin alumbrado']];
const VOWNER = [['company', 'Company owned', 'Propiedad de la empresa'], ['leased', 'Leased or rented', 'Arrendado o rentado'], ['personal', "Employee's personal vehicle", 'Vehículo personal del empleado']];
const PROLE = [['driver', 'Driver of another vehicle', 'Conductor de otro vehículo'], ['passenger', 'Passenger', 'Pasajero'], ['pedestrian', 'Pedestrian', 'Peatón'], ['cyclist', 'Cyclist', 'Ciclista'], ['owner', 'Owner of damaged property', 'Dueño de propiedad dañada'], ['other', 'Other', 'Otro']];
const optLabel = (opts, code, lang = LANG)""")

rep("const STEPS = [", "const STEPS_EI = [")

VA = r"""
/* ---- Vehicle accident form. Sources: R = the author asked for drivers, vehicles, other party insurance,
   police report, and photos. P = common accident report questions proposed during the build. ---- */
const HV = {
  facts: ['Write what happened, in order. Facts only. Don\'t guess, and don\'t say who was at fault.', 'Escriba lo que pasó, en orden. Solo hechos. No adivine ni diga quién tuvo la culpa.'],
  business: ['Was the driver doing something for the business at the time, such as a delivery or a job site visit? Commuting usually does not count.', '¿El conductor estaba haciendo algo para el negocio en ese momento, como una entrega o una visita a una obra? El traslado al trabajo normalmente no cuenta.'],
  vin: ['The 17 character vehicle ID, on the registration, insurance card, or driver\'s door jamb.', 'El número de identificación del vehículo de 17 caracteres, en el registro, la tarjeta de seguro o el marco de la puerta del conductor.'],
  other: ['Add one entry for each other driver, pedestrian, cyclist, passenger, or owner of property that was hit.', 'Agregue una entrada por cada otro conductor, peatón, ciclista, pasajero o dueño de propiedad golpeada.'],
  ins: ['Copy it from the other driver\'s insurance card, or take a photo of the card.', 'Cópielo de la tarjeta de seguro del otro conductor, o tome una foto de la tarjeta.'],
  empInj: ['If yes, you\'ll be asked to start a linked employee injury report after you submit this one. That form holds the OSHA questions.', 'Si responde sí, se le pedirá iniciar un informe vinculado de lesión de empleado después de enviar este. Ese formulario contiene las preguntas de OSHA.'],
  police: ['The report or incident number the officer gives you. You\'ll need it for the insurance claim.', 'El número de reporte o incidente que le da el oficial. Lo necesitará para el reclamo del seguro.'],
};
const STEPS_VA = [
  { id: 'basics', t: ['The basics', 'Lo básico'], fields: [
    { id: 'dateReported', type: 'date', l: ['Date reported', 'Fecha del reporte'], req: 1, src: 'R|Auto filled to today' },
    { id: 'reporterName', type: 'text', l: ['Reported by (full name)', 'Reportado por (nombre completo)'], req: 1, src: 'R|' },
    { id: 'reporterTitle', type: 'text', l: ['Reporter\'s title', 'Cargo de quien reporta'], src: 'P|' },
    { id: 'reporterPhone', type: 'text', l: ['Reporter\'s phone', 'Teléfono de quien reporta'], src: 'P|' },
    { id: 'location', type: 'loc', l: ['Business location the vehicle works from', 'Ubicación del negocio de donde opera el vehículo'], req: 1, src: 'R|Free text, or a dropdown if locations are listed in setup' },
  ] },
  { id: 'accident', t: ['The accident', 'El accidente'], fields: [
    { id: 'incidentDate', type: 'date', l: ['Date of accident', 'Fecha del accidente'], req: 1, src: 'R|The author asked that every report capture the actual date' },
    { id: 'incidentTime', type: 'time', l: ['Time of accident', 'Hora del accidente'], showIf: d => !d.timeUnknown, src: 'P|' },
    { id: 'timeUnknown', type: 'check', l: ['Time cannot be determined', 'No se puede determinar la hora'], src: 'P|' },
    { id: 'accidentPlace', type: 'text', l: ['Where did it happen?', '¿Dónde ocurrió?'], ph: ['Street address or intersection, city, state', 'Dirección o intersección, ciudad, estado'], req: 1, full: 1, src: 'P|' },
    { id: 'weather', type: 'select', opts: WEATHER, l: ['Weather', 'Clima'], src: 'P|' },
    { id: 'road', type: 'select', opts: ROAD, l: ['Road conditions', 'Condiciones del camino'], src: 'P|' },
    { id: 'light', type: 'select', opts: LIGHT, l: ['Light', 'Iluminación'], src: 'P|' },
    { id: 'direction', type: 'text', l: ['Our vehicle\'s direction of travel', 'Dirección en que viajaba nuestro vehículo'], ph: ['Example: north on Main Street', 'Ejemplo: hacia el norte por Main Street'], src: 'P|' },
    { id: 'whatHappened', type: 'long', free: 1, l: ['What happened?', '¿Qué pasó?'], help: HV.facts, req: 1, src: 'R|Description of the incident' },
  ] },
  { id: 'ours', t: ['Our driver and vehicle', 'Nuestro conductor y vehículo'], fields: [
    { id: 'driverName', type: 'text', l: ['Driver\'s full name', 'Nombre completo del conductor'], req: 1, src: 'R|Drivers' },
    { id: 'driverIsEmployee', type: 'yn', l: ['Is the driver an employee?', '¿El conductor es empleado?'], req: 1, src: 'P|' },
    { id: 'driverLicense', type: 'text', l: ['Driver\'s license number', 'Número de licencia de conducir'], src: 'R|Drivers' },
    { id: 'driverLicenseState', type: 'text', l: ['License state', 'Estado de la licencia'], src: 'R|Drivers' },
    { id: 'onBusiness', type: 'ynu', l: ['On company business at the time?', '¿Estaba en actividades de la empresa en ese momento?'], help: HV.business, req: 1, src: 'P|' },
    { id: 'vehOwner', type: 'select', opts: VOWNER, l: ['Whose vehicle?', '¿De quién es el vehículo?'], req: 1, src: 'R|Vehicles' },
    { id: 'vehYear', type: 'text', l: ['Vehicle year', 'Año del vehículo'], src: 'R|Vehicles' },
    { id: 'vehMake', type: 'text', l: ['Make', 'Marca'], src: 'R|Vehicles' },
    { id: 'vehModel', type: 'text', l: ['Model', 'Modelo'], src: 'R|Vehicles' },
    { id: 'vehPlate', type: 'text', l: ['License plate and state', 'Placa y estado'], src: 'R|Vehicles' },
    { id: 'vehVin', type: 'text', l: ['VIN', 'VIN'], help: HV.vin, src: 'R|Vehicles' },
    { id: 'vehUnit', type: 'text', l: ['Unit or fleet number, if any', 'Número de unidad o flota, si tiene'], src: 'P|' },
    { id: 'vehDamage', type: 'long', free: 1, l: ['Damage to our vehicle', 'Daños a nuestro vehículo'], src: 'R|Vehicles' },
    { id: 'drivable', type: 'yn', l: ['Is our vehicle drivable?', '¿Nuestro vehículo se puede conducir?'], src: 'P|' },
    { id: 'towedTo', type: 'text', l: ['Towed to (shop or yard, and phone)', 'Remolcado a (taller o depósito, y teléfono)'], showIf: d => d.drivable === 'no', src: 'P|' },
    { id: 'passengers', type: 'long', l: ['Passengers in our vehicle (name and phone, one per line)', 'Pasajeros en nuestro vehículo (nombre y teléfono, uno por línea)'], src: 'P|' },
  ] },
  { id: 'others', t: ['Other people, vehicles, or property', 'Otras personas, vehículos o propiedad'], fields: [
    { id: 'otherInvolved', type: 'yn', l: ['Was another vehicle, person, or someone else\'s property involved?', '¿Estuvo involucrado otro vehículo, persona o propiedad ajena?'], req: 1, full: 1, src: 'R|Other party' },
    { id: 'otherParties', type: 'group', l: ['Other party', 'Otra parte'], addL: ['Add another party', 'Agregar otra parte'], help: HV.other, showIf: d => d.otherInvolved === 'yes', src: 'R|Other party, repeatable', sub: [
      { id: 'role', type: 'select', opts: PROLE, l: ['Who are they?', '¿Quién es?'], src: 'P|' },
      { id: 'name', type: 'text', l: ['Full name', 'Nombre completo'], src: 'R|Other party' },
      { id: 'phone', type: 'text', l: ['Phone', 'Teléfono'], src: 'R|Other party' },
      { id: 'address', type: 'text', l: ['Address', 'Dirección'], src: 'P|' },
      { id: 'license', type: 'text', l: ['Driver\'s license number and state', 'Número y estado de la licencia de conducir'], src: 'P|' },
      { id: 'vehicle', type: 'text', l: ['Vehicle (year, make, model, color)', 'Vehículo (año, marca, modelo, color)'], src: 'R|Other party' },
      { id: 'plate', type: 'text', l: ['License plate and state', 'Placa y estado'], src: 'R|Other party' },
      { id: 'insurer', type: 'text', l: ['Insurance company', 'Compañía de seguros'], help: HV.ins, src: 'R|Other party insurance' },
      { id: 'policy', type: 'text', l: ['Policy number', 'Número de póliza'], src: 'R|Other party insurance' },
      { id: 'damage', type: 'long', free: 1, l: ['Their damage or injury, as observed', 'Sus daños o lesiones, según lo observado'], src: 'P|' },
    ] },
  ] },
  { id: 'injuries', t: ['Injuries, police, and witnesses', 'Lesiones, policía y testigos'], fields: [
    { id: 'anyoneInjured', type: 'ynu', l: ['Was anyone injured?', '¿Hubo algún lesionado?'], req: 1, src: 'P|' },
    { id: 'injuredWho', type: 'long', free: 1, l: ['Who was injured, how, and where were they taken?', '¿Quién se lesionó, cómo y a dónde lo llevaron?'], showIf: d => d.anyoneInjured === 'yes', src: 'P|' },
    { id: 'empInjured', type: 'yn', l: ['Was one of your employees injured?', '¿Se lesionó alguno de sus empleados?'], help: HV.empInj, showIf: d => d.anyoneInjured === 'yes', req: 1, src: 'P|Leads to a linked employee injury report' },
    { id: 'policeCalled', type: 'yn', l: ['Were police called?', '¿Se llamó a la policía?'], req: 1, src: 'R|Police report' },
    { id: 'policeAgency', type: 'text', l: ['Police agency', 'Agencia de policía'], showIf: d => d.policeCalled === 'yes', src: 'R|Police report' },
    { id: 'policeReport', type: 'text', l: ['Police report number', 'Número de reporte policial'], help: HV.police, showIf: d => d.policeCalled === 'yes', src: 'R|Police report' },
    { id: 'officer', type: 'text', l: ['Officer name and badge number', 'Nombre y número de placa del oficial'], showIf: d => d.policeCalled === 'yes', src: 'P|' },
    { id: 'citations', type: 'ynu', l: ['Were any tickets issued?', '¿Se emitieron multas?'], showIf: d => d.policeCalled === 'yes', src: 'P|' },
    { id: 'citedWho', type: 'text', l: ['Ticket issued to whom, and for what?', '¿A quién se le emitió la multa y por qué?'], showIf: d => d.citations === 'yes', src: 'P|' },
    { id: 'witnesses', type: 'long', l: ['Witnesses (name and phone, one per line)', 'Testigos (nombre y teléfono, uno por línea)'], src: 'P|' },
  ] },
  { id: 'followup', t: ['Insurance and follow up', 'Seguro y seguimiento'], fields: [
    { id: 'reportedCarrier', type: 'yn', l: ['Reported to your insurance carrier or agent?', '¿Se reportó a su aseguradora o agente?'], src: 'P|' },
    { id: 'carrierDate', type: 'date', l: ['Date reported to insurance', 'Fecha del reporte al seguro'], showIf: d => d.reportedCarrier === 'yes', src: 'P|' },
    { id: 'claimNo', type: 'text', l: ['Claim number', 'Número de reclamo'], showIf: d => d.reportedCarrier === 'yes', src: 'P|' },
    { id: 'factors', type: 'long', free: 1, l: ['What contributed to the accident?', '¿Qué contribuyó al accidente?'], src: 'P|' },
    { id: 'corrective', type: 'long', free: 1, l: ['Corrective action', 'Acción correctiva'], src: 'R|' },
    { id: 'caOwner', type: 'text', l: ['Who will do it?', '¿Quién la hará?'], src: 'P|' },
    { id: 'caDue', type: 'date', l: ['Due date', 'Fecha límite'], src: 'P|' },
    { id: 'caDone', type: 'date', l: ['Date completed', 'Fecha de finalización'], src: 'P|' },
  ] },
];
const lastFirst = name => { const p = String(name || '').trim().split(/\s+/); return `${p[p.length - 1] || ''} ${(p.length > 1 ? p[0] : '').charAt(0)}`.trim(); };
const vehText = d => [d.vehYear, d.vehMake, d.vehModel].filter(Boolean).join(' ');
/* One entry per incident type. Adding a type means adding a form above and an entry here. */
const TYPES = {
  EI: { dir: 'Employee Injury', t: UI.tEI, steps: STEPS_EI, dateField: 'injuryDate', defaults: { category: 'injury' }, who: d => d.empName, label: d => d.privacy === 'yes' ? 'Privacy Case' : (lastFirst(d.empName) || 'Employee') },
  VA: { dir: 'Vehicle Accident', t: UI.tVA, steps: STEPS_VA, dateField: 'incidentDate', defaults: {}, filesHint: UI.filesVA, who: d => [d.driverName, d.vehUnit ? 'Unit ' + d.vehUnit : vehText(d)].filter(Boolean).join(' · '), label: d => d.vehUnit ? 'Unit ' + d.vehUnit : (d.vehPlate || lastFirst(d.driverName) || 'Vehicle') },
};
const stepsOf = type => TYPES[type].steps;
const fieldsOf = type => stepsOf(type).flatMap(s => s.fields);
const srcFields = s => s.fields.flatMap(f => f.sub ? [f, ...f.sub.map(x => ({ ...x, l: [f.l[0] + ': ' + x.l[0], f.l[1] + ': ' + x.l[1]] }))] : [f]);
const freeOf = type => fieldsOf(type).filter(f => f.free).map(f => f.id);
const wizOf = type => [...stepsOf(type).map(s => s.id), 'files', 'sign'];
const typeOfCase = caseNo => caseNo.split('-')[1];
"""
rep("""const ALL_FIELDS = STEPS.flatMap(s => s.fields);
const FREE_FIELDS = ALL_FIELDS.filter(f => f.free).map(f => f.id);
const WIZ = [...STEPS.map(s => s.id), 'files', 'sign'];
""", VA)

rep("""  ['Severe event banner: death within 8 hours;""", """  ['The banner notes that a motor vehicle accident on a public street or highway outside a construction work zone does not have to be reported.', '29 CFR 1904.39(b)(3)', OSHA + '1904.39'],
  ['Severe event banner: death within 8 hours;""")

# ---- storage ----
rep("const EI_DIR = 'Employee Injury';\n", "")
rep("async function typeDir(year, create) { const y = await ROOT.getDirectoryHandle(String(year), { create }); return y.getDirectoryHandle(EI_DIR, { create }); }",
    "async function typeDir(type, year, create) { const y = await ROOT.getDirectoryHandle(String(year), { create }); return y.getDirectoryHandle(TYPES[type].dir, { create }); }")
rep("""async function loadYear(year) {
  const out = []; let td; try { td = await typeDir(year, false); } catch { return out; }
  for await (const [n, h] of td.entries()) { if (h.kind !== 'directory') continue;
    try { for await (const [fn, fh] of h.entries()) if (fn.endsWith(' data.json')) { const inc = JSON.parse(await (await fh.getFile()).text()); inc.folder = n; out.push(inc); } } catch (e) { console.warn('Could not read', n, e); } }
  return out.sort((a, b) => a.caseNo.localeCompare(b.caseNo));
}""", """async function loadYear(year, type) {   // every type when no type is given
  const out = [];
  for (const ty of type ? [type] : Object.keys(TYPES)) { let td; try { td = await typeDir(ty, year, false); } catch { continue; }
    for await (const [n, h] of td.entries()) { if (h.kind !== 'directory') continue;
      try { for await (const [fn, fh] of h.entries()) if (fn.endsWith(' data.json')) { const inc = JSON.parse(await (await fh.getFile()).text()); inc.folder = n; inc.type = inc.type || ty; out.push(inc); } } catch (e) { console.warn('Could not read', n, e); } } }
  return out.sort((a, b) => a.caseNo.localeCompare(b.caseNo));
}
const findCase = async caseNo => (await loadYear(+caseNo.slice(0, 4), typeOfCase(caseNo))).find(i => i.caseNo === caseNo);""")
rep("""async function saveIncident(inc, newFiles = []) {
  const td = await typeDir(inc.year, true);
  if (!inc.caseNo) { const all = await loadYear(inc.year); const n = Math.max(0, ...all.map(i => +i.caseNo.split('-')[2])) + 1; inc.caseNo = `${inc.year}-EI-${String(n).padStart(3, '0')}`; }
  if (!inc.folder) { const parts = (inc.data.empName || '').trim().split(/\\s+/); const label = inc.data.privacy === 'yes' ? 'Privacy Case' : `${parts[parts.length - 1] || 'Employee'} ${(parts[0] || '').charAt(0)}`.trim(); inc.folder = safeName(`${inc.caseNo} ${inc.data.injuryDate} ${label}`); }""",
"""async function saveIncident(inc, newFiles = [], quiet) {
  const T = TYPES[inc.type], td = await typeDir(inc.type, inc.year, true);
  if (!inc.caseNo) { const all = await loadYear(inc.year, inc.type); const n = Math.max(0, ...all.map(i => +i.caseNo.split('-')[2])) + 1; inc.caseNo = `${inc.year}-${inc.type}-${String(n).padStart(3, '0')}`; }
  if (!inc.folder) inc.folder = safeName(`${inc.caseNo} ${inc.data[T.dateField]} ${T.label(inc.data)}`);""")
rep("  return rebuildLog(inc.year);\n}", "  return rebuildLog(inc.year, inc.type, quiet);\n}")
rep("""const logName = y => `${y} Employee Injury Log.xlsx`;
async function rebuildLog(year, quiet) {
  const list = await loadYear(year);
  try { const td = await typeDir(year, true); await writeFile(td, logName(year), buildWorkbook(year, list));
    if (list.some(i => i.data.privacy === 'yes'))""", """const logName = (y, type = 'EI') => `${y} ${TYPES[type].dir} Log.xlsx`;
const buildLog = (year, type, list) => ({ EI: buildWorkbook, VA: buildWorkbookVA })[type](year, list);
async function rebuildLog(year, type, quiet) {
  const list = await loadYear(year, type);
  try { const td = await typeDir(type, year, true); await writeFile(td, logName(year, type), buildLog(year, type, list));
    if (type === 'EI' && list.some(i => i.data.privacy === 'yes'))""")

# ---- vehicle workbook ----
rep("function buildPrivacyList(year, list) {", """function buildWorkbookVA(year, list) {
  const NOTE = 'This file is rebuilt by Incident Intake every time a report changes. Do not type in it; changes here are overwritten. Make changes in the tool.';
  const s1 = [[NOTE], ['Case no.', 'Date reported', 'Date of accident', 'Time', 'Where it happened', 'Business location', 'Our driver', 'Driver is an employee', 'On company business', 'Whose vehicle', 'Vehicle', 'License plate', 'VIN', 'Unit', 'Drivable', 'Towed to', 'Weather', 'Road conditions', 'Light', 'What happened', 'Damage to our vehicle', 'Other parties', 'Anyone injured', 'Employee injured', 'Police called', 'Police agency', 'Police report no.', 'Tickets issued', 'Reported to insurance', 'Date reported to insurance', 'Claim number', 'Corrective action', 'Corrective action due', 'Corrective action done', 'Reported by', 'Entered in', 'Machine translated', 'Linked reports', 'Amendments', 'Folder']];
  const s2 = [['Case no.', 'No.', 'Who they are', 'Full name', 'Phone', 'Address', "Driver's license", 'Vehicle', 'License plate', 'Insurance company', 'Policy number', 'Their damage or injury, as observed']];
  for (const inc of list) { const d = inc.data, ps = d.otherInvolved === 'yes' ? (d.otherParties || []).filter(p => Object.values(p).some(Boolean)) : [];
    s1.push([inc.caseNo, d.dateReported, d.incidentDate, d.timeUnknown ? 'Cannot be determined' : d.incidentTime, d.accidentPlace, d.location, d.driverName, yn(d.driverIsEmployee), yn(d.onBusiness), optLabel(VOWNER, d.vehOwner, 'en'), vehText(d), d.vehPlate, d.vehVin, d.vehUnit, yn(d.drivable), d.towedTo, optLabel(WEATHER, d.weather, 'en'), optLabel(ROAD, d.road, 'en'), optLabel(LIGHT, d.light, 'en'), en(inc, 'whatHappened'), en(inc, 'vehDamage'), ps.length, yn(d.anyoneInjured), yn(d.empInjured), yn(d.policeCalled), d.policeAgency, d.policeReport, yn(d.citations), yn(d.reportedCarrier), d.carrierDate, d.claimNo, en(inc, 'corrective'), d.caDue, d.caDone, d.reporterName, inc.lang === 'es' ? 'Spanish' : 'English', inc.translations ? 'Yes' : 'No', (inc.linked || []).join(', '), (inc.amendments || []).length, inc.folder]);
    ps.forEach((p, i) => s2.push([inc.caseNo, i + 1, optLabel(PROLE, p.role, 'en'), p.name, p.phone, p.address, p.license, p.vehicle, p.plate, p.insurer, p.policy, p.damage])); }
  return xlsx([
    { name: 'Incident Log', rows: s1, head: [1], bold: [0], widths: [14, 12, 12, 9, 30, 18, 20, 10, 10, 18, 20, 14, 20, 8, 9, 22, 12, 16, 16, 44, 30, 8, 9, 9, 9, 20, 16, 9, 10, 12, 16, 30, 12, 12, 18, 10, 10, 16, 10, 34] },
    { name: 'Other Parties', rows: s2, head: [0], widths: [14, 6, 24, 22, 14, 28, 20, 24, 14, 22, 18, 40] },
  ]);
}
function buildPrivacyList(year, list) {""")

# ---- report ----
rep("""  const v = inc.data[f.id]; if (v === undefined || v === '' || v === null || v === false) return '';""",
    """  const v = inc.data[f.id]; if (v === undefined || v === '' || v === null || v === false) return '';
  if (f.type === 'group') return v.map((it, i) => `${i + 1}) ` + f.sub.map(sf => { const x = valueText(sf, { data: it }, lang); return x ? `${L(sf.l, lang)}: ${x}` : ''; }).filter(Boolean).join('; ')).filter(x => x.length > 3).join('\\n');""")
rep("  for (const s of STEPS) { const rows = s.fields.filter(f => !f.showIf || f.showIf(inc.data)).map(f => {",
    "  for (const s of stepsOf(inc.type || 'EI')) { const rows = s.fields.filter(f => !f.showIf || f.showIf(inc.data)).map(f => {")
rep("""  const ups = timeline(inc); let h = `<h3>${esc(L(UI.updates, lang))}</h3>`;
  h += ups.length ?""", """  const ups = inc.type === 'EI' ? timeline(inc) : []; let h = inc.type === 'EI' ? `<h3>${esc(L(UI.updates, lang))}</h3>` : '';
  if ((inc.linked || []).length) h += `<p><b>${esc(L(UI.linked, lang))}:</b> ${inc.linked.map(c => `<span data-link="${esc(c)}">${esc(c)}</span>`).join(', ')}</p>`;
  if (inc.type === 'EI') h += ups.length ?""")
rep("${esc(L((ALL_FIELDS.find(f => f.id === c.field) || {}).l || c.field, lang))}", "${esc(L((fieldsOf(inc.type).find(f => f.id === c.field) || {}).l || c.field, lang))}")
rep("<h1>${esc(L(UI.tEI, lang))} · ${esc(inc.caseNo)}</h1>", "<h1>${esc(L(TYPES[inc.type].t, lang))} · ${esc(inc.caseNo)}</h1>")
rep("${countsHtml(inc, lang)}${summaryHtml(inc, lang)}${historyHtml(inc, lang)}<p class=\"mute small\">Incident Intake", "${inc.type === 'EI' ? countsHtml(inc, lang) : ''}${summaryHtml(inc, lang)}${historyHtml(inc, lang)}<p class=\"mute small\">Incident Intake")

# ---- inputs ----
rep("""function inputHtml(f, d, errs = {}) {
  const v = d[f.id] ?? '', id = 'f_' + f.id, lab""", """function inputHtml(f, d, errs = {}, g) {
  if (f.type === 'group') { const arr = d[f.id] && d[f.id].length ? d[f.id] : (d[f.id] = [{}]);
    return `<div class="full"><p class="mute small">${esc(L(f.help))}</p>${arr.map((it, i) => `<fieldset class="grp"><legend>${esc(L(f.l))} ${i + 1}</legend><div class="grid">${f.sub.map(sf => inputHtml(sf, it, {}, { name: f.id, i })).join('')}</div>${arr.length > 1 ? `<p style="margin:8px 0 0"><button type="button" class="link" data-del="${f.id}" data-i="${i}">${esc(t('remove'))}</button></p>` : ''}</fieldset>`).join('')}<button type="button" data-add="${f.id}">＋ ${esc(L(f.addL))}</button></div>`; }
  const v = d[f.id] ?? '', id = 'f_' + (g ? g.name + g.i + '_' : '') + f.id, da = `data-f="${f.id}"` + (g ? ` data-g="${g.name}" data-i="${g.i}"` : ''), lab""")
# swap data-f attrs inside inputHtml for da
old_block_start = s.index("  let c;\n  if (f.type === 'long') c = `<textarea")
old_block_end = s.index("function bindInputs(root, d, rerender)")
blk = s[old_block_start:old_block_end]
assert blk.count('data-f="${f.id}"') == 5, blk.count('data-f="${f.id}"')
blk = blk.replace('data-f="${f.id}"', '${da}')
blk = blk.replace("return `<div class=\"${f.type === 'long' || f.suggest ? 'full' : ''}\">", "return `<div class=\"${f.type === 'long' || f.suggest || f.full ? 'full' : ''}\">")
s = s[:old_block_start] + blk + s[old_block_end:]
rep("""    const h = () => { d[k] = el.type === 'checkbox' ? el.checked : el.value; if (el.dataset.re) rerender(); };""",
    """    const h = () => { const tgt = el.dataset.g ? d[el.dataset.g][+el.dataset.i] : d; tgt[k] = el.type === 'checkbox' ? el.checked : el.value; if (el.dataset.re) rerender(); };""")
rep("""<div class="small" style="margin-top:6px">${esc(t('sevState'))}</div></div>` : ''; }""", """<div class="small" style="margin-top:6px">${esc(t('sevRoad'))}</div><div class="small" style="margin-top:6px">${esc(t('sevState'))}</div></div>` : ''; }""")

# ---- home ----
rep("""<th>${esc(t('caseNo'))}</th><th>${esc(t('date'))}</th><th>${esc(t('employee'))}</th><th>${esc(t('status'))}</th>""", """<th>${esc(t('caseNo'))}</th><th>${esc(t('type'))}</th><th>${esc(t('date'))}</th><th>${esc(t('who'))}</th><th>${esc(t('status'))}</th>""")
rep("""      ${list.map(i => { const c = countDays(i), ago = dayNum(td) - dayNum(c.lastUpdate || td); return `<tr><td><button class="link" data-open="${esc(i.caseNo)}">${esc(i.caseNo)}</button></td><td>${esc(i.data.injuryDate)}</td><td>${esc(i.data.empName)}${i.data.privacy === 'yes' ?""",
    """      ${list.map(i => { const T = TYPES[i.type]; if (i.type !== 'EI') return `<tr><td><button class="link" data-open="${esc(i.caseNo)}">${esc(i.caseNo)}</button></td><td>${esc(L(T.t))}</td><td>${esc(i.data[T.dateField])}</td><td>${esc(T.who(i.data))}</td><td class="mute">–</td><td class="mute">–</td><td class="mute">–</td><td>${esc((i.amendments || []).reduce((m, a) => a.at.slice(0, 10) > m ? a.at.slice(0, 10) : m, (i.createdAt || '').slice(0, 10)))}</td><td class="mute">–</td></tr>`;
        const c = countDays(i), ago = dayNum(td) - dayNum(c.lastUpdate || td); return `<tr><td><button class="link" data-open="${esc(i.caseNo)}">${esc(i.caseNo)}</button></td><td>${esc(L(T.t))}</td><td>${esc(i.data.injuryDate)}</td><td>${esc(i.data.empName)}${i.data.privacy === 'yes' ?""")

# ---- type screen ----
rep("""<button class="primary" id="ei" style="padding:18px">${esc(t('tEI'))}</button>${['tVA', 'tPD', 'tTP'].map(""", """<button class="primary" data-type="EI" style="padding:18px">${esc(t('tEI'))}</button><button class="primary" data-type="VA" style="padding:18px">${esc(t('tVA'))}</button>${['tPD', 'tTP'].map(""")
rep("""    $('#ei').onclick = () => { DRAFT = { mode: 'new', step: 0, data: { dateReported: today(), reporterName: store.get('ii_reporter') || '', reporterTitle: store.get('ii_reporterTitle') || '', reporterPhone: store.get('ii_reporterPhone') || '', category: 'injury' }, files: [], sign: {} }; go('wizard'); };""",
    """    app().querySelectorAll('[data-type]').forEach(b => b.onclick = () => startDraft(b.dataset.type));""")
rep("const SCREENS = {", """function startDraft(type, extra = {}, linkTo) { DRAFT = { mode: 'new', type, step: 0, linkTo, data: { dateReported: today(), reporterName: store.get('ii_reporter') || '', reporterTitle: store.get('ii_reporterTitle') || '', reporterPhone: store.get('ii_reporterPhone') || '', ...TYPES[type].defaults, ...extra }, files: [], sign: {} }; go('wizard'); }
const SCREENS = {""")

# ---- wizard ----
rep("    const W = DRAFT, d = W.data, sid = WIZ[W.step], errs = W.errs || {}, amend = W.mode === 'amend';",
    "    const W = DRAFT, d = W.data, WIZ = wizOf(W.type), STEPS = stepsOf(W.type), DF = TYPES[W.type].dateField, sid = WIZ[W.step], errs = W.errs || {}, amend = W.mode === 'amend';")
rep("""<h2>${esc(t('filesT'))}</h2><p>${esc(t('filesP'))}</p><input""", """<h2>${esc(t('filesT'))}</h2><p>${esc(t('filesP'))}</p>${TYPES[W.type].filesHint ? `<div class="note">${esc(L(TYPES[W.type].filesHint))}</div>` : ''}<input""")
rep("      const fake = { data: d, updates: W.inc ? W.inc.updates : [], createdAt: nowStamp() };", "      const fake = { type: W.type, data: d, updates: W.inc ? W.inc.updates : [], createdAt: nowStamp() };")
rep("""<span>${esc(t('tEI'))}${amend ? ' · ' + esc(W.inc.caseNo)""", """<span>${esc(L(TYPES[W.type].t))}${amend ? ' · ' + esc(W.inc.caseNo)""")
rep("""    if (sid === 'files') $('#fi').onchange""", """    app().querySelectorAll('[data-add]').forEach(b => b.onclick = () => { (d[b.dataset.add] = d[b.dataset.add] || []).push({}); render(); });
    app().querySelectorAll('[data-del]').forEach(b => b.onclick = () => { d[b.dataset.del].splice(+b.dataset.i, 1); render(); });
    if (sid === 'files') $('#fi').onchange""")
rep("""        const td = today(); if (d.injuryDate && d.injuryDate > td) e.injuryDate = '≤ ' + td;""", """        const td = today(), hasDF = STEPS[W.step].fields.some(f => f.id === DF); if (hasDF && d[DF] && d[DF] > td) e[DF] = '≤ ' + td;""")
rep("""        if (amend && sid === 'event' && d.injuryDate && +d.injuryDate.slice(0, 4) !== W.inc.year) e.injuryDate = String(W.inc.year); }""", """        if (amend && hasDF && d[DF] && +d[DF].slice(0, 4) !== W.inc.year) e[DF] = String(W.inc.year); }""")
rep("""        const inc = W.inc, changes = []; for (const f of ALL_FIELDS) { const a = inc.data[f.id] ?? '', b = d[f.id] ?? ''; if (String(a) !== String(b)) changes.push({ field: f.id, from: valueText(f, inc, 'en'), to: valueText(f, { data: d }, 'en') }); }""",
    """        const inc = W.inc, changes = []; for (const f of fieldsOf(W.type)) { const a = valueText(f, inc, 'en'), b = valueText(f, { data: d }, 'en'); if (a !== b) changes.push({ field: f.id, from: a, to: b }); }""")
rep("if (changes.some(c => FREE_FIELDS.includes(c.field))) delete inc.translations; }", "if (changes.some(c => freeOf(W.type).includes(c.field))) delete inc.translations; }")
rep("""      const inc = { schema: 1, tool: 'Incident Intake ' + VERSION, type: 'EI', year: +d.injuryDate.slice(0, 4), lang: LANG, createdAt: nowStamp(), data: d, updates: [], amendments: [], files: [],""",
    """      const inc = { schema: 1, tool: 'Incident Intake ' + VERSION, type: W.type, year: +d[DF].slice(0, 4), lang: LANG, createdAt: nowStamp(), data: d, linked: W.linkTo ? [W.linkTo] : [], updates: [], amendments: [], files: [],""")
rep("      await saveIncident(inc, W.files); YEAR = inc.year; DRAFT = null; go('done', inc.caseNo);",
    """      await saveIncident(inc, W.files);
      if (W.linkTo) { const o = await findCase(W.linkTo); if (o) { o.linked = [...new Set([...(o.linked || []), inc.caseNo])]; await saveIncident(o, [], true); } }
      YEAR = inc.year; DRAFT = null; go('done', inc.caseNo);""")

# ---- done ----
rep("""    const inc = (await loadYear(YEAR)).find(i => i.caseNo === VIEW.arg);
    app().innerHTML = `<div class="card"><h2>✓ ${esc(t('doneT'))} · ${esc(inc.caseNo)}</h2><p>${esc(t('doneP'))}</p><p class="mute small">${esc(YEAR + ' / ' + EI_DIR + ' / ' + inc.folder)}</p>${bannersHtml(inc.data)}<h3>${esc(t('nextT'))}</h3><ul>${['n1', 'n2', 'n3', 'n4'].map(k => `<li>${esc(t(k))}</li>`).join('')}</ul>""",
    """    const inc = await findCase(VIEW.arg), d = inc.data, needEI = inc.type === 'VA' && d.empInjured === 'yes' && !(inc.linked || []).length;
    app().innerHTML = `<div class="card"><h2>✓ ${esc(t('doneT'))} · ${esc(inc.caseNo)}</h2><p>${esc(t('doneP'))}</p><p class="mute small">${esc(inc.year + ' / ' + TYPES[inc.type].dir + ' / ' + inc.folder)}</p>${bannersHtml(d)}${needEI ? `<div class="note warn"><p>${esc(t('linkedP'))}</p><button class="primary" id="lk">${esc(t('startLinked'))}</button></div>` : ''}<h3>${esc(t('nextT'))}</h3><ul>${(inc.type === 'EI' ? ['n1', 'n2', 'n3', 'n4'] : ['n1', 'n3']).map(k => `<li>${esc(t(k))}</li>`).join('')}</ul>""")
rep("""    $('#v').onclick = () => go('incident', inc.caseNo); $('#h').onclick = () => go('home');
  },
  /* ---------- one incident ---------- */""", """    $('#v').onclick = () => go('incident', inc.caseNo); $('#h').onclick = () => go('home');
    if ($('#lk')) $('#lk').onclick = () => startLinkedEI(inc);
  },
  /* ---------- one incident ---------- */""")
rep("function startDraft(type,", """function startLinkedEI(va) { const d = va.data; startDraft('EI', { location: d.location, area: d.accidentPlace, injuryDate: d.incidentDate, timeEvent: d.incidentTime, timeUnknown: d.timeUnknown, empName: d.driverIsEmployee === 'yes' ? d.driverName : '', whatHappened: d.whatHappened, cause: 'vehicle' }, va.caseNo); }
function startDraft(type,""")

# ---- incident view ----
rep("""    const inc = (await loadYear(+VIEW.arg.slice(0, 4))).find(i => i.caseNo === VIEW.arg); if (!inc) return go('home');
    const hasTr = 'Translator' in self;""", """    const inc = await findCase(VIEW.arg); if (!inc) return go('home');
    const hasTr = 'Translator' in self, ei = inc.type === 'EI', needEI = inc.type === 'VA' && inc.data.empInjured === 'yes' && !(inc.linked || []).length;""")
rep("""<button class="primary" id="u">${esc(t('addUpd'))}</button><button id="a">""", """${ei ? `<button class="primary" id="u">${esc(t('addUpd'))}</button>` : ''}<button id="a">""")
rep("""<button id="p">${esc(t('printRep'))}</button><button id="p301">${esc(t('p301'))}</button></div>""", """<button id="p">${esc(t('printRep'))}</button>${ei ? `<button id="p301">${esc(t('p301'))}</button>` : ''}</div>""")
rep("""<h2 style="margin-top:14px">${esc(inc.caseNo)} · ${esc(inc.data.empName)} ${inc.data.privacy""", """<p class="mute small" style="margin:14px 0 0">${esc(L(TYPES[inc.type].t))}</p><h2>${esc(inc.caseNo)} · ${esc(TYPES[inc.type].who(inc.data))} ${inc.data.privacy""")
rep("""      ${bannersHtml(inc.data)}${countsHtml(inc)}
""", """      ${bannersHtml(inc.data)}${ei ? countsHtml(inc) : ''}${needEI ? `<div class="note warn noprint"><p>${esc(t('linkedP'))}</p><button class="primary" id="lk">${esc(t('startLinked'))}</button></div>` : ''}
""")
rep("""    $('#h').onclick = () => go('home'); $('#u').onclick = () => go('update', inc.caseNo); $('#p').onclick = () => window.print();
    $('#p301').onclick = () => go('form', { kind: '301', caseNo: inc.caseNo });""", """    $('#h').onclick = () => go('home'); $('#p').onclick = () => window.print();
    if (ei) { $('#u').onclick = () => go('update', inc.caseNo); $('#p301').onclick = () => go('form', { kind: '301', caseNo: inc.caseNo }); }
    if ($('#lk')) $('#lk').onclick = () => startLinkedEI(inc);
    app().querySelectorAll('[data-link]').forEach(el => { el.style.cssText = 'color:var(--brand);text-decoration:underline;cursor:pointer'; el.onclick = () => go('incident', el.dataset.link); });""")
rep("""DRAFT = { mode: 'amend', step: 0, inc, data: { ...inc.data }, files: [], sign: {}, touchedRec: true }""", """DRAFT = { mode: 'amend', type: inc.type, step: 0, inc, data: JSON.parse(JSON.stringify(inc.data)), files: [], sign: {}, touchedRec: true }""")
rep("for (const k of FREE_FIELDS) if (inc.data[k]) out[k] = await tr.translate(inc.data[k]);", "for (const k of freeOf(inc.type)) if (inc.data[k]) out[k] = await tr.translate(inc.data[k]);")
rep("""    const inc = (await loadYear(+VIEW.arg.slice(0, 4))).find(i => i.caseNo === VIEW.arg), U = VIEW.u""", """    const inc = await findCase(VIEW.arg), U = VIEW.u""")

# ---- logs ----
rep("""    const list = await loadYear(YEAR), ye = (SETTINGS.yearEnd && SETTINGS.yearEnd[YEAR]) || {}, recs""", """    const list = await loadYear(YEAR, 'EI'), ye = (SETTINGS.yearEnd && SETTINGS.yearEnd[YEAR]) || {}, recs""")
rep("""      <div class="row" style="margin-top:14px"><button class="primary" id="rb">${esc(t('rebuild'))}</button><button id="dl">${esc(t('download'))}</button><button id="f300">${esc(t('v300'))}</button><button id="f300a">${esc(t('v300a'))}</button></div>
      <p class="mute small" style="margin-top:8px">${esc(YEAR + ' / ' + EI_DIR + ' / ' + logName(YEAR))}</p>""", """      <table style="margin-top:14px"><tr><th>${esc(t('log'))}</th><th></th></tr>${Object.keys(TYPES).map(ty => `<tr><td>${esc(L(TYPES[ty].t))}<div class="mute small">${esc(YEAR + ' / ' + TYPES[ty].dir + ' / ' + logName(YEAR, ty))}</div></td><td><div class="row"><button data-rb="${ty}">${esc(t('rebuild'))}</button><button data-dl="${ty}">${esc(t('download'))}</button></div></td></tr>`).join('')}</table>
      <h3>${esc(t('oshaForms'))}</h3><div class="row"><button id="f300">${esc(t('v300'))}</button><button id="f300a">${esc(t('v300a'))}</button></div>""")
rep("""    $('#h').onclick = () => go('home'); $('#rb').onclick = () => rebuildLog(YEAR);
    $('#dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(buildWorkbook(YEAR, list)); a.download = logName(YEAR); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };""",
    """    $('#h').onclick = () => go('home'); app().querySelectorAll('[data-rb]').forEach(b => b.onclick = () => rebuildLog(YEAR, b.dataset.rb));
    app().querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { const ty = b.dataset.dl, a = document.createElement('a'); a.href = URL.createObjectURL(buildLog(YEAR, ty, await loadYear(YEAR, ty))); a.download = logName(YEAR, ty); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });""")
rep("SETTINGS.yearEnd[YEAR] = o; await saveSettings(); await rebuildLog(YEAR); };", "SETTINGS.yearEnd[YEAR] = o; await saveSettings(); await rebuildLog(YEAR, 'EI'); };")
rep("const a = VIEW.arg, year = a.caseNo ? +a.caseNo.slice(0, 4) : YEAR, list = await loadYear(year);", "const a = VIEW.arg, year = a.caseNo ? +a.caseNo.slice(0, 4) : YEAR, list = await loadYear(year, 'EI');")

# ---- about + sources ----
rep("""      ${STEPS.map(s => `<h3>${esc(L(s.t))}</h3><table><tr><th>${esc(t('field'))}</th><th>${esc(t('source'))}</th></tr>${s.fields.map(f => `<tr><td>${esc(L(f.l))}</td><td>${esc(srcText(f))}</td></tr>`).join('')}</table>`).join('')}""",
    """      ${Object.values(TYPES).map(T => `<h2 style="margin-top:22px">${esc(L(T.t))}</h2>` + T.steps.map(s => `<h3>${esc(L(s.t))}</h3><table><tr><th>${esc(t('field'))}</th><th>${esc(t('source'))}</th></tr>${srcFields(s).map(f => `<tr><td>${esc(L(f.l))}</td><td>${esc(srcText(f))}</td></tr>`).join('')}</table>`).join('')).join('')}""")
rep("""  for (const s of STEPS) m += `\\n### ${s.t[0]}\\n\\n| Field | Source type | Citation or note |\\n|---|---|---|\\n` + s.fields.map(f => { const [k, c] = f.src.split('|'); return `| ${f.l[0]} | ${SRC_KIND[k]} | ${c || ''} |`; }).join('\\n') + '\\n';
  m += '\\n## Help notes\\n\\n| Field | Help note | Based on |\\n|---|---|---|\\n' + ALL_FIELDS.filter(f => f.help).map(f => `| ${f.l[0]} | ${f.help[0]} | ${f.src.split('|')[1] || SRC_KIND[f.src[0]]} |`).join('\\n') + '\\n';""",
    """  for (const T of Object.values(TYPES)) { m += `\\n### ${T.t[0]} form\\n`; for (const s of T.steps) m += `\\n#### ${s.t[0]}\\n\\n| Field | Source type | Citation or note |\\n|---|---|---|\\n` + srcFields(s).map(f => { const [k, c] = f.src.split('|'); return `| ${f.l[0]} | ${SRC_KIND[k]} | ${c || ''} |`; }).join('\\n') + '\\n'; }
  m += '\\n## Help notes\\n\\n| Form | Field | Help note | Based on |\\n|---|---|---|---|\\n' + Object.values(TYPES).flatMap(T => T.steps.flatMap(srcFields).filter(f => f.help).map(f => `| ${T.t[0]} | ${f.l[0]} | ${f.help[0]} | ${f.src.split('|')[1] || SRC_KIND[f.src[0]]} |`)).join('\\n') + '\\n';""")

# ---- demo ----
rep("""  for (const inc of list) { const td2 = await typeDir(y, true), all = await loadYear(y); inc.caseNo = `${y}-EI-${String(all.length + 1).padStart(3, '0')}`; const p = inc.data.empName.split(' '); inc.folder = safeName(`${inc.caseNo} ${inc.data.injuryDate} ${inc.data.privacy === 'yes' ? 'Privacy Case' : p[1] + ' ' + p[0][0]}`); const dir = await td2.getDirectoryHandle(inc.folder, { create: true }); const copy = { ...inc }; delete copy.folder; await writeFile(dir, `${inc.caseNo} data.json`, JSON.stringify(copy, null, 2)); await writeFile(dir, `${inc.caseNo} Incident Report.html`, reportDoc(inc, 'en')); }
  await rebuildLog(y, true);""", """  const f = iso(dn - 20);
  list.push({ schema: 1, tool: 'Incident Intake ' + VERSION + ' (sample)', type: 'VA', year: y, lang: 'en', createdAt: f + 'T12:00:00.000Z', linked: [], updates: [], amendments: [], files: [], signature: { name: 'Morgan Lee', title: 'Operations Manager', phone: '555-0100', at: f + 'T12:00:00.000Z', drawn: '' },
    data: { dateReported: f, reporterName: 'Morgan Lee', reporterTitle: 'Operations Manager', reporterPhone: '555-0100', location: 'Delivery route', incidentDate: f, incidentTime: '14:10', accidentPlace: 'Example Ave and 2nd Street, Springfield, CA', weather: 'rain', road: 'wet', light: 'day', direction: 'East on Example Ave', whatHappened: 'Our van was stopped at a red light. A sedan behind it did not stop in time and struck the rear bumper.', driverName: 'Riley Brooks', driverIsEmployee: 'yes', driverLicense: 'X0000000', driverLicenseState: 'CA', onBusiness: 'yes', vehOwner: 'company', vehYear: '2021', vehMake: 'Example', vehModel: 'Cargo Van', vehPlate: '0EXM000 CA', vehVin: '00000000000000000', vehUnit: '3', vehDamage: 'Rear bumper dented, left tail light cracked.', drivable: 'yes', otherInvolved: 'yes', otherParties: [{ role: 'driver', name: 'Pat Sample', phone: '555-0144', vehicle: '2018 Example Sedan, gray', plate: '0SMP000 CA', insurer: 'Example Mutual (made up)', policy: 'EX-000000', damage: 'Front bumper and hood damage. No injury reported.' }], anyoneInjured: 'no', policeCalled: 'yes', policeAgency: 'Springfield Police (made up)', policeReport: '00-000000', citations: 'yes', citedWho: 'Other driver, following too closely', reportedCarrier: 'yes', carrierDate: f, claimNo: 'CLM-000000', factors: 'Wet road. Other driver following too closely.', corrective: 'None needed for our driver. Reminder to all drivers to photograph the other insurance card.' } });
  for (const inc of list) await saveIncident(inc, [], true);""")

rep("Incident Records/\n  settings.json", "Incident Records/\n  settings.json", 0) if False else None
io.open(p, 'w', encoding='utf-8').write(s)
print('patched ok', len(s))
