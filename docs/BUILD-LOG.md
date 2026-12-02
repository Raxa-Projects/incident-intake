# Build log

A dated record of how Incident Intake was made. It is kept on purpose, so anyone can see what went in.

## How it was built

The author is a risk management professional and a beginner at code. The tool was built with an AI coding assistant (Claude, by Anthropic). The author described what was wanted and made the decisions. The assistant drafted the design, wrote the code, and checked the rules against public OSHA pages. A person approved each step before the next one started.

No employer or client data, forms, or proprietary material was given to the assistant or used at any point.

## Log

| Date | Step | Who | What happened | Inputs used |
|---|---|---|---|---|
| 2026-11-30 | Idea | Author | Described the tool out loud: a simple intake form for small businesses with no process, saved locally, feeding OSHA logs. Listed the fields a basic incident report needs. | Author's general risk management knowledge. The example in mind was a small business with no incident form at all. |
| 2026-11-30 | Plan | Assistant drafts, author approves | Four step plan: design brief, build employee injury flow, build other types, publish. Decisions: one HTML file, Chrome and Edge, calendar year, MIT license. | The author's request |
| 2026-11-30 | Design brief | Assistant drafts, author approves | Flowcharts, field tables mapped to OSHA forms, file naming, help notes, case update form for day counting. 11 decisions listed and approved. | General knowledge of 29 CFR 1904 and OSHA Forms 300, 300A, 301 |
| 2026-11-30 | Name and language | Author | Asked for a generic name with no company branding, and an English and Spanish switch. | Author's request |
| 2026-11-30 | Source check | Assistant | Fetched 29 CFR 1904.1, 1904.5, 1904.7, 1904.29, 1904.32, 1904.33, 1904.39 and the OSHA forms package from osha.gov and compared them to the brief. | osha.gov pages listed in SOURCES.md |
| 2026-11-30 | Build v0.1.0 | Assistant | Wrote `incident-intake.html`: setup, employee injury form, case updates, day counting, Excel log, OSHA equivalent forms, English and Spanish, demo with made up data. | The approved brief and the osha.gov pages |
| 2026-11-30 | Test | Assistant | Automated run in Chromium: demo from a double clicked file, full Spanish report saved to a browser folder, case update, amendment, Excel log opened by two spreadsheet readers, 29 checks passed. | Made up data only |
| 2026-12-01 | Go ahead | Author | Said to continue to the other incident types, one form at a time, each shown for approval. | Author's request |
| 2026-12-01 | Build v0.2.0 | Assistant | Reworked the tool to hold more than one incident type. Added the vehicle accident form: our driver and vehicle, repeatable other parties with insurance, injuries, police report, photo checklist, its own yearly Excel log. Added linked reports, so a crash with an injured employee leads into an injury report with shared details copied. | The approved brief. The author's list for this form: drivers, vehicles, other party insurance, police report, photos. Other questions are common accident report items |
| 2026-12-01 | Source check | Assistant | Fetched 29 CFR 1904.39 again and read paragraph (b)(3) on motor vehicle accidents on public streets. Added the exception to the OSHA reporting banner. | osha.gov |
| 2026-12-01 | Test | Assistant | Automated run extended to the vehicle form: two other parties, add and remove, linked injury report, amendment, vehicle Excel log opened by two spreadsheet readers. 45 checks passed. | Made up data only |
| 2026-12-01 | Repository | Assistant drafts, author approves | Author asked for a repository with a designed README. Created as a private repository first. Added the banner and screenshots (all taken from the built in demo, made up data), sample logs, and the scripts that retake the pictures. It stays private until the remaining forms, the author's review and the legal review are done. | Author's request. Screenshots of the tool's own demo |
| 2026-12-01 | Go ahead | Author | Said OK after seeing the vehicle form and asked for the repository. Taken as approval to continue to the next form. | Author's request |
| 2026-12-01 | Build v0.3.0 | Assistant | Added the property damage or loss form: what was damaged or lost and who owns it, cause, when it happened and who found it, how bad, emergency steps, police and fire, camera footage, insurance, its own yearly Excel log. An injured employee leads into a linked injury report, the same way as the vehicle form. | The approved brief's field list for this form, which is common property loss report items. No government form is behind it |
| 2026-12-01 | Test | Assistant | Automated run extended to the property form: a theft of leased equipment with an unknown date, required fields, Spanish wording, linked injury report, Excel log opened by two spreadsheet readers. 58 checks passed. | Made up data only |
| 2026-12-01 | Repository | Author asks, assistant does | Author asked for the repository to live under a different account name and moved it there. Same files, same commit history. It is still private. | Author's request |
| 2026-12-01 | Go ahead | Author | Approved the property damage or loss form. It was merged into the main branch. | Author's approval |
| 2026-12-01 | Source check | Assistant | Fetched 29 CFR 1904.31 from osha.gov and read paragraphs (a), (b)(2) and (b)(3): an employer records injuries to workers who are not on its payroll if it supervises them day to day. | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31 |
| 2026-12-01 | Build v0.4.0 | Assistant | Added the non-employee injury form for customers, visitors and vendors: the injured person and why they were here, what happened and what they said, conditions at the spot (floor or ground, lighting, weather, warning signs or cones, footwear), the injury as seen, first aid, ambulance, whether help was turned down, witnesses, photos, camera footage, insurance, its own yearly Excel log. Help notes say to record facts only and not to discuss fault or promise to pay bills. A help note sends supervised temp and contract workers to the employee injury form. | The approved brief's field list for this form, which is common premises incident report items. No government form is behind it. One help note from 29 CFR 1904.31 |
| 2026-12-01 | Test | Assistant | Automated run extended to the non-employee form: a delivery driver who rolled an ankle on a curb, required fields, Spanish wording, questions that appear only when they apply, printed report labels, Excel log opened by two spreadsheet readers. 76 checks passed. | Made up data only |
| 2026-12-01 | Decision | Author | All made up data must look made up at a glance: placeholder names such as John Doe and Sarah Smith, a business called Acme Corporation, a town called Anytown, and an amusement park as the setting. | Author's request |
| 2026-12-01 | Decision | Author | New disclaimer wording: not legal advice; based on federal OSHA rules with a link to osha.gov; a bold note that some states have different requirements; free and open source, so bugs are possible; not for sale; an address to write to for setup help. | Author's request |
| 2026-12-01 | Build v0.4.1 | Assistant | Replaced every sample incident, test, picture and sample log with the new made up data. Rewrote the disclaimer in English and Spanish on the welcome, setup and About screens and in the README. Added a note on the OSHA form screens that the forms follow federal rules and states can differ. Made the examples inside help notes general (knife, ladder, bank run). No questions were added or removed. | Author's decisions above; links to https://www.osha.gov/recordkeeping and https://www.osha.gov/stateplans checked the same day |
| 2026-12-01 | Test | Assistant | Automated run extended to the disclaimer: wording, both links, the bold state note, Spanish, the setup screen and the OSHA form screens. 82 checks passed. | Made up data only |
| 2026-12-01 | Fix | Assistant | The disclaimer line at the bottom of each saved report now reads as one short line in the report's language. The README banner picture and the tools folder were brought in line with the new sample data. 83 checks passed. | Found by an outside review of v0.4.1 |
| 2026-12-01 | Review | Assistant runs, author reads | Outside review of v0.4.1: five fresh reviewers with no knowledge of the project, each acting as a business of about 10 employees. They found gaps and ranked them. Nothing was changed without the author's say so. | The repository as it stood. Made up data only |
| 2026-12-01 | Decision | Author | Approved the first batch of fixes from the review, the ones about OSHA safety. The other batches wait for a separate go ahead. | Author's approval |
| 2026-12-01 | Source check | Assistant | Read 29 CFR 1904.4, 1904.5, 1904.7(b)(5), 1904.8, 1904.29(b)(3) and (b)(4), 1904.33(b)(1) and 1904.39(a) and (b)(1) to (b)(11) on osha.gov and compared them to the wording in the tool. | osha.gov pages listed in SOURCES.md |
| 2026-12-01 | Build v0.4.2 | Assistant | Six fixes. After a case update that shows days away from work, a job transfer or restriction, or a death on a case that is off the log, the tool now asks whether to add it and keeps the answer, the name and the reason. The OSHA call banner no longer disappears when work related is answered No. The log question is never filled in by the tool, and a contaminated sharps question was added. The first aid help note carries OSHA's complete list. The banner says when the clock starts, how to report, and that a voicemail does not count; the road exception shows only on vehicle cases; the admission question covers any length of stay. The 7 day note and the form footers no longer suggest that saving or printing is enough, and the 301 screen lists blank items. | The review findings and the osha.gov pages |
| 2026-12-01 | Test | Assistant | Automated run extended to every fix above, including a first aid case that becomes recordable through case updates. 107 checks passed. | Made up data only |
| 2026-12-01 | Decision | Author | Approved the second batch of fixes from the review, the ones about what the tool saves and prints and about privacy. The other batches wait for a separate go ahead. | Author's approval |
| 2026-12-01 | Source check | Assistant | Fetched 29 CFR 1904.35 from osha.gov and read paragraphs (b)(2)(iii) to (b)(2)(v): who gets a copy of the 300 log and of a 301, by when, and what is removed before an employee representative sees a 301. | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.35 |
| 2026-12-01 | Build v0.4.3 | Assistant | Six fixes. The 301 data moved out of the yearly log into its own file marked confidential, so the log can be handed over without home addresses and birth dates. When a case becomes a privacy case its folder is renamed, and the log no longer shows the old folder name. Every sheet, saved report and printed page carries a short "not legal advice" line. Day counts on open cases are refreshed each time the records folder is opened, and every log and form says the date its counts run through. Times are saved in the computer's own time zone. Answers to questions that no longer apply are cleared when a report is saved or amended. In demo mode every printout, sheet and download is marked SAMPLE. | The review findings and the osha.gov page |
| 2026-12-01 | Test | Assistant | Automated run extended to every fix above: a case that becomes a privacy case, the clock moved forward five days, and a time zone where the local date is not the UTC date. 126 checks passed. | Made up data only |
| 2026-12-01 | Decision | Author | Approved the third batch of fixes from the review, the ones about losing work. The fourth batch and the attorney items wait for a separate go ahead. | Author's approval |
| 2026-12-01 | Source check | Assistant | Read 29 CFR 1904.33(b)(1) on osha.gov again: when the description or outcome of a case changes, the original entry is removed or lined out and the new information entered. | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33 |
| 2026-12-01 | Build v0.4.4 | Assistant | Four fixes. Dates: a date outside 1900 to 2100, such as one typed with a two digit year, is refused on the step, and a save that fails says so in plain words, keeps the answers on screen, and keeps the same case number on the next try. Unfinished work: a report in progress is kept in the records folder as `draft.json` and offered on the home screen, the browser warns before a reload or a closed tab, and typed values survive a language switch. Demo: the home and done screens say plainly that nothing is saved, with a button to leave the demo and pick a records folder. Mistakes: a case update or a whole report can be voided with a name and a reason, and a report can be restored. Nothing is deleted. A voided update is lined out in the history and stops counting. A voided report leaves the logs and OSHA forms and is listed on a Voided sheet. A report filed under the wrong year is voided and a corrected copy started from the same answers. Voiding a mistaken "Deceased" update takes the death back off the case. | The review findings and the osha.gov page |
| 2026-12-01 | Test | Assistant | Automated run extended to every fix above: a two digit year on the form and on a case update, a save that fails, an unfinished report continued and discarded, voided updates, a voided and restored report with a corrected copy, and the demo wording. 144 checks passed. | Made up data only |

