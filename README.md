<p align="center">
  <img src="assets/banner.png" alt="Incident Intake. A free incident form for small businesses. One file you double click. No install, no account, no cloud." width="100%">
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0f5e75">
  <img alt="No server, no account" src="https://img.shields.io/badge/server-none-0f5e75">
  <img alt="No outside libraries" src="https://img.shields.io/badge/outside%20libraries-none-0f5e75">
  <img alt="English and Spanish" src="https://img.shields.io/badge/languages-English%20%7C%20Espa%C3%B1ol-0f5e75">
  <img alt="Status: early draft" src="https://img.shields.io/badge/status-early%20draft%20v0.4.9-8a5a00">
</p>

Something happens at work. Somebody gets hurt, a truck gets hit, or a customer slips at the front door. Six months later the insurance company asks what day it was, and nobody remembers.

Incident Intake is for the business that has no form for that. You double click one file, answer guided questions, and it files the report in a folder on your own computer. It keeps a yearly Excel log up to date and prints equivalents of OSHA Forms 300, 300A and 301.

It is an early draft. It was built with an AI coding assistant and has been checked by automated tests on made up data. No person has used it for real records yet, and no lawyer or safety professional has reviewed it. The table below says what is still open.

The tool sends nothing anywhere. There is no server, no account and no subscription. Where your records folder lives is up to you: a folder inside OneDrive, iCloud, Dropbox or Google Drive is copied to that service.

## Not yet checked

Before you trust it with real records, these are still open, and the build log tracks them:

| Open item | Note |
|---|---|
| Saving into a folder picked by a person | Tested through the browser's private test folder so far |
| Opening the logs in Microsoft Excel | Opened with two other spreadsheet readers so far |
| On-device translation button | Optional, and untested |
| Spanish wording | Needs a fluent reviewer |
| Review by people | None yet. No safety professional, attorney, or small business owner has reviewed it |
| AI review | Run three times. Each time, five AI reviewers that had not seen the project read it cold. The fixes from the first run are in. The third run, on v0.4.8, found 5 blockers. The first of its three fix batches is in (v0.4.9), and two are open |
| Legal review | Not done |

<p align="center">
  <img src="assets/home.png" alt="The home screen with seven made up sample incidents, their work status, days away and days restricted" width="820">
</p>

<p align="center"><sub>Every name, business and number in these pictures is made up.</sub></p>

## Try it in two minutes

1. Download [`incident-intake.html`](incident-intake.html). On that page, use the download button at the top right.
2. Double click the file. It opens in Google Chrome or Microsoft Edge on a computer.
3. Click **Try the demo first**. You can look around and nothing is saved.
4. When you're ready to use it for real, click **Pick my records folder** and choose a folder such as `Incident Records`.

Firefox, Safari, phones and tablets are not supported, because they can't save into a folder on your computer.

## Using it tomorrow

The first day is the easy one. This is what the second day and the second year look like.

| When | What to do |
|---|---|
| You open the file again | Click **Reconnect to folder**. The browser asks once more for permission to use your records folder. If it doesn't offer that, click **Pick my records folder** and choose the same folder. Nothing is lost, because everything lives in the folder |
| A report has something open | The home list tags an employee injury **To do** when the carrier report or its date is missing, or an answer is marked "Not known yet". The report's To do box also lists a missing claim number, but that alone does not trigger a home-list tag |
| Someone is still off work or on light duty | The home list tags the case **Needs an update** once the expected return date has passed or the 180 day cap is reached. Add a short case update |
| Back up | Copy the whole records folder somewhere safe, on a schedule you will keep. The tool does not back anything up |
| A new computer | Copy the records folder and `incident-intake.html` over, open the file, and pick the folder |
| A newer version of the tool | Replace `incident-intake.html` with the new file. Your records are in the folder and are not touched. The version and its date are under **About and sources** |
| A shared computer | The browser remembers the last reporter name, title, phone and location to fill them in next time. Other HTML files opened from the same computer can read what a browser keeps for local files, so the records folder is remembered only if you tick "Remember my records folder on this computer" on the welcome screen. Leave it off on a shared computer. An attached file that a browser would open as a web page, such as .html or .svg, is saved with .txt added |

