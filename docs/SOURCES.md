# Sources

This file lists every field, rule, and help note in Incident Intake with the kind of source it has. The OSHA rules and the 39 fields that come from an OSHA form or rule carry a citation. The other 186 fields are the author's requests (51) or common incident report questions proposed during the build (135). Those are labelled as such and carry no citation, because no single public document stands behind them.

## Statement

Incident Intake was built from three kinds of input only:

1. Public OSHA material: the recordkeeping regulation at 29 CFR Part 1904 and the published OSHA Forms 300, 300A, and 301. These are free on osha.gov.
2. General industry practice: questions a typical incident report asks, such as witnesses or root cause.
3. The author's general risk management knowledge: the list of things the author asked the tool to capture, described on the project's first day.

The employee injury form follows public OSHA forms. The vehicle accident form has no government form behind it. It uses the items the author asked for (drivers, vehicles, other party insurance, police report, photos) plus common accident report questions. The property damage or loss form has no government form behind it either. Its questions are common property loss report items, proposed during the build and approved by the author in the design brief. The non-employee injury form (customer, visitor, vendor) has no government form behind it either. Its questions are common premises incident report items from the same approved brief. One help note on it comes from OSHA: 29 CFR 1904.31, which says a temp or contract worker you supervise day to day goes on your own log.

No employer or client data, forms, screenshots, field lists, procedures, or proprietary material was used. No vendor software was copied or referenced. All sample data in the tool is made up.

## Public sources consulted

Each page below was fetched from osha.gov on 2026-11-30 and the rules in the tool were checked against it. 29 CFR 1904.39 was fetched again on 2026-12-01 for paragraph (b)(3). 29 CFR 1904.31 was fetched on 2026-12-01. 29 CFR 1904.4, 1904.5, 1904.7, 1904.8, 1904.29, 1904.33 and 1904.39 were read again on 2026-12-01 for the changes in v0.4.2. 29 CFR 1904.35 was fetched on 2026-12-01 for the changes in v0.4.3. 29 CFR 1904.33 was read again on 2026-12-01 for the changes in v0.4.4. 29 CFR 1904.1, 1904.2, 1904.7, 1904.30, 1904.31 and 1904.32 were read on 2026-12-02 for the changes in v0.4.5. 29 CFR 1904.7 and 1904.32 were read again on 2026-12-07 for the changes in v0.4.6. 29 CFR 1904.1, 1904.2 with Appendix A to Subpart B, 1904.5, 1904.6, 1904.31, 1904.32, 1904.35, 1904.39, 1904.40 and 1904.41 and the State Plans page were read on 2026-12-07 for the changes in v0.4.7. 29 CFR 1904.7 was read again on 2026-12-08 for the changes in v0.4.8. 29 CFR 1904.7, 1904.31, 1904.33 and 1904.39 were read again on 2026-12-08 for the changes in v0.4.9.

| Source | Link | Used for |
|---|---|---|
| OSHA Forms 300, 300A, 301 and instructions | https://www.osha.gov/sites/default/files/OSHA-RK-Forms-Package.pdf | Field names, column letters, item numbers, required statements |
| OSHA recordkeeping forms page | https://www.osha.gov/recordkeeping/forms | Where the forms live, Spanish forms package |
| OSHA recordkeeping page | https://www.osha.gov/recordkeeping | Linked from the disclaimer so a business can check the current federal rules itself (link checked 2026-12-01) |
| OSHA State Plans page | https://www.osha.gov/stateplans | Linked from the disclaimer, the OSHA form screens and the red banner. Its list of the 22 State Plans that cover private sector employers is what the tool matches the State typed in setup against. Each plan's own page (for example https://www.osha.gov/stateplans/ca) is linked when the state matches (read 2026-12-07) |
| 29 CFR 1904.1 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.1 | Size exemption: 10 or fewer employees at all times in the last calendar year, counted across the whole company at its peak, and what every employer still has to report |
| 29 CFR 1904.2 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.2 | Partial exemption for establishments in listed low hazard industries, by NAICS code. The tool links the list and the lookup and does not check them |
| 29 CFR 1904.4 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.4 | What makes a case recordable: work related, a new case, and one of the criteria in 1904.7 to 1904.12 |
| 29 CFR 1904.5 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5 | Work relatedness, the presumption for events in the work environment, the nine listed exceptions in the help note |
| 29 CFR 1904.7 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7 | Recording criteria, day counting, days away and restrictions a doctor recommended, vague restrictions, estimates for open cases and for an employee who leaves because of the injury, the complete first aid list and what counts as medical treatment, where rigid and non-rigid supports fall |
| 29 CFR 1904.8 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.8 | Needlesticks and cuts from contaminated sharps |
| 29 CFR 1904.30 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.30 | A separate 300 log for each establishment expected to operate a year or longer. Why the tool says to use one records folder for each |
| 29 CFR 1904.29 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29 | Equivalent forms, 7 day rule, privacy cases |
| 29 CFR 1904.31 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31 | Covered employees: who goes on your own log. Owners and partners of a sole proprietorship or partnership are not employees |
| 29 CFR 1904.32 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.32 | Annual summary, the statements an equivalent 300A has to carry, and who may certify it |
| 29 CFR 1904.33 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33 | Retention, and updating the log when a case changes. Why a voided entry is lined out and kept, not erased |
| 29 CFR 1904.35 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.35 | Who may see the 300 log and a 301, by when, and what is removed first. Why the 301 data is kept in its own file and why the 300 has its own download |
| 29 CFR 1904.39 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39 | Severe event reporting: deadlines, how to report, when the clock starts, heart attacks, road and public transportation exceptions, the 30 day and 24 hour windows, what counts as an amputation |
| 29 CFR 1904.2, Appendix A to Subpart B | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904SubpartBAppA | The list of partly exempt industries, linked from the note for businesses over 10 employees |
| 29 CFR 1904.6 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.6 | The new case test, which the suggestion says it does not check |
| 29 CFR 1904.40 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.40 | Copies for a government representative within 4 business hours |
| 29 CFR 1904.41 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.41 | Which establishments also submit their numbers to OSHA online, and by when. The tool does not submit anything |
| OSHA Injury Tracking Application page | https://www.osha.gov/injuryreporting | Linked from the year end note (link checked 2026-12-07) |
| U.S. Census Bureau NAICS lookup | https://www.census.gov/naics/ | Linked from the note for businesses over 10 employees, so they can find their NAICS code (link checked 2026-12-07) |
| Chrome Translator API docs | https://developer.chrome.com/docs/ai/translator-api | Optional on-device translation |
| Edge Translator API docs | https://learn.microsoft.com/en-us/microsoft-edge/web-ai/translator-api | Optional on-device translation |

