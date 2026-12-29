# Guide

The details behind [Incident Intake](../README.md). It gives general information, not legal advice. See the [disclaimer](../README.md#disclaimer).

## What it does

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="../assets/outcome.png" alt="The outcome step of the employee injury form, with a 24 hour OSHA reporting notice and a recordability suggestion">
      <p><b>It suggests. You decide.</b><br>The form asks the OSHA questions in plain words, flags the 8 hour and 24 hour reporting rules, and suggests whether a case is recordable. It never fills in the answer. The final call is yours.</p>
    </td>
    <td width="50%" valign="top">
      <img src="../assets/vehicle.png" alt="The other parties step of the vehicle accident form, with fields for the other driver, vehicle and insurance">
      <p><b>Vehicle accidents with as many other parties as you need.</b><br>Other drivers, their vehicles and their insurance, the police report, and a photo checklist. If an employee was hurt, one click starts a linked injury report.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="../assets/property.png" alt="The what happened step of the property damage form, filled in with a made up theft of a rented generator">
      <p><b>Property damage or loss.</b><br>Fire, water, weather, theft, vandalism and the rest. It asks who found it, when it was last known to be fine, what was done to stop more damage, and whether there is camera footage to save.</p>
    </td>
    <td width="50%" valign="top">
      <img src="../assets/visitor.png" alt="The conditions step of the non-employee injury form, filled in with a made up park guest who slipped on a wet walkway">
      <p><b>Injured customers, visitors and vendors.</b><br>Who they are and why they were here, what happened in plain facts, the floor, lighting and warning signs, first aid offered, and whether they turned down help. Help notes distinguish observations from witness accounts.<br><em lang="es">Las notas de ayuda distinguen las observaciones de los relatos de los testigos.</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="../assets/spanish.png" alt="The first step of the employee injury report in Spanish. Primer paso del reporte de lesión de un empleado en español.">
      <p><b>English and Spanish.</b><br>One switch at the top. Typed answers stay in the language in which they were entered. / Las respuestas escritas se conservan en el idioma original.</p>
    </td>
    <td width="50%" valign="top">
      <img src="../assets/form300.png" alt="An OSHA Form 300 equivalent built from the sample incidents, with a privacy case shown without a name">
      <p><b>OSHA 300, 300A and 301 equivalents.</b><br>Built from your reports. Days away from work and days of job transfer or restriction are counted from short case updates, with the 180 day cap. Privacy cases keep the name off the log.</p>
    </td>
  </tr>
</table>

## Do you need OSHA logs at all?

Setup asks for the most employees your whole company had at any one time last calendar year. The Logs screen then says what that means for you.

| Your company | OSHA Forms 300, 300A and 301 |
|---|---|
| 10 or fewer employees at all times last calendar year | Not required, unless OSHA or the Bureau of Labor Statistics tells you in writing to keep them (29 CFR 1904.1) |
| More than 10 at any time | Required, unless your establishment is in a low hazard industry OSHA lists as partly exempt (29 CFR 1904.2, Appendix A to Subpart B). The tool does not check that list |

OSHA requires employers of every size to report a work-related death within 8 hours, and an in-patient hospitalization, an amputation or the loss of an eye within 24 hours (29 CFR 1904.39). State plans can be stricter. The tool keeps the incident record and the log either way.

## Incident types

| Type | Status |
|---|---|
| Employee injury or illness | Built |
| Vehicle accident | Built |
| Property damage or loss | Built |
| Non-employee injury (customer, visitor, vendor) | Built |

## What it saves

```
Incident Records/
  settings.json
  draft.json                 (only while a report is unfinished)
  2026/
    Employee Injury/
      2026 Employee Injury Log.xlsx
      2026 OSHA 301 Data (confidential).xlsx
      2026 Privacy Case List (confidential).xlsx
      2026-EI-001 2026-06-05 Smith J/
        2026-EI-001 Incident Report.html
        2026-EI-001 data.json
        2026-EI-001 photo 01.jpg
    Vehicle Accident/
      2026 Vehicle Accident Log.xlsx
      2026-VA-001 2026-06-25 Unit 3/
        2026-VA-001 Incident Report.html
        2026-VA-001 data.json
        2026-VA-001 photo 01.jpg
    Property Damage/
      2026 Property Damage Log.xlsx
      2026-PD-001 2026-06-30 Water/
        2026-PD-001 Incident Report.html
        2026-PD-001 data.json
        2026-PD-001 photo 01.jpg
    Non-Employee Injury/
      2026 Non-Employee Injury Log.xlsx
      2026-TP-001 2026-07-07 Public J/
        2026-TP-001 Incident Report.html
        2026-TP-001 data.json
        2026-TP-001 photo 01.jpg
```

Reports are filed by the year the incident happened. The `data.json` files are the source of truth, and the Excel log is rebuilt from them every time something changes, so don't type in the log. Submitted reports lock. Changes go through **Correct or change**, which keeps a history of what changed, who changed it and why.

The yearly employee injury log holds no home addresses or birth dates. Those sit in the 301 data file, and names of privacy cases sit in the privacy case list. Both are marked confidential and saved as their own files, so the log can be shared on its own. The Logs screen also has a download that holds only the 300, and a note on who can ask for records and how fast. A privacy case's folder is named `Privacy Case` in place of the employee's name.

A report in progress is kept in the records folder as `draft.json`, so a closed tab or a reload does not lose it. The home screen offers to continue or discard it. Attached files are added again before submitting.

Nothing is ever deleted by the tool. A case update or a whole report entered by mistake is voided with a name and a reason. A voided update stays in the history, lined out. A voided report leaves the logs and OSHA forms, moves to a Voided sheet in the yearly log, keeps its folder, and can be restored. A report filed under the wrong year is voided and a corrected copy started from the same answers.

Sample files, built from the made up demo data and marked SAMPLE, are in [samples/](../samples/).