## What it does

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/outcome.png" alt="The outcome step of the employee injury form, with a 24 hour OSHA reporting notice and a recordability suggestion">
      <p><b>It suggests. You decide.</b><br>The form asks the OSHA questions in plain words, flags the 8 hour and 24 hour reporting rules, and suggests whether a case is recordable. It never fills in the answer. When you answer No where it suggested Yes, it asks who decided and why, and keeps that on the log. The final call is yours, and every note that bears on it says to check with your attorney, your insurance carrier, or your claims administrator (TPA).</p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/vehicle.png" alt="The other parties step of the vehicle accident form, with fields for the other driver, vehicle and insurance">
      <p><b>Vehicle accidents with as many other parties as you need.</b><br>Other drivers, their vehicles and their insurance, the police report, and a photo checklist. If an employee was hurt, one click starts a linked injury report.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/property.png" alt="The what happened step of the property damage form, filled in with a made up theft of a rented generator">
      <p><b>Property damage or loss.</b><br>Fire, water, weather, theft, vandalism and the rest. It asks who found it, when it was last known to be fine, what was done to stop more damage, and whether there is camera footage to save.</p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/visitor.png" alt="The conditions step of the non-employee injury form, filled in with a made up park guest who slipped on a wet walkway">
      <p><b>Injured customers, visitors and vendors.</b><br>Who they are and why they were here, what happened in plain facts, the floor, lighting and warning signs, first aid offered, and whether they turned down help. Help notes remind you not to discuss fault or promise to pay bills.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="assets/spanish.png" alt="The same form shown in Spanish">
      <p><b>English and Spanish.</b><br>One switch at the top. Logs and OSHA forms always print in English, and typed answers are kept exactly as written. A report with an answer typed in Spanish is tagged, so whoever reads the log knows to have it translated.</p>
    </td>
    <td width="50%" valign="top">
      <img src="assets/form300.png" alt="An OSHA Form 300 equivalent built from the sample incidents, with a privacy case shown without a name">
      <p><b>OSHA 300, 300A and 301 equivalents.</b><br>Built from your reports. Days away from work and days of job transfer or restriction are counted from short case updates, with the 180 day cap. Privacy cases keep the name off the log.</p>
    </td>
  </tr>
</table>

## How it works

```mermaid
flowchart LR
    A([Something happens]) --> B[Open the file]
    B --> C[Pick the incident type]
    C --> D[Answer the guided questions]
    D --> E[Add photos, type your name, submit]
    E --> F[(Report saved in your folder)]
    F --> G[Yearly Excel log rebuilt]
    F --> H[OSHA form equivalents ready to print]
    F --> I[Short case updates until the person is back to full duty]
    I --> G
```

More diagrams are in [docs/FLOWCHARTS.md](docs/FLOWCHARTS.md).

## Do you need OSHA logs at all?

Setup asks for the most employees your whole company had at any one time last calendar year. The Logs screen then says what that means for you.

| Your company | OSHA Forms 300, 300A and 301 |
|---|---|
| 10 or fewer employees at all times last calendar year | Not required, unless OSHA or the Bureau of Labor Statistics tells you in writing to keep them (29 CFR 1904.1) |
| More than 10 at any time | Required, unless your establishment is in a low hazard industry OSHA lists as partly exempt (29 CFR 1904.2, Appendix A to Subpart B). The tool says what a NAICS code is and links the lookup and OSHA's list. It does not check the list for you |

Every employer, at any size, still has to report a work-related death to OSHA within 8 hours, and an in-patient hospitalization, an amputation or the loss of an eye within 24 hours (29 CFR 1904.39). State plans can differ. When the State you typed in setup runs its own OSHA approved State Plan for private employers, the tool says so in bold and links to that plan. It does not know any state's rules. The tool keeps the incident record and the log either way.

The answer depends on the headcount you type. Setup says who to count, in the words of 29 CFR 1904.1 and 1904.31.

This section is a guide, not a decision. Before you decide whether to report or record, check with your attorney, your insurance carrier, or your claims administrator (TPA).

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
      2026-EI-001 2026-03-10 Doe J/
        2026-EI-001 Incident Report.html
        2026-EI-001 data.json
        2026-EI-001 photo 01.jpg
    Vehicle Accident/
      2026 Vehicle Accident Log.xlsx
      2026-VA-001 2026-04-22 Unit 3/
        2026-VA-001 Incident Report.html
        2026-VA-001 data.json
        2026-VA-001 photo 01.jpg
    Property Damage/
      2026 Property Damage Log.xlsx
      2026-PD-001 2026-05-02 Water/
        2026-PD-001 Incident Report.html
        2026-PD-001 data.json
        2026-PD-001 photo 01.jpg
    Non-Employee Injury/
      2026 Non-Employee Injury Log.xlsx
      2026-TP-001 2026-06-14 Public J/
        2026-TP-001 Incident Report.html
        2026-TP-001 data.json
        2026-TP-001 photo 01.jpg
