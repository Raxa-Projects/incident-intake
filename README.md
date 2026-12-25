<p align="center">
  <img src="assets/banner.png" alt="Incident Intake. A free incident form for small businesses. One file you double click. No install, no account, no cloud." width="100%">
</p>

<p align="center"><a href="https://github.com/Raxa-Projects/incident-intake/actions/workflows/tests.yml"><img src="https://github.com/Raxa-Projects/incident-intake/actions/workflows/tests.yml/badge.svg" alt="Tests"></a> <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-brightgreen" alt="Contributions welcome"></a> <a href="https://github.com/Raxa-Projects/incident-intake/issues?q=is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/Raxa-Projects/incident-intake/good%20first%20issue?label=good%20first%20issues" alt="Good first issues"></a></p>

<p align="center">License: MIT · Works offline / Funciona sin conexión · No outside libraries / Sin bibliotecas externas · English / Español · Early draft / Borrador v0.4.6</p>

Something happens at work. Somebody gets hurt, a truck gets hit, or a customer slips at the front door. Six months later the insurance company asks what day it was, and nobody remembers.

Incident Intake is for the business that has no form for that. You double click one file, answer guided questions, and it files the report in a folder on your own computer. It keeps a yearly Excel log up to date and prints equivalents of OSHA Forms 300, 300A and 301.

The tool sends nothing anywhere. There is no server, no account and no subscription. Where your records folder lives is up to you: a folder inside OneDrive, iCloud, Dropbox or Google Drive is copied to that service.

<p align="center">
  <img src="assets/home.png" alt="The redesigned case list shows seven sample incidents, four marked for review, work status and OSHA log details. La lista muestra siete incidentes de ejemplo, cuatro por revisar, el estado laboral y el registro de OSHA." width="820">
</p>

<p align="center"><sub>Choose <b>Needs review</b> to see cases with pending tasks. All case data shown here is fictional.<br><em lang="es">Elija <b>Por revisar</b> para ver los casos con tareas pendientes. Todos los datos de los casos son ficticios.</em></sub></p>