## What the source check changed

Checking the brief against osha.gov on 2026-11-30 confirmed the rules and added these details:

| Finding | Source | Change to the tool |
|---|---|---|
| In-patient hospitalization is reportable only when it is for care or treatment, not observation or tests | 29 CFR 1904.39(b)(9), (b)(10) | Added a follow up question before the 24 hour banner shows |
| A death is reportable if it occurs within 30 days of the incident; the others within 24 hours of the incident | 29 CFR 1904.39(b)(6) | Added to the banner wording |
| An equivalent 300A must carry the employee access and penalty statements | 29 CFR 1904.32(b)(2)(iii) | Added both statements to the 300A equivalent |
| A separate confidential list of privacy case names must be kept | 29 CFR 1904.29(b)(6) | Tool writes a separate privacy case list file |
| A motor vehicle accident on a public street or highway outside a construction work zone does not have to be reported to OSHA, but is still recorded | 29 CFR 1904.39(b)(3) | Added to the banner (2026-12-01) |
| A permanent job modification stops the restricted day count, with at least one day counted | 29 CFR 1904.7(b)(4)(xi) | Added as a work status |
| Form 301 items 14 to 17 ask for no personal identifiers | OSHA forms package | Added a help note on those fields |
| The first aid list is complete: anything not on it is medical treatment. Recommended treatment counts even if not followed | 29 CFR 1904.7(b)(5)(ii), (iii), (v) | The first aid help note now carries the whole list and the common medical treatment examples (2026-12-01) |
| Work relatedness is presumed for events in the work environment. A heart attack at work is still reported | 29 CFR 1904.5(a); 1904.39(b)(5) | The OSHA call banner stays up when work related is answered No or Not sure (2026-12-01) |
| The reporting clock can start when the employer or its agent learns of the event. A message, fax or email to a closed Area Office does not count | 29 CFR 1904.39(b)(1), (b)(7), (b)(8) | Added to the banner wording (2026-12-01) |
| Formal admission for care or treatment is reportable whatever the length of stay | 29 CFR 1904.39(b)(9) | The admission question is asked on every case, apart from Form 301's overnight question (2026-12-01) |
| An event on a commercial or public transportation system is not reported, but is still recorded | 29 CFR 1904.39(b)(4) | Added to the exception line, which now shows only on vehicle cases (2026-12-01) |
| Every work-related needlestick or cut from a contaminated sharp is recorded, as an injury, with the name kept off the log | 29 CFR 1904.8(a) | Added a question and advice next to the suggestion (2026-12-01) |
| The log has to be updated when a case's outcome changes | 29 CFR 1904.33(b)(1) | Added the log check after case updates (2026-12-01) |
| A changed entry is removed or lined out and the new information entered | 29 CFR 1904.33(b)(1) | Mistakes are voided, not erased: the entry stays in the history, lined out, with who voided it and why (2026-12-01) |
| An authorized employee representative gets only the part of a 301 about the case, with everything else removed. Names stay on the 300 except for privacy concern cases | 29 CFR 1904.35(b)(2)(iv), (b)(2)(v)(B) | The 301 data now has its own confidential file with a note on who may see what (2026-12-01) |