## How to read the tables

| Source type | Meaning |
|---|---|
| OSHA (public) | The field or rule exists because a public OSHA form or regulation asks for it. The citation says which one. |
| Requested by the author from general risk management knowledge | The author listed it in the original project request. |
| General industry practice, proposed during the AI assisted build | The AI assistant proposed it as a common incident report question and the author approved it in the design brief. |

The tables below are generated from the tool's own code, so they can't drift from what the tool does. The same list is inside the tool under "About and sources".

## Rules built into the tool

| Rule | Source |
|---|---|
| A case is suggested as recordable when it is work related and results in death, days away from work, restricted work or job transfer, medical treatment beyond first aid, loss of consciousness, or a significant diagnosed injury or illness. Case updates that show one of those outcomes count too. The owner picks the answer; the tool never fills it in. | [29 CFR 1904.4(a); 1904.5(a); 1904.7(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| An amputation, the loss of an eye, or an in-patient admission for care or treatment is suggested as recordable, because none of them is on OSHA's complete first aid list. | [29 CFR 1904.7(b)(5)(ii) and (iii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| A work-related needlestick or cut from a sharp object contaminated with another person's blood or other potentially infectious material is suggested as recordable, as an Injury and a privacy case. | [29 CFR 1904.8(a); 1904.29(b)(7)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.8) |
| The suggestion does not check the special criteria for medical removal, hearing loss, or tuberculosis, or whether a case is new or an earlier one coming back. The tool says so next to the suggestion. | [29 CFR 1904.4(a); 1904.6; 1904.9 to 1904.11](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.4) |
| When a case update shows days away from work, a job transfer or restriction, a death, an in-patient admission, an amputation, the loss of an eye, medical treatment beyond first aid, a significant diagnosis, or a loss of consciousness on a case that is not on the log, the tool asks whether to add it and keeps the answer, the name, and the reason. A Yes takes the earlier "who kept it off, and why" answers off the report and keeps them in the change history. | [29 CFR 1904.33(b)(1); 1904.7(b)(1), (b)(5) to (b)(7)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33) |
| Day counts use calendar days and start the day after the injury. Weekends and holidays count. The help note says a transfer or restriction that covers only the day of the injury does not count. | [29 CFR 1904.7(b)(3)(i) and (iv); 1904.7(b)(4)(iii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| No days are counted from the date of death on. A count that runs past today, because a return date is in the future, is marked as an estimate. | [Build choice; see 29 CFR 1904.7(b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| With an expected return date on file, the count stops at the day before that date. Once the date has passed with no case update, the case is flagged and the count is held there until an update says what happened; the days in between are then counted. | [29 CFR 1904.7(b)(3)(iii); the flag is a build choice](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Days away plus days of job transfer or restriction stop at 180 total. The days are taken in date order. | [29 CFR 1904.7(b)(3)(vii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| A day is counted once. The first day away and the first day of transfer or restriction can't be the same date, and a case update dated on or before another work status asks for a second look before it is saved. The effective date of a case update starts empty, so a return that is entered late is not counted from today. | [29 CFR 1904.7(b)(3) and (b)(4); the checks are a build choice](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Counting stops when the employee leaves for a reason unrelated to the injury. If they leave because of the injury, the tool requires an estimate of the remaining days and asks whether they are days away or days of restriction. One estimate is counted, from the latest such update, unless a later update shows the employee back at work. | [29 CFR 1904.7(b)(3)(viii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Days away and restrictions are recorded as a doctor or other licensed health care professional recommended them, whether or not the employee followed the recommendation. A vague restriction counts as restricted work unless the doctor clears the employee for every routine duty and a full shift. The two questions and their help notes say so. | [29 CFR 1904.7(b)(3)(ii), (b)(3)(iii), (b)(4)(i), (b)(4)(vii), (b)(4)(viii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| A case is recorded only in the year of injury. Open cases at year end use an estimate that is corrected later. The 300A screen lists open cases that have no expected return date. | [29 CFR 1904.7(b)(3)(ix)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Restricted days are counted the same way as days away. A permanent job modification stops the count, with at least one restricted day counted, also when no restricted status came before it. The box marked in columns G to J always agrees with the day counts. | [29 CFR 1904.7(b)(4)(xi)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| The first aid help note carries OSHA's complete first aid list and the common examples of medical treatment. | [29 CFR 1904.7(b)(5)(i) to (v)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| One box is marked per case in columns G to J, for the most serious outcome. | [OSHA Form 300 instructions](https://www.osha.gov/recordkeeping/forms) |
| Equivalent forms are allowed if they have the same information, are as readable, and use the same instructions. Records may be kept on a computer. | [29 CFR 1904.29(a), (b)(4), (b)(5)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29) |
| Recordable cases are entered on the 300 and the 301 within 7 calendar days of learning that a recordable case occurred. The tool states the deadline. It does not track it. | [29 CFR 1904.29(b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29) |
| Privacy concern cases show "Privacy case" instead of the name on the 300, and a separate confidential list is kept. When a case becomes a privacy case, its folder is renamed so the folder name no longer shows the employee. | [29 CFR 1904.29(b)(6) to (b)(9)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29) |
| The 301 data is saved as its own file, apart from the yearly log, because it holds names, home addresses, and birth dates. The file notes that an authorized employee representative gets only the part of a 301 about the case. | [29 CFR 1904.35(b)(2)(v)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.35) |
| The Logs screen lists who can ask for the records and how fast: an employee, a former employee, or a personal representative by the end of the next business day; an authorized employee representative gets the 300 by the end of the next business day and the case section of the 301s within 7 calendar days; a government representative within 4 business hours. A separate download holds the 300 alone. | [29 CFR 1904.35(b)(2); 1904.40(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.35) |
| Day counts on open cases are refreshed when the records folder is opened. Each log and form says the date its counts run through. | [29 CFR 1904.7(b)(3); 1904.33(b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| On cases with a vehicle cause, the banner notes that a motor vehicle accident on a public street or highway outside a construction work zone, or an event on a commercial or public transportation system, does not have to be reported but is still recorded. | [29 CFR 1904.39(b)(3) and (b)(4)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| Severe event banner: a death within 8 hours; a formal in-patient admission for care or treatment, an amputation, or the loss of an eye within 24 hours, counted from the event or from when the employer or its agent learns of it. Phone 1-800-321-OSHA (6742), the Area Office, or osha.gov. A message, fax, or email does not count. | [29 CFR 1904.39(a), (b)(1), (b)(6) to (b)(11)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| The case update form asks about a later in-patient admission, amputation, or loss of an eye, and shows the same banner as soon as one is ticked or "Deceased" is picked. The banner states the windows: a death within 30 days of the work incident, the others within 24 hours of it. The amputation help note includes medical amputations and reattached parts. | [29 CFR 1904.39(a), (b)(6), (b)(11)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| The case update form also asks about later medical treatment beyond first aid, a significant diagnosis, or a loss of consciousness. These have no 8 or 24 hour report, so they do not set off the banner. They send the case to the OSHA log check. | [29 CFR 1904.7(b)(5) to (b)(7); 1904.33(b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| When the answers say the employee was hospitalized overnight but not admitted for care or treatment, the tool shows a caution: both fit only a stay for observation or diagnostic testing. It then makes no "does not look recordable" suggestion. | [29 CFR 1904.39(b)(9) and (b)(10); 1904.7(b)(5)(i)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| A vehicle accident, property damage, or non-employee injury report that says an employee was hurt shows the 8 and 24 hour deadlines and the OSHA phone number under that answer, on the review step, and on the saved report until a linked employee injury report exists. The non-employee form lists "They work for us" among the reasons the person was there. | [29 CFR 1904.39(a); 1904.31(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| When the State typed in setup is one of the 22 states and territories whose OSHA approved State Plan covers private employers, the banner and the notes about deadlines and logs start with a bold line that links to that State Plan. The tool links to the plan; it does not list state rules. | [OSHA, State Plans](https://www.osha.gov/stateplans) |
| The severe event banner stays up when the answer to work related is No or Not sure, with a note that work relatedness is presumed for events in the work environment and that a heart attack at work is still reported. | [29 CFR 1904.5(a); 1904.39(b)(5)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| The work related help note lists OSHA's nine exceptions, with "solely" where the rule has it, and points to OSHA's rule and the Area Office for doubts. | [29 CFR 1904.5(a), (b)(2)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5) |
| Year end summary: totals of the 300, establishment and employment information, executive certification, posting February 1 to April 30. An equivalent summary carries the employee access and penalty statements. A help note lists who may certify. The year list always offers the last five years, so a summary can be opened for a year with no cases. The year end note says where to post, that a summary with zeros is still posted, and which establishments also submit their numbers to OSHA online by March 2. The tool does not submit anything. | [29 CFR 1904.32; 1904.33(a); 1904.41(a), (c)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.32) |
| Records are kept 5 years after the year they cover and updated when a case changes. Changes to a saved report keep a history. | [29 CFR 1904.33](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33) |
| A case update or a whole report entered by mistake can be voided with a name and a reason. The original entry stays in the history, lined out. A voided report is left out of the logs and OSHA forms, and can be restored. A corrected copy leaves the original active until the copy is submitted, takes its case updates and log checks along, and the voided original can't be restored while the copy is active, so one incident is not counted twice. | [29 CFR 1904.33(b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33) |
| Each save adds one to a revision number in the case file. A save from a window or computer that holds an older copy of the report is refused and the newest version is shown, so one save can't silently undo another. | General industry practice, proposed during the AI assisted build |
| Setup asks for the most employees the whole company had at any one time last calendar year, and says who counts in the rule's own words. With 10 or fewer, the Logs screen says that, if the number is right, OSHA records are not required for the year unless OSHA or the Bureau of Labor Statistics asks in writing, and that a death, an in-patient hospitalization, an amputation, or the loss of an eye is still reported. With more than 10, it says what a NAICS code is and links the Census lookup and OSHA's list of partly exempt industries. | [29 CFR 1904.1(a), (b)(1), (b)(2); 1904.2(a), (b)(2); 1904.31(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.1) |
| When more than one location is listed, the tool notes that OSHA wants a separate 300 log for each establishment expected to operate for a year or longer, and suggests one records folder per establishment. | [29 CFR 1904.30(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.30) |
| The help note on the employee name says owners of a sole proprietorship, partners, and self-employed people are not employees for recordkeeping. | [29 CFR 1904.31(a), (b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31) |
| The non-employee injury form sends you to the employee injury form for a temp or contract worker you supervise day to day, because those cases go on your own log. | [29 CFR 1904.31(a), (b)(2), (b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31) |
| Form field names and numbering for the 300, 300A, and 301. | [OSHA Forms for Recording Work-Related Injuries and Illnesses](https://www.osha.gov/sites/default/files/OSHA-RK-Forms-Package.pdf) |
| "Not known yet" can be picked for the treatment received, a significant diagnosis, and the clinic, emergency room and overnight questions. While the treatment or the diagnosis is not known the tool makes no Yes or No suggestion, keeps the case under "To do", and states the 7 calendar days OSHA gives to enter a recordable case. | [29 CFR 1904.7(b)(5), (b)(7); 1904.29(b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| The emergency room and overnight questions (301 items 8 and 9) are asked only when the employee was seen at a clinic, urgent care, emergency room, or hospital. When the answer is No they are saved as No. The formal admission question that drives the 24 hour report is always asked. | [OSHA Form 301 items 8 and 9; 29 CFR 1904.39(a)(2)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| The case update form shows one line of help for the work status picked: days away, job transfer or restriction (light duty), a permanent job change, and leaving the company. | [29 CFR 1904.7(b)(3)(i), (b)(3)(viii), (b)(4)(i), (b)(4)(xi)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| The name, title and phone typed on the signing step are what print as "Completed by", "Title" and "Phone" on the 301 equivalent. They are asked once. | [OSHA Form 301](https://www.osha.gov/sites/default/files/OSHA-RK-Forms-Package.pdf) |
| An answer of No to the log question, where the tool suggested Yes, asks who decided and why. The yearly log shows both. | General industry practice, proposed during the AI assisted build |
| The "To do" box on an employee injury report: report to the workers' compensation carrier and add the date and claim number. Workers' compensation is state law, not OSHA; the tool tracks no deadline. | General industry practice, proposed during the AI assisted build |
| Every note that can sway whether someone reports to OSHA or records a case ends by saying to check with an attorney, the insurance carrier, or the claims administrator. | Requested by the author |
| Next steps shown after a report is saved: tell the insurance carrier, hand over claim paperwork, save video, add case updates, and do not discuss fault with an injured visitor. | General industry practice, proposed during the AI assisted build |
| Photo checklists and the notes about what to photograph. | General industry practice, proposed during the AI assisted build |

## Fields

### Employee injury or illness form

#### The basics

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | Requested by the author from general risk management knowledge | Auto filled to today |
| Reported by (full name) | OSHA (public) | Form 301, "Completed by". Asked once, on the signing step |
| Reporter's title | General industry practice, proposed during the AI assisted build | Asked once, on the signing step. Prints as "Title" on the 301 |
| Reporter's phone | General industry practice, proposed during the AI assisted build | Asked once, on the signing step. Prints as "Phone" on the 301 |
| Location | Requested by the author from general risk management knowledge | Free text, or a dropdown if locations are listed in setup |
| Where exactly did it happen? | OSHA (public) | Form 300 column E |

#### The employee

| Field | Source type | Citation or note |
|---|---|---|
| Employee's full name | OSHA (public) | Form 300 column B; Form 301 item 1; who counts as an employee is from 29 CFR 1904.31(a), (b)(1), (b)(2) |
| Job title | OSHA (public) | Form 300 column C |
| Home street address | OSHA (public) | Form 301 item 2 |
| City | OSHA (public) | Form 301 item 2 |
| State | OSHA (public) | Form 301 item 2 |
| ZIP | OSHA (public) | Form 301 item 2 |
| Date of birth | OSHA (public) | Form 301 item 3 |
| Date hired | OSHA (public) | Form 301 item 4 |
| Sex | OSHA (public) | Form 301 item 5 |
| Supervisor | General industry practice, proposed during the AI assisted build |  |

#### What happened

| Field | Source type | Citation or note |
|---|---|---|
| Date of injury or onset of illness | OSHA (public) | Form 300 column D; Form 301 item 11 |
| Time employee began work | OSHA (public) | Form 301 item 12 |
| Time of event | OSHA (public) | Form 301 item 13 |
| Time cannot be determined | OSHA (public) | Form 301 item 13 |
| What was the employee doing just before the incident? | OSHA (public) | Form 301 item 14 |
| What happened? How did the injury occur? | OSHA (public) | Form 301 item 15 |
| What was the injury or illness? | OSHA (public) | Form 301 item 16; Form 300 column F |
| Body part affected | Requested by the author from general risk management knowledge | Also feeds Form 300 column F |
| Side of body | General industry practice, proposed during the AI assisted build |  |
| What object or substance directly harmed the employee? | OSHA (public) | Form 301 item 17; Form 300 column F |
| Type of injury | Requested by the author from general risk management knowledge | List wording is general practice. Optional, since OSHA does not ask for it |
| Cause | Requested by the author from general risk management knowledge | List wording is general practice. Optional, since OSHA does not ask for it |
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Treatment

| Field | Source type | Citation or note |
|---|---|---|
| Treatment received | Requested by the author from general risk management knowledge | First aid list and medical treatment examples from 29 CFR 1904.7(b)(5)(i) to (v). "Not known yet" added after review |
| Was the employee seen at a clinic, urgent care, emergency room, or hospital? | General industry practice, proposed during the AI assisted build | One question that opens the facility, emergency room and overnight questions (Form 301 items 7 to 9), so a first aid case skips them |
| Name of physician or other health care professional | OSHA (public) | Form 301 item 6 |
| If treated away from the worksite, facility name | OSHA (public) | Form 301 item 7 |
| Facility street | OSHA (public) | Form 301 item 7 |
| Facility city, state, ZIP | OSHA (public) | Form 301 item 7 |
| Was the employee treated in an emergency room? | OSHA (public) | Form 301 item 8 |
| Was the employee hospitalized overnight as an in-patient? | OSHA (public) | Form 301 item 9 |
| Was the employee formally admitted to a hospital or clinic for care or treatment, for any length of time? | OSHA (public) | 29 CFR 1904.39(a)(2), (b)(9) and (b)(10) |

#### Outcome and OSHA questions

| Field | Source type | Citation or note |
|---|---|---|
| Is it work related? | OSHA (public) | 29 CFR 1904.5(a) and (b)(2) |
| Did the employee die? | OSHA (public) | Form 300 column G; 29 CFR 1904.7(a) |
| Date of death | OSHA (public) | Form 301 item 18 |
| Any days away from work, taken or recommended by a doctor? | OSHA (public) | Form 300 columns H and K; 29 CFR 1904.7(b)(3) |
| First day away from work | Requested by the author from general risk management knowledge | Needed to count days under 29 CFR 1904.7(b)(3) |
| Any job transfer or restriction (light duty), given or recommended by a doctor? | OSHA (public) | Form 300 columns I and L; 29 CFR 1904.7(b)(4) |
| First day of transfer or restriction | Requested by the author from general risk management knowledge | Needed to count days under 29 CFR 1904.7(b)(4)(xi) |
| Restriction details | General industry practice, proposed during the AI assisted build |  |
| Loss of consciousness? | OSHA (public) | 29 CFR 1904.7(b)(6) |
| Significant injury or illness diagnosed by a doctor? | OSHA (public) | 29 CFR 1904.7(b)(7) |
| Amputation? | OSHA (public) | 29 CFR 1904.39(a)(2) and (b)(11) |
| Loss of an eye? | OSHA (public) | 29 CFR 1904.39(a)(2) |
| Needlestick or cut from a sharp object contaminated with another person's blood or other potentially infectious material? | OSHA (public) | 29 CFR 1904.8(a) |
| Injury or illness category | OSHA (public) | Form 300 column M (1) to (6) |
| Keep the employee's name off the OSHA log? (OSHA calls this a privacy concern case) | OSHA (public) | 29 CFR 1904.29(b)(6) to (b)(8) |
| Record this case on the OSHA log? | OSHA (public) | 29 CFR 1904.4(a), 1904.7(a), 1904.8(a); the owner makes the decision |
| The tool suggested Yes. Who decided to keep this off the OSHA log? (full name) | General industry practice, proposed during the AI assisted build | Asked only when the answer goes against the tool's suggestion, so the record shows who decided |
| Why? In your own words | General industry practice, proposed during the AI assisted build | Asked only when the answer goes against the tool's suggestion, so the record shows why |

#### What caused it, the fix, and workers' comp

| Field | Source type | Citation or note |
|---|---|---|
| Was protective gear (PPE) required for the task? | Requested by the author from general risk management knowledge |  |
| Was it being worn? | Requested by the author from general risk management knowledge |  |
| Which protective gear? | Requested by the author from general risk management knowledge |  |
| Was the employee trained on the task? | General industry practice, proposed during the AI assisted build |  |
| Equipment or tool involved | General industry practice, proposed during the AI assisted build |  |
| Unsafe condition or action that contributed | General industry practice, proposed during the AI assisted build |  |
| Root cause, in your own words | General industry practice, proposed during the AI assisted build |  |
| Employee's own statement (optional) | General industry practice, proposed during the AI assisted build |  |
| What will be done so it does not happen again? (corrective action) | Requested by the author from general risk management knowledge |  |
| Who will do it? | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |
| Reported to your workers' compensation carrier or agent? | General industry practice, proposed during the AI assisted build | The same three insurance questions as the other forms |
| Date reported to the carrier | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |

### Vehicle accident form

#### The basics

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | Requested by the author from general risk management knowledge | Auto filled to today |
| Reported by (full name) | Requested by the author from general risk management knowledge |  |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Business location the vehicle works from | Requested by the author from general risk management knowledge | Free text, or a dropdown if locations are listed in setup |

#### The accident

| Field | Source type | Citation or note |
|---|---|---|
| Date of accident | Requested by the author from general risk management knowledge | The author asked that every report capture the actual date |
| Time of accident | General industry practice, proposed during the AI assisted build |  |
| Time cannot be determined | General industry practice, proposed during the AI assisted build |  |
| Where did it happen? | General industry practice, proposed during the AI assisted build |  |
| Weather | General industry practice, proposed during the AI assisted build |  |
| Road conditions | General industry practice, proposed during the AI assisted build |  |
| Light | General industry practice, proposed during the AI assisted build |  |
| Our vehicle's direction of travel | General industry practice, proposed during the AI assisted build |  |
| What happened? | Requested by the author from general risk management knowledge | Description of the incident |

#### Our driver and vehicle

| Field | Source type | Citation or note |
|---|---|---|
| Driver's full name | Requested by the author from general risk management knowledge | Drivers |
| Is the driver an employee? | General industry practice, proposed during the AI assisted build |  |
| Driver's license number | Requested by the author from general risk management knowledge | Drivers |
| License state | Requested by the author from general risk management knowledge | Drivers |
| On company business at the time? | General industry practice, proposed during the AI assisted build |  |
| Whose vehicle? | Requested by the author from general risk management knowledge | Vehicles |
| Vehicle year | Requested by the author from general risk management knowledge | Vehicles |
| Make | Requested by the author from general risk management knowledge | Vehicles |
| Model | Requested by the author from general risk management knowledge | Vehicles |
| License plate and state | Requested by the author from general risk management knowledge | Vehicles |
| VIN | Requested by the author from general risk management knowledge | Vehicles |
| Unit or fleet number, if any | General industry practice, proposed during the AI assisted build |  |
| Damage to our vehicle | Requested by the author from general risk management knowledge | Vehicles |
| Is our vehicle drivable? | General industry practice, proposed during the AI assisted build |  |
| Towed to (shop or yard, and phone) | General industry practice, proposed during the AI assisted build |  |
| Passengers in our vehicle (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Other people, vehicles, or property

| Field | Source type | Citation or note |
|---|---|---|
| Was another vehicle, person, or someone else's property involved? | Requested by the author from general risk management knowledge | Other party |
| Other party | Requested by the author from general risk management knowledge | Other party, repeatable |
| Other party: Who are they? | General industry practice, proposed during the AI assisted build |  |
| Other party: Full name | Requested by the author from general risk management knowledge | Other party |
| Other party: Phone | Requested by the author from general risk management knowledge | Other party |
| Other party: Address | General industry practice, proposed during the AI assisted build |  |
| Other party: Driver's license number and state | General industry practice, proposed during the AI assisted build |  |
| Other party: Vehicle (year, make, model, color) | Requested by the author from general risk management knowledge | Other party |
| Other party: License plate and state | Requested by the author from general risk management knowledge | Other party |
| Other party: Insurance company | Requested by the author from general risk management knowledge | Other party insurance |
| Other party: Policy number | Requested by the author from general risk management knowledge | Other party insurance |
| Other party: Their damage or injury, as observed | General industry practice, proposed during the AI assisted build |  |

#### Injuries, police, and witnesses

| Field | Source type | Citation or note |
|---|---|---|
| Was anyone injured? | General industry practice, proposed during the AI assisted build |  |
| Who was injured, how, and where were they taken? | General industry practice, proposed during the AI assisted build |  |
| Was one of your employees injured? | General industry practice, proposed during the AI assisted build | Leads to a linked employee injury report. The note under a Yes gives the 8 and 24 hour OSHA deadlines, 29 CFR 1904.39(a) |
| Were police called? | Requested by the author from general risk management knowledge | Police report |
| Police agency | Requested by the author from general risk management knowledge | Police report |
| Police report number | Requested by the author from general risk management knowledge | Police report |
| Officer name and badge number | General industry practice, proposed during the AI assisted build |  |
| Were any tickets issued? | General industry practice, proposed during the AI assisted build |  |
| Ticket issued to whom, and for what? | General industry practice, proposed during the AI assisted build |  |
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Insurance and follow up

| Field | Source type | Citation or note |
|---|---|---|
| Reported to your insurance carrier or agent? | General industry practice, proposed during the AI assisted build |  |
| Date reported to insurance | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |
| What contributed to the accident? | General industry practice, proposed during the AI assisted build |  |
| What will be done so it does not happen again? (corrective action) | Requested by the author from general risk management knowledge |  |
| Who will do it? | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |

### Property damage or loss form

#### The basics

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | Requested by the author from general risk management knowledge | Auto filled to today |
| Reported by (full name) | Requested by the author from general risk management knowledge |  |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Business location | Requested by the author from general risk management knowledge | Free text, or a dropdown if locations are listed in setup |
| Exact spot | General industry practice, proposed during the AI assisted build |  |

#### What was damaged or lost

| Field | Source type | Citation or note |
|---|---|---|
| What kind of property? | General industry practice, proposed during the AI assisted build |  |
| Who owns it? | General industry practice, proposed during the AI assisted build |  |
| Owner's or leasing company's name and phone | General industry practice, proposed during the AI assisted build |  |
| Describe what was damaged or lost | General industry practice, proposed during the AI assisted build |  |

#### What happened and when

| Field | Source type | Citation or note |
|---|---|---|
| Date it happened | Requested by the author from general risk management knowledge | The author asked that every report capture the actual date |
| The exact date is not known | General industry practice, proposed during the AI assisted build |  |
| Time it happened | General industry practice, proposed during the AI assisted build |  |
| Time cannot be determined | General industry practice, proposed during the AI assisted build |  |
| Cause | General industry practice, proposed during the AI assisted build |  |
| Any sign of forced entry? | General industry practice, proposed during the AI assisted build |  |
| What happened? | Requested by the author from general risk management knowledge | Description of the incident |
| Who found it? | General industry practice, proposed during the AI assisted build |  |
| Date found | General industry practice, proposed during the AI assisted build |  |
| Time found | General industry practice, proposed during the AI assisted build |  |
| When was it last known to be fine? | General industry practice, proposed during the AI assisted build | Asked only when the exact date or time is not known |

#### How bad it is and what was done

| Field | Source type | Citation or note |
|---|---|---|
| How bad is the damage or loss? | General industry practice, proposed during the AI assisted build |  |
| Rough cost estimate | General industry practice, proposed during the AI assisted build |  |
| Is anything out of service? | General industry practice, proposed during the AI assisted build |  |
| What is out of service, and until when? | General industry practice, proposed during the AI assisted build |  |
| Did it stop or slow down the business? | General industry practice, proposed during the AI assisted build |  |
| Emergency steps taken | General industry practice, proposed during the AI assisted build |  |
| Was a repair or cleanup company called? | General industry practice, proposed during the AI assisted build |  |
| Company name and phone | General industry practice, proposed during the AI assisted build |  |

#### Injuries, police, fire, and witnesses

| Field | Source type | Citation or note |
|---|---|---|
| Was anyone injured? | General industry practice, proposed during the AI assisted build |  |
| Who was injured, how, and where were they taken? | General industry practice, proposed during the AI assisted build |  |
| Was one of your employees injured? | General industry practice, proposed during the AI assisted build | Leads to a linked employee injury report. The note under a Yes gives the 8 and 24 hour OSHA deadlines, 29 CFR 1904.39(a) |
| Were police called? | General industry practice, proposed during the AI assisted build |  |
| Police agency | General industry practice, proposed during the AI assisted build |  |
| Police report number | General industry practice, proposed during the AI assisted build |  |
| Was the fire department called? | General industry practice, proposed during the AI assisted build |  |
| Fire department | General industry practice, proposed during the AI assisted build |  |
| Fire report or incident number | General industry practice, proposed during the AI assisted build |  |
| Is there camera footage? | General industry practice, proposed during the AI assisted build |  |
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Insurance and follow up

| Field | Source type | Citation or note |
|---|---|---|
| Reported to your insurance carrier or agent? | General industry practice, proposed during the AI assisted build |  |
| Date reported to insurance | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |
| What contributed to the damage or loss? | General industry practice, proposed during the AI assisted build |  |
| What will be done so it does not happen again? (corrective action) | Requested by the author from general risk management knowledge |  |
| Who will do it? | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |

### Non-employee injury (customer, visitor, vendor) form

#### The basics

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | Requested by the author from general risk management knowledge | Auto filled to today |
| Reported by (full name) | Requested by the author from general risk management knowledge |  |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Business location | Requested by the author from general risk management knowledge | Free text, or a dropdown if locations are listed in setup |
| Exact spot | General industry practice, proposed during the AI assisted build |  |

#### The injured person

| Field | Source type | Citation or note |
|---|---|---|
| Injured person's full name | General industry practice, proposed during the AI assisted build |  |
| Why were they here? | General industry practice, proposed during the AI assisted build | Help note based on 29 CFR 1904.31(a), (b)(2) and (b)(3). Picking "They work for us" shows the 8 and 24 hour OSHA deadlines, 29 CFR 1904.39(a), and leads to a linked employee injury report |
| Describe why they were here | General industry practice, proposed during the AI assisted build |  |
| Their company | General industry practice, proposed during the AI assisted build |  |
| Phone | General industry practice, proposed during the AI assisted build |  |
| Address | General industry practice, proposed during the AI assisted build |  |

#### What happened

| Field | Source type | Citation or note |
|---|---|---|
| Date it happened | Requested by the author from general risk management knowledge | The author asked that every report capture the actual date |
| Time it happened | General industry practice, proposed during the AI assisted build |  |
| Time cannot be determined | General industry practice, proposed during the AI assisted build |  |
| What was the person doing just before? | General industry practice, proposed during the AI assisted build |  |
| What happened? | Requested by the author from general risk management knowledge | Description of the incident |
| What the person said happened, in their own words | General industry practice, proposed during the AI assisted build |  |

#### Conditions at the spot

| Field | Source type | Citation or note |
|---|---|---|
| Floor or ground | General industry practice, proposed during the AI assisted build |  |
| Lighting | General industry practice, proposed during the AI assisted build |  |
| Describe the floor, ground, or hazard | General industry practice, proposed during the AI assisted build |  |
| Did it happen outdoors? | General industry practice, proposed during the AI assisted build |  |
| Weather | General industry practice, proposed during the AI assisted build |  |
| Were warning signs or cones in place? | General industry practice, proposed during the AI assisted build |  |
| Footwear, as observed | General industry practice, proposed during the AI assisted build |  |

#### The injury and what was done

| Field | Source type | Citation or note |
|---|---|---|
| What did the person say hurts? | General industry practice, proposed during the AI assisted build |  |
| Injury you could see | General industry practice, proposed during the AI assisted build |  |
| Body part | General industry practice, proposed during the AI assisted build |  |
| Side of body | General industry practice, proposed during the AI assisted build |  |
| Was first aid offered? | General industry practice, proposed during the AI assisted build |  |
| What first aid was given, and by whom? | General industry practice, proposed during the AI assisted build |  |
| Was an ambulance or 911 called? | General industry practice, proposed during the AI assisted build |  |
| Did the person turn down medical help? | General industry practice, proposed during the AI assisted build |  |
| Where did the person go afterward? | General industry practice, proposed during the AI assisted build |  |

#### Witnesses and evidence

| Field | Source type | Citation or note |
|---|---|---|
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |
| Were photos taken of the spot as it was found? | General industry practice, proposed during the AI assisted build |  |
| Is there camera footage? | General industry practice, proposed during the AI assisted build |  |
| Has a copy of the footage been saved? | General industry practice, proposed during the AI assisted build |  |

#### Insurance and follow up

| Field | Source type | Citation or note |
|---|---|---|
| Reported to your insurance carrier or agent? | General industry practice, proposed during the AI assisted build |  |
| Date reported to insurance | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |
| What contributed to the incident? | General industry practice, proposed during the AI assisted build |  |
| What will be done so it does not happen again? (corrective action) | Requested by the author from general risk management knowledge |  |
| Who will do it? | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |

## Help notes

| Form | Field | Help note | Based on |
|---|---|---|---|
| Employee injury or illness | Employee's full name | For OSHA recordkeeping, the owner of a sole proprietorship and the partners in a partnership are not employees. A self-employed person working at your business is not your employee either. A temp or leased worker you supervise day to day counts as yours. | Form 300 column B; Form 301 item 1; who counts as an employee is from 29 CFR 1904.31(a), (b)(1), (b)(2) |
| Employee injury or illness | Home street address | OSHA's Form 301 asks for this. It stays in your folder on your computer. | Form 301 item 2 |
| Employee injury or illness | Date of birth | OSHA's Form 301 asks for this. It stays in your folder on your computer. | Form 301 item 3 |
| Employee injury or illness | Date hired | OSHA's Form 301 asks for this. It stays in your folder on your computer. | Form 301 item 4 |
| Employee injury or illness | Sex | OSHA's Form 301 asks for this. It stays in your folder on your computer. | Form 301 item 5 |
| Employee injury or illness | Time employee began work | Start of that day's shift. OSHA's Form 301 asks for it. | Form 301 item 12 |
| Employee injury or illness | What was the employee doing just before the incident? | Describe what happened without names, phone numbers, or Social Security numbers in this box. | Form 301 item 14 |
| Employee injury or illness | What happened? How did the injury occur? | Describe what happened without names, phone numbers, or Social Security numbers in this box. | Form 301 item 15 |
| Employee injury or illness | What object or substance directly harmed the employee? | The thing that directly did the harm. Examples: knife, wet floor, ladder, cleaning solvent. Leave blank if it does not apply. | Form 301 item 17; Form 300 column F |
| Employee injury or illness | Treatment received | OSHA's first aid list is complete. Anything not on it is medical treatment.<br>First aid is only:<br>• Non-prescription medicine at non-prescription strength<br>• Tetanus shots (other shots, such as hepatitis B or rabies, are medical treatment)<br>• Cleaning, flushing, or soaking a wound on the surface of the skin<br>• Bandages, gauze pads, butterfly bandages, or Steri-Strips<br>• Hot or cold therapy<br>• Elastic bandages, wraps, or non-rigid back belts<br>• A temporary splint, sling, neck collar, or back board used only to move the injured person<br>• Drilling a fingernail or toenail to relieve pressure, or draining a blister<br>• Eye patches<br>• Removing something from the eye with only irrigation or a cotton swab<br>• Removing a splinter or other material from anywhere else with irrigation, tweezers, or a cotton swab<br>• Finger guards<br>• Massage<br>• Drinking fluids for heat stress<br>Medical treatment includes stitches, staples, prescription medicine (or a non-prescription one at prescription strength), rigid splints or other devices that hold a body part still, physical therapy, and chiropractic care. It counts even if the employee does not follow the recommended treatment. It does not matter who gives the care. A visit only for observation, counseling, or tests such as X-rays is not medical treatment. | First aid list and medical treatment examples from 29 CFR 1904.7(b)(5)(i) to (v). "Not known yet" added after review |
| Employee injury or illness | Was the employee hospitalized overnight as an in-patient? | OSHA's Form 301 asks this. It means formally admitted and kept overnight. An emergency room visit with same day release is not in-patient. | Form 301 item 9 |
| Employee injury or illness | Was the employee formally admitted to a hospital or clinic for care or treatment, for any length of time? | OSHA's 24 hour reporting rule covers a formal admission to the in-patient service of a hospital or clinic for care or treatment, even for less than a night. Admission only for observation or diagnostic testing does not count. An emergency room visit with no admission does not count. | 29 CFR 1904.39(a)(2), (b)(9) and (b)(10) |
| Employee injury or illness | Is it work related? | OSHA presumes an injury or illness is work related when an event or exposure in the work environment caused or contributed to it, or significantly aggravated an earlier injury or illness. It is not work related only when one of OSHA's listed exceptions fits (29 CFR 1904.5(b)(2)):<br>• The person was there as a member of the general public, not as an employee.<br>• The symptoms show up at work but result solely from something outside work.<br>• It results solely from voluntarily taking part in a wellness program or a medical, fitness, or recreational activity.<br>• It is solely the result of eating, drinking, or preparing food or drink for personal use. Food poisoning from food the employer supplied is work related.<br>• It is solely the result of a personal task, unrelated to the job, done at the workplace outside assigned working hours.<br>• It is solely the result of personal grooming or self medication for a condition that is not work related, or it is intentionally self-inflicted.<br>• A motor vehicle accident in the company parking lot or on the company access road while commuting.<br>• The common cold or flu. Other contagious diseases caught at work are work related.<br>• A mental illness, unless the employee voluntarily gives you an opinion from a licensed health care professional that it is work related.<br>When unsure, pick "Not sure" and read the rule at osha.gov/recordkeeping, or call your OSHA Area Office. | 29 CFR 1904.5(a) and (b)(2) |
| Employee injury or illness | Any days away from work, taken or recommended by a doctor? | Answer Yes when the employee was unable to work for one or more days after the day of the injury, or when a doctor or other licensed health care professional recommended days off, even if the employee came to work anyway. OSHA counts calendar days, weekends and holidays included, and the count ends on the day the doctor says the employee can return, even if the employee stays home longer. The day of the injury does not count. You don't enter the number; the tool counts it from your case updates. | Form 300 columns H and K; 29 CFR 1904.7(b)(3) |
| Employee injury or illness | Any job transfer or restriction (light duty), given or recommended by a doctor? | Answer Yes when, because of the injury, you kept the employee from one or more routine job duties or from a full workday, or moved the employee to another job, or a doctor or other licensed health care professional recommended any of that, even if the employee did the full job anyway. A vague note such as "light duty" or "take it easy" counts as a restriction unless the doctor confirms the employee can do every routine duty and work a full shift. A transfer or restriction that covers only the day of the injury does not count. | Form 300 columns I and L; 29 CFR 1904.7(b)(4) |
| Employee injury or illness | Loss of consciousness? | Any loss of consciousness counts, no matter how short. | 29 CFR 1904.7(b)(6) |
| Employee injury or illness | Significant injury or illness diagnosed by a doctor? | Cancer, a chronic irreversible disease, a fractured or cracked bone, or a punctured eardrum, diagnosed by a doctor or other licensed health care professional. | 29 CFR 1904.7(b)(7) |
| Employee injury or illness | Amputation? | Loss of all or part of a limb or other external body part, including a fingertip, with or without bone loss, a part that was cut off and reattached, and a medical (surgical) amputation done because the damage could not be repaired. Not an amputation: skin torn away, a scalping, a severed ear, or a broken or chipped tooth. The removal of an eye is not an amputation either; answer the loss of an eye question for that. | 29 CFR 1904.39(a)(2) and (b)(11) |
| Employee injury or illness | Needlestick or cut from a sharp object contaminated with another person's blood or other potentially infectious material? | A needle, lancet, scalpel, broken glass, or other sharp object that had another person's blood or other potentially infectious material on it. A clean needle or a cut from a clean tool is not this. | 29 CFR 1904.8(a) |
| Employee injury or illness | Injury or illness category | Most cases are "Injury". Pick an illness category for things like a rash from chemicals, breathing problems from fumes, or work related hearing loss. | Form 300 column M (1) to (6) |
| Employee injury or illness | Keep the employee's name off the OSHA log? (OSHA calls this a privacy concern case) | Only these: injury to an intimate body part or the reproductive system, sexual assault, mental illness, HIV, hepatitis, tuberculosis, a needlestick or cut from a sharp object contaminated with another person's blood, or another illness where the employee asks to keep their name off the log. The name stays off the OSHA 300. | 29 CFR 1904.29(b)(6) to (b)(8) |
| Employee injury or illness | Record this case on the OSHA log? | The tool's suggestion comes from your answers and any case updates. Nothing is picked for you. You make the final call. When unsure, check OSHA's recordkeeping pages at osha.gov/recordkeeping or call your OSHA Area Office. A safety professional can also help. | 29 CFR 1904.4(a), 1904.7(a), 1904.8(a); the owner makes the decision |
| Employee injury or illness | Reported to your workers' compensation carrier or agent? | Workers' compensation is separate from OSHA. This tool does not file a claim or tell your carrier anything. | The same three insurance questions as the other forms |
| Vehicle accident | What happened? | Write what happened, in order. Facts only. Don't guess, and don't say who was at fault. | Description of the incident |
| Vehicle accident | On company business at the time? | Was the driver doing something for the business at the time, such as a bank run or a supply pickup? Commuting usually does not count. | General industry practice, proposed during the AI assisted build |
| Vehicle accident | VIN | The 17 character vehicle ID, on the registration, insurance card, or driver's door jamb. | Vehicles |
| Vehicle accident | Other party | Add one entry for each other driver, pedestrian, cyclist, passenger, or owner of property that was hit. | Other party, repeatable |
| Vehicle accident | Other party: Insurance company | Copy it from the other driver's insurance card, or take a photo of the card. | Other party insurance |
| Vehicle accident | Was one of your employees injured? | If yes, you'll be asked to start a linked employee injury report after you submit this one. That form holds the OSHA questions. | Leads to a linked employee injury report. The note under a Yes gives the 8 and 24 hour OSHA deadlines, 29 CFR 1904.39(a) |
| Vehicle accident | Police report number | The report or incident number the officer gives you. You'll need it for the insurance claim. | Police report |
| Property damage or loss | What kind of property? | Pick "Vehicle (parked)" only if the vehicle was parked. If it was being driven, use the vehicle accident form. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Owner's or leasing company's name and phone | Record the owner's name and phone. Stick to facts, and don't promise to pay for it. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Date it happened | If you don't know when it happened, enter the date it was found and check "The exact date is not known". | The author asked that every report capture the actual date |
| Property damage or loss | What happened? | Write what happened, in order. Facts only. Don't guess at the cause or at who is to blame. | Description of the incident |
| Property damage or loss | When was it last known to be fine? | The last time someone saw it undamaged or in its place. This helps narrow down when it happened. | Asked only when the exact date or time is not known |
| Property damage or loss | Rough cost estimate | A rough number is fine. Leave it blank if you have no idea. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Emergency steps taken | Do what is reasonable and safe to stop more damage, such as shutting off water or covering a broken window. Keep receipts. Keep damaged items until your insurance company has seen them or says you can throw them away. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Was one of your employees injured? | If yes, you'll be asked to start a linked employee injury report after you submit this one. That form holds the OSHA questions. | Leads to a linked employee injury report. The note under a Yes gives the 8 and 24 hour OSHA deadlines, 29 CFR 1904.39(a) |
| Property damage or loss | Police report number | The report or incident number the officer gives you. You'll need it for the insurance claim. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Is there camera footage? | Save a copy now. Many camera systems record over old footage within days. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Why were they here? | If the person is your employee, use the employee injury form. The same goes for a temp or contract worker you supervise day to day. OSHA puts their injuries on your log. | Help note based on 29 CFR 1904.31(a), (b)(2) and (b)(3). Picking "They work for us" shows the 8 and 24 hour OSHA deadlines, 29 CFR 1904.39(a), and leads to a linked employee injury report |
| Non-employee injury (customer, visitor, vendor) | Phone | Ask politely. If they would rather not give it, write "declined" and move on. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | What happened? | Write what happened, in order. Facts only. Don't guess at the cause, don't say who was at fault, and don't promise to pay medical bills. | Description of the incident |
| Non-employee injury (customer, visitor, vendor) | What the person said happened, in their own words | Write what they said as closely as you can, and only if they offered it. Don't press them for a statement. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Were warning signs or cones in place? | A wet floor sign, cones, caution tape, or a barrier that was already in place when it happened. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Footwear, as observed | Only what you saw. Examples: sandals, work boots, high heels. Don't ask them to explain it. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Injury you could see | Only what you could see, such as swelling, a cut, or limping. Don't diagnose. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Did the person turn down medical help? | If they say they are fine and don't want help, write that down. An injury can show up later, and this records that help was offered. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Were photos taken of the spot as it was found? | Take them before anything is cleaned up or moved, if it is safe. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Is there camera footage? | Save a copy now. Many camera systems record over old footage within days. | General industry practice, proposed during the AI assisted build |

## Dropdown lists

The body part, type of injury, cause, and side of body lists are short plain language lists written for this tool. They are general terms, not copied from any classification system or software. The six injury and illness categories are the column M headings on OSHA Form 300. The work status list uses OSHA's terms from Form 300 and 29 CFR 1904.7.

The vehicle accident lists (weather, road conditions, light, whose vehicle, who the other party is) are short plain language lists written for this tool.

The property damage lists (kind of property, who owns it, cause) are short plain language lists written for this tool.

The non-employee injury lists (why the person was here, floor or ground, lighting, warning signs or cones) are short plain language lists written for this tool. The body part and side of body lists are the same ones the employee injury form uses.

## Not yet verified

| Item | Status |
|---|---|
| Spanish wording | Written during the build. Needs review by a fluent speaker against OSHA's Spanish forms package. |
| State plan rules | Not covered. The tool links to the State Plan when the State typed in setup has one, and to OSHA's State Plans page otherwise. |
| Review by a person | Not done. Both review rounds were run by AI reviewers. |
| Legal review | Not done. |