> [!IMPORTANT]
> This is an early draft. It has had no human or legal review yet. Read [what's not checked yet](#not-yet-checked) and the [disclaimer](#disclaimer) before you use it for real records.

## Try it in two minutes

1. Download [`incident-intake.html`](incident-intake.html). On that page, use the download button at the top right.
2. Double click the file. It opens in Google Chrome or Microsoft Edge on a computer.
3. Click **Try the demo first**. You can look around and nothing is saved.
4. When you're ready to use it for real, click **Pick my records folder** and choose a folder such as `Incident Records`.

Firefox, Safari, phones and tablets are not supported, because they can't save into a folder on your computer.

## Features

Incident Intake gives general information based on OSHA's published rules. It is not legal advice. If you're unsure how a rule applies to your business, consult an attorney.<br><em lang="es">Incident Intake ofrece información general basada en las normas publicadas por OSHA. No es asesoramiento legal. Si tiene dudas sobre cómo se aplica una norma a su negocio, consulte a un abogado.</em>

- Four guided forms: employee injury, vehicle accident, property damage, and customer or visitor injury
- Suggests whether a case is OSHA recordable. You make the call
- Flags the 8 hour and 24 hour OSHA reporting rules
- Counts days away and restricted days from short case updates
- Keeps a yearly Excel log, plus equivalents of OSHA Forms 300, 300A and 301
- Works in English and Spanish / Funciona en inglés y español

<details>
<summary><b>See all the screens / Ver las pantallas</b></summary>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/features/guided-intake.png" alt="Spanish incident details step with the English and Español switch. Formulario en español con el selector English/Español.">
      <p>Switch between English and Spanish at any step of guided intake.<br><em lang="es">Cambie entre inglés y español en cualquier paso del formulario.</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/features/recordability.png" alt="Outcome checklist and recordability suggestion above an unanswered log decision. Lista de consecuencias y sugerencia de registro antes de la decisión pendiente.">
      <p>The tool suggests whether to record the case. The owner chooses the answer.<br><em lang="es">La herramienta sugiere si se debe registrar el caso. El responsable decide.</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/features/osha-call.png" alt="OSHA reporting banner with both federal deadlines and the state-plan notice. Aviso con ambos plazos federales y la nota del plan estatal.">
      <p>The OSHA call banner flags 8 hours for a death and 24 hours for in-patient hospitalization, amputation or loss of an eye. State-plan guidance appears where applicable.<br><em lang="es">El aviso señala 8 horas para una muerte y 24 para hospitalización como paciente internado, amputación o pérdida de un ojo. Incluye el aviso estatal cuando corresponde.</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/features/review-sign.png" alt="Typed sample signature, checked report certification and Sign and submit button. Firma escrita, certificación marcada y botón para firmar y guardar.">
      <p>A typed name and the tool’s own certification are required to save and lock each report.<br><em lang="es">Cada informe se guarda y se bloquea tras escribir el nombre y marcar la certificación propia de la herramienta.</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/features/case-updates.png" alt="Case update showing seven days away and fourteen on restricted duty. Actualización con siete días de ausencia y catorce de trabajo restringido.">
      <p>Work-status updates count days away and days of job transfer or restriction (light duty), up to 180 days combined.<br><em lang="es">Las actualizaciones cuentan los días de ausencia y de traslado o restricción laboral, hasta un total de 180 días.</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/features/carrier-follow-up.png" alt="To do reminder and fields for the carrier report date and claim number. Recordatorio y campos para la fecha de notificación y el número de reclamo.">
      <p>The To do box prompts follow-up with the carrier. Add the report date and claim number from the case.<br><em lang="es">La sección Pendiente recuerda el seguimiento con la aseguradora. Anote la fecha de notificación y el número de reclamo.</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/features/logs-and-forms.png" alt="Excel and 300-only downloads, OSHA form controls and the 300A executive certification. Descargas de Excel y del 300 por separado, formularios OSHA y certificación del 300A.">
      <p>Download Excel logs or the 300 alone. Open the 300, 301 and 300A equivalents, including the required company executive certification on the 300A (29 CFR 1904.32).<br><em lang="es">Descargue los registros de Excel o solo el 300. Consulte los equivalentes 300, 301 y 300A, con la certificación ejecutiva exigida para el 300A (29 CFR 1904.32).</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/features/records-access.png" alt="Records-access panel listing eligible requesters, records and response deadlines. Panel con solicitantes autorizados, registros y plazos de entrega.">
      <p>See who may request each record and when a copy is due (29 CFR 1904.35 and 1904.40).<br><em lang="es">Consulte quién puede solicitar cada registro y el plazo de entrega (29 CFR 1904.35 y 1904.40).</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/features/privacy-case.png" alt="Employee name column on the OSHA 300 showing Privacy case in place of a name. Columna del nombre en el registro OSHA 300 con la indicación de caso de privacidad.">
      <p>For a privacy concern case, the 300 shows “Privacy case” in the employee’s name column.<br><em lang="es">En un caso de privacidad, el 300 sustituye el nombre del empleado por «Privacy case».</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/features/corrections-and-voids.png" alt="Change history with original and revised estimates above the dated void history. Historial con el costo anterior y el corregido, seguido del historial de anulación.">
      <p>Corrections keep the original and revised answers, author, date and reason. Voiding keeps the record and its history.<br><em lang="es">Cada corrección conserva ambas respuestas, el autor, la fecha y el motivo. La anulación conserva el registro y su historial.</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/features/incident-types.png" alt="Incident selection screen with buttons for all four forms. Pantalla de selección con los cuatro tipos de incidente.">
      <p>Alongside employee injuries, separate forms cover vehicle accidents, property damage or loss, and non-employee injuries.<br><em lang="es">Además de lesiones de empleados, hay formularios para accidentes de vehículos, daños o pérdidas de bienes y lesiones de terceros.</em></p>
    </td>
  </tr>
</table>

</details>

## How it works

```mermaid
flowchart LR
    A([Something happens]) --> B[Open the file]
    B --> C[Pick the incident type]
    C --> D[Answer the guided questions]
    D --> E[Add photos, sign, submit]
    E --> F[(Report saved in your folder)]
    F --> G[Yearly Excel log rebuilt]
    F --> H[OSHA form equivalents ready to print]
    F --> I[Short case updates until the person is back to full duty]
    I --> G
```

[Read the full guide](docs/GUIDE.md) for each form, whether you need OSHA logs, and what gets saved where. More diagrams are in [docs/FLOWCHARTS.md](docs/FLOWCHARTS.md).

## Using it tomorrow

Double click `incident-intake.html` again. Click **Pick my records folder** and choose the same records folder. If you ticked "Remember my records folder on this computer", click **Reconnect to folder** instead when the browser asks. Open a case from Home to add a carrier report date, claim number, or case update.

In the records folder, open the year, then the incident type. Each case has its own folder with the printable report, its data file, and any attachments. To back up your records, copy the entire records folder to a secure backup location after saving. The tool rebuilds the yearly Excel logs. Make corrections in the tool so your changes survive the next rebuild.

[Open a sample printed incident report made from the demo](samples/SAMPLE%20Employee%20Incident%20Report.html).

The browser remembers the last reporter’s name, title and phone for signing. A report uses the sole listed location automatically, or the business name if no location is listed. Other HTML files opened from the same computer can read what a browser keeps for local files, so the records folder is remembered only if you tick "Remember my records folder on this computer" on the welcome screen. Leave it off on a shared computer. An attached file that a browser would open as a web page, such as .html or .svg, is saved with .txt added.

## What it does not do

- It does not send anything anywhere.
- It does not report to OSHA, your insurance carrier, or anyone else.
- It does not file a workers' compensation claim. The employee injury form reminds you to report to your carrier and keeps the date and the claim number.
- It does not split one records folder into a log per location. OSHA wants a separate 300 and 300A for each establishment expected to operate a year or longer (29 CFR 1904.30), so use one records folder for each.
- It does not decide whether a case is OSHA recordable. It suggests, you decide.
- It does not send reminders.
- It does not replace a full risk management information system. If you have many locations or a dedicated claims person, you have outgrown this.

## Not yet checked

This is an early draft. Before you trust it with real records, these are still open, and the build log tracks them:

| Open item | Note |
|---|---|
| Saving into a folder picked by a person | Tested through the browser's private test folder so far |
| Opening the logs in Microsoft Excel | Opened with two other spreadsheet readers so far |
| On-device translation button | Optional, and untested |
| Spanish wording | Needs a fluent reviewer |
| AI review | Two rounds of review by AI reviewers, the same kind of AI that built the tool, not people. Fixes from the second round are going in batch by batch. No human or legal review yet. |
| Legal review | Requested, not completed yet |

## Where the content comes from

Everything in this tool comes from public OSHA sources, general industry practice, and the author's general risk management knowledge. No employer or client data, forms, or proprietary material was used.

| File | What it shows |
|---|---|
| [docs/SOURCES.md](docs/SOURCES.md) | Every field, rule and help note. Fields that come from an OSHA form or rule cite it. The rest are marked general industry practice. |
| [docs/BUILD-LOG.md](docs/BUILD-LOG.md) | A dated log of how the tool was built, including the AI assisted process |
| [docs/FLOWCHARTS.md](docs/FLOWCHARTS.md) | The design, as diagrams |

The same source list is inside the tool under **About and sources**. All demo, sample and test data is made up.

## Disclaimer

**Not legal advice.** Incident Intake is a free tool for keeping your own incident records. It is not legal, safety, or insurance advice, and using it does not make your business compliant with OSHA or any other law.

It is based on federal OSHA injury and illness recordkeeping rules (29 CFR Part 1904). Rules change, and this tool may be out of date or wrong. Check the current rules yourself at [osha.gov/recordkeeping](https://www.osha.gov/recordkeeping).

**Please note: some states have different or additional requirements. Check with your state OSHA program at [osha.gov/stateplans](https://www.osha.gov/stateplans).**

This tool is free and open source, provided as is, with no warranty of any kind. Because it is open source, you may run into bugs. Check everything it produces before you rely on it.

It does not report anything to OSHA, your insurance carrier, or anyone else. Your business owns and is responsible for its records, their accuracy, their security, and meeting every federal, state, and local requirement. When in doubt, talk to your attorney, insurance carrier, or a safety professional.

If you would like help setting it up or tailoring it to your business, reach out at [info@raxarisk.com](mailto:info@raxarisk.com).

These records hold medical details, birth dates, home addresses and driver's license numbers. Keep the folder somewhere only the right people can open, and back it up. The tool sends nothing anywhere, but a records folder inside OneDrive, iCloud, Dropbox, Google Drive or a shared drive is copied to that service and to anyone who shares the folder.

## Help build it

You don't need to code to help. Spanish reviewers, safety folks who can check a rule, and anyone who can open the sample logs in Excel are all needed right now.

| I want to... | Start here |
|---|---|
| Report something confusing or broken | [Bug report](../../issues/new?template=bug_report.yml) |
| Fix Spanish wording / Corregir el español | [Spanish wording](../../issues/new?template=spanish_wording.yml) |
| Check an OSHA rule or help note | [OSHA rule check](../../issues/new?template=osha_rule_check.yml) |
| Write code | [Good first issues](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22) and [CONTRIBUTING.md](CONTRIBUTING.md) |
| See what's next | [docs/ROADMAP.md](docs/ROADMAP.md) |

Please be kind. See the [code of conduct](CODE_OF_CONDUCT.md). Found a privacy or security problem? See [SECURITY.md](SECURITY.md).

## Change it

MIT licensed. Use it, change it, have your developer tailor it. The whole tool is one readable HTML file with no outside libraries.

The MIT license lets anyone use, copy, change and share this tool, as long as the copyright and license notice stay with it. See [LICENSE](LICENSE).

The license covers the code, not the RaxaRisk name. Please don't present this tool as your own original work, and don't use the RaxaRisk, LLC name or logo to say or suggest that you work for, partner with, or are endorsed by RaxaRisk. If you share a changed version, label it as your version.

| Command | What it does |
|---|---|
| `npm install` | Gets Playwright, the browser test runner. Only needed for the two commands below |
| `npm test` | Runs the automated check in a headless browser, on made up data |
| `npm run screenshots` | Retakes the pictures in `assets/` from the demo |

## Author

Built by RaxaRisk, LLC. The tool is free. If you'd like help setting it up or tailoring it to your business, RaxaRisk offers that as a separate paid service.