## Known limits of v0.4.4

| Limit | Note |
|---|---|
| All four incident types are built | The non-employee injury form is waiting for the author's approval |
| Saving to a real folder was tested through the browser's private test folder, not a folder picked by a person | The folder picker needs a human click. First thing to try by hand |
| Excel log was opened with LibreOffice and a Python reader, not Microsoft Excel itself | Needs a check in Excel |
| On-device translation button is untested | The test browser has no built in translator |
| Spanish wording is unreviewed | Needs a fluent reviewer |
| Only the first three batches of fixes from the outside review are in | The other findings wait for the author's go ahead. Until then the tool is not ready for real records |
| The suggestion does not check the special rules for hearing loss, medical removal or tuberculosis | The tool says so next to the suggestion |
| The tool states OSHA's deadlines. It does not track them or remind anyone | Reminders are planned for a later version |
| Day counts are as of the last time the tool was opened | A log left unopened goes stale. Each log and form says the date its counts run through |
| A privacy case's folder is renamed by copying it, checking the copy, then removing the old one | If a file in the folder is open in another program the rename is skipped and the tool says so |
| The tool does not decide who may see a record | The confidential files carry a note that points to 29 CFR 1904.35 |
| One unfinished report is kept at a time, without its attached files or drawn signature | Starting another report asks first. Files and the signature are added again before submitting |
| Voiding hides a report from the logs and forms. It does not delete anything | The folder and its files stay where they are. Removing them is a manual step outside the tool |
| A corrected copy starts from the intake answers only | Case updates on the voided report are not copied and have to be entered again |
| The tool does not say whether a voided case still belongs on the OSHA log | When an update is voided on a case that is on the log, the tool says to check the log answer |
| No legal review yet | Planned before public release |