```

Reports are filed by the year the incident happened. The `data.json` files are the source of truth, and the Excel log is rebuilt from them every time something changes, so don't type in the log. Submitted reports lock. Changes go through **Correct or change**, which keeps a history of what changed, who changed it and why.

The yearly employee injury log holds no home addresses or birth dates. Those sit in the 301 data file, and names of privacy cases sit in the privacy case list. Both are marked confidential and saved as their own files. The yearly log still holds more than the 300, because the full incident log and the case updates are in it, so the Logs screen has a separate download with the 300 alone. A note there lists who can ask for which record and how fast (29 CFR 1904.35 and 1904.40). A privacy case's folder is named `Privacy Case` in place of the employee's name.

A report in progress is kept in the records folder as `draft.json`, so a closed tab or a reload does not lose it. The home screen offers to continue or discard it. Attached files are added again before submitting.

No saved report is ever deleted by the tool. A case update or a whole report entered by mistake is voided with a name and a reason. A voided update stays in the history, lined out. A voided report leaves the logs and OSHA forms, moves to a Voided sheet in the yearly log, keeps its folder, and can be restored. A report filed under the wrong year gets a corrected copy: the copy starts from the same answers and case updates, and the original is voided when the copy is saved. The one folder the tool removes is one a failed save left half written, with no case file in it, when you discard the unfinished report.

Use one window at a time on a records folder. If a second window or computer changes the same report first, the tool refuses the save and says so, and a correction is merged into the newer version for you to check.

Sample files, built from the made up demo data and marked SAMPLE, are in [samples/](samples/): the four yearly logs, the 301 data file, and a printed incident report.

## What it does not do

- It does not send anything anywhere.
- It does not report to OSHA, your insurance carrier, or anyone else. That includes OSHA's electronic submission of yearly numbers (29 CFR 1904.41). The year end note says who has to submit and links to OSHA's page.
- It does not know your state's rules. It links to your State Plan when the State you typed has one.
- It does not file a workers' compensation claim. The employee injury form reminds you to report to your carrier and keeps the date and the claim number.
- It does not split one records folder into a log per location. OSHA wants a separate 300 and 300A for each establishment expected to operate a year or longer (29 CFR 1904.30), so use one records folder for each.
- It does not decide whether a case is OSHA recordable. It suggests, you decide.
- It does not send reminders. The To do box and the tags on the home list show what is open, but only when you open the tool.
- It does not replace a full risk management information system. If you have many locations or a dedicated claims person, you have outgrown this.

## Where the content comes from

Everything in this tool comes from public OSHA sources, general industry practice, and the author's general risk management knowledge. No employer or client data, forms, or proprietary material was used.

| File | What it shows |
|---|---|
| [docs/SOURCES.md](docs/SOURCES.md) | Every field, rule and help note, each with the kind of source it has |
| [docs/BUILD-LOG.md](docs/BUILD-LOG.md) | A dated log of how the tool was built, including the AI assisted process |
| [docs/FLOWCHARTS.md](docs/FLOWCHARTS.md) | The design, as diagrams |

What "source" means depends on the item. The OSHA rules, and the 39 form fields that come from an OSHA form or rule, carry a citation you can look up. The other 186 fields are not OSHA fields: 51 are things the author asked the tool to capture, and 135 are common incident report questions proposed during the build. Those are labelled that way and carry no citation, because there is no single public document behind them.

The same source list is inside the tool under **About and sources**. All demo, sample and test data is made up.

## Disclaimer

**Not legal advice.** Incident Intake is a free tool for keeping your own incident records. It is not legal, safety, or insurance advice, and using it does not make your business compliant with OSHA or any other law.

It is based on federal OSHA injury and illness recordkeeping rules (29 CFR Part 1904). Rules change, and this tool may be out of date or wrong. Check the current rules yourself at [osha.gov/recordkeeping](https://www.osha.gov/recordkeeping).

**Please note: some states have different or additional requirements. Check with your state OSHA program at [osha.gov/stateplans](https://www.osha.gov/stateplans).**

This tool is free and open source, provided as is, with no warranty of any kind. Because it is open source, you may run into bugs. Check everything it produces before you rely on it.

It does not report anything to OSHA, your insurance carrier, or anyone else. Your business owns and is responsible for its records, their accuracy, their security, and meeting every federal, state, and local requirement. When in doubt, talk to your attorney, insurance carrier, or a safety professional.

If you would like help setting it up or tailoring it to your business, reach out at [info@raxarisk.com](mailto:info@raxarisk.com).

These records hold medical details, birth dates, home addresses and driver's license numbers. Keep the folder somewhere only the right people can open, and back it up. The tool sends nothing anywhere, but a records folder inside OneDrive, iCloud, Dropbox, Google Drive or a shared drive is copied to that service and to anyone who shares the folder.

## Change it

MIT licensed. Use it, change it, have your developer tailor it. The whole tool is one readable HTML file with no outside libraries.

| Command | What it does |
|---|---|
| `npm install` | Gets Playwright, the browser test runner. Only needed for the two commands below |
| `npm test` | Runs the automated check in a headless browser, on made up data |
| `npm run screenshots` | Retakes the pictures in `assets/` from the demo |


## Author

Built by RaxaRisk, LLC. If you'd like help tailoring this to your business, get in touch.
