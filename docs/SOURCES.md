# Sources

This file lists where every field, rule, and help note in Incident Intake comes from.

## Statement

Incident Intake was built from three kinds of input only:

1. Public OSHA material: the recordkeeping regulation at 29 CFR Part 1904 and the published OSHA Forms 300, 300A, and 301. These are free on osha.gov.
2. General industry practice: questions a typical incident report asks, such as witnesses or root cause.
3. The author's general risk management knowledge: the list of things the author asked the tool to capture, described on the project's first day.

The employee injury form follows public OSHA forms. The vehicle accident form has no government form behind it. It uses the items the author asked for (drivers, vehicles, other party insurance, police report, photos) plus common accident report questions. The property damage or loss form has no government form behind it either. Its questions are common property loss report items, proposed during the build and approved by the author in the design brief. The non-employee injury form (customer, visitor, vendor) has no government form behind it either. Its questions are common premises incident report items from the same approved brief. One help note on it comes from OSHA: 29 CFR 1904.31, which says a temp or contract worker you supervise day to day goes on your own log.

No employer or client data, forms, screenshots, field lists, procedures, or proprietary material was used. No vendor software was copied or referenced. All sample data in the tool is made up.

## Public sources consulted

Each page below was fetched from osha.gov on 2026-11-30 and the rules in the tool were checked against it. 29 CFR 1904.39 was fetched again on 2026-12-01 for paragraph (b)(3). 29 CFR 1904.31 was fetched on 2026-12-01. 29 CFR 1904.4, 1904.5, 1904.7, 1904.8, 1904.29, 1904.33 and 1904.39 were read again on 2026-12-01 for the changes in v0.4.2. 29 CFR 1904.35 was fetched on 2026-12-01 for the changes in v0.4.3. 29 CFR 1904.33 was read again on 2026-12-01 for the changes in v0.4.4. 29 CFR 1904.1, 1904.2, 1904.7, 1904.30, 1904.31 and 1904.32 were read on 2026-12-02 for the changes in v0.4.5.

For batch 6 on 2026-12-02, the following pages were also read on osha.gov: 29 CFR 1904.1, 1904.5, 1904.6, 1904.31, 1904.32, 1904.35, 1904.39, 1904.40, 1904.41, Appendix A to Subpart B, osha.gov/stateplans and osha.gov/injuryreporting. The NAICS lookup at census.gov/naics was also read that day.

| Source | Link | Used for |
|---|---|---|
| OSHA Forms 300, 300A, 301 and instructions | https://www.osha.gov/sites/default/files/OSHA-RK-Forms-Package.pdf | Field names, column letters, item numbers, required statements |
| OSHA recordkeeping forms page | https://www.osha.gov/recordkeeping/forms | Where the forms live, Spanish forms package |
| OSHA recordkeeping page | https://www.osha.gov/recordkeeping | Linked from the disclaimer so a business can check the current federal rules itself (link checked 2026-12-01) |
| OSHA State Plans page | https://www.osha.gov/stateplans | Linked from the disclaimer and the OSHA form screens: some states run their own program with different or additional requirements (link checked 2026-12-01) |
| 29 CFR 1904.1 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.1 | Size exemption: 10 or fewer employees at all times in the last calendar year, counted across the whole company at its peak, and what every employer still has to report |
| 29 CFR 1904.2 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.2 | Partial exemption for establishments in listed low hazard industries. The tool points to the list and does not check it |
| 29 CFR 1904.4 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.4 | What makes a case recordable: work related, a new case, and one of the criteria in 1904.7 to 1904.12 |
| 29 CFR 1904.5 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5 | Work relatedness, the presumption for events in the work environment, the listed exceptions |
| 29 CFR 1904.7 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7 | Recording criteria, day counting, estimates for open cases and for an employee who leaves because of the injury, the complete first aid list and what counts as medical treatment |
| 29 CFR 1904.8 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.8 | Needlesticks and cuts from contaminated sharps |
| 29 CFR 1904.30 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.30 | A separate 300 log for each establishment expected to operate a year or longer. Why the tool says to use one records folder for each |
| 29 CFR 1904.29 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29 | Equivalent forms, 7 day rule, privacy cases |
| 29 CFR 1904.31 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31 | Covered employees: who goes on your own log. Owners and partners of a sole proprietorship or partnership are not employees |
| 29 CFR 1904.32 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.32 | Annual summary, and who may certify it |
| 29 CFR 1904.33 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33 | Retention, and updating the log when a case changes. Why a voided entry is lined out and kept, not erased |
| 29 CFR 1904.35 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.35 | Who may see the 300 log and a 301, and what is removed first. Why the 301 data is kept in its own file |
| 29 CFR 1904.39 | https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39 | Severe event reporting: deadlines, how to report, when the clock starts, heart attacks, road and public transportation exceptions, definitions |
| Chrome Translator API docs | https://developer.chrome.com/docs/ai/translator-api | Optional on-device translation |
| Edge Translator API docs | https://learn.microsoft.com/en-us/microsoft-edge/web-ai/translator-api | Optional on-device translation |

## How to read the tables

| Source type | Meaning |
|---|---|
| OSHA (public) | The field or rule exists because a public OSHA form or regulation asks for it. The citation says which one. |
| General industry practice, requested by the author | The author listed it in the original project request. |
| General industry practice, proposed during the AI assisted build | The AI assistant proposed it as a common incident report question and the author approved it in the design brief. |

The tables below are generated from the tool's own code, so they can't drift from what the tool does. The same list is inside the tool under "About and sources".

## Rules built into the tool

The employee injury Excel workbook includes the OSHA 300 log.

| Rule | Source |
|---|---|
| A case is suggested as recordable when it is work related and results in death, days away from work, restricted work or job transfer, medical treatment beyond first aid, loss of consciousness, or a significant diagnosed injury or illness. Case updates that show one of those outcomes count too. The owner picks the answer; the tool never fills it in. | [29 CFR 1904.4(a); 1904.5(a); 1904.7(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| An amputation, the loss of an eye, or an in-patient admission for care or treatment is suggested as recordable, because none of them is on OSHA's complete first aid list. | [29 CFR 1904.7(b)(5)(ii) and (iii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| A work-related needlestick or cut from a sharp object contaminated with another person's blood or other potentially infectious material is suggested as recordable, as an Injury and a privacy case. | [29 CFR 1904.8(a); 1904.29(b)(7)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.8) |
| The suggestion does not check the special criteria for medical removal, hearing loss, or tuberculosis. The tool says so next to the suggestion. | [29 CFR 1904.4(a); 1904.9 to 1904.11](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.4) |
| When a case update shows days away from work, a job transfer or restriction, or a death on a case that is not on the log, the tool asks whether to add it and keeps the answer, the name, and the reason. | [29 CFR 1904.33(b)(1); 1904.7(b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33) |
| Day counts use calendar days and start the day after the injury. Weekends and holidays count. The help note says a transfer or restriction that covers only the day of the injury does not count. | [29 CFR 1904.7(b)(3)(i) and (iv); 1904.7(b)(4)(iii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| No days are counted from the date of death on. A count that runs past today, because a return date is in the future, is marked as an estimate. | [Build choice; see 29 CFR 1904.7(b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Days away plus days of job transfer or restriction stop at 180 total. | [29 CFR 1904.7(b)(3)(vii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Counting stops when the employee leaves for a reason unrelated to the injury. If they leave because of the injury, the tool requires an estimate of the remaining days. | [29 CFR 1904.7(b)(3)(viii)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| A case is recorded only in the year of injury. Open cases at year end use an estimate that is corrected later. The 300A screen lists open cases that have no expected return date. | [29 CFR 1904.7(b)(3)(ix)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| Restricted days are counted the same way as days away. A permanent job modification stops the count, with at least one day counted. | [29 CFR 1904.7(b)(4)(xi)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| The first aid help note carries OSHA's complete first aid list and the common examples of medical treatment. | [29 CFR 1904.7(b)(5)(i) to (v)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| One box is marked per case in columns G to J, for the most serious outcome. | [OSHA Form 300 instructions](https://www.osha.gov/recordkeeping/forms) |
| Equivalent forms are allowed if they have the same information, are as readable, and use the same instructions. Records may be kept on a computer. | [29 CFR 1904.29(a), (b)(4), (b)(5)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29) |
| Recordable cases are entered on the 300 and the 301 within 7 calendar days of learning that a recordable case occurred. The tool states the deadline. It does not track it. | [29 CFR 1904.29(b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29) |
| Privacy concern cases show "Privacy case" instead of the name on the 300, and a separate confidential list is kept. When a case becomes a privacy case, its folder is renamed so the folder name no longer shows the employee. | [29 CFR 1904.29(b)(6) to (b)(9)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.29) |
| The 301 data is saved as its own file, apart from the yearly log, because it holds names, home addresses, and birth dates. The file notes that an authorized employee representative gets only the part of a 301 about the case. | [29 CFR 1904.35(b)(2)(v)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.35) |
| Day counts on open cases are refreshed when the records folder is opened. Each log and form says the date its counts run through. | [29 CFR 1904.7(b)(3); 1904.33(b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.7) |
| On cases with a vehicle cause, the banner notes that a motor vehicle accident on a public street or highway outside a construction work zone, or an event on a commercial or public transportation system, does not have to be reported but is still recorded. | [29 CFR 1904.39(b)(3) and (b)(4)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| Severe event banner: a death within 8 hours; a formal in-patient admission for care or treatment, an amputation, or the loss of an eye within 24 hours, counted from the event or from when the employer or its agent learns of it. Phone 1-800-321-OSHA (6742), the Area Office, or osha.gov. A message, fax, or email does not count. | [29 CFR 1904.39(a), (b)(1), (b)(6) to (b)(11)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| The severe event banner stays up when the answer to work related is No or Not sure, with a note that work relatedness is presumed for events in the work environment and that a heart attack at work is still reported. | [29 CFR 1904.5(a); 1904.39(b)(5)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| Year end summary: totals of the 300, establishment and employment information, executive certification, posting February 1 to April 30. An equivalent summary carries the employee access and penalty statements. A help note lists who may certify. The year list always offers the last five years, so a summary can be opened for a year with no cases. | [29 CFR 1904.32; 1904.33(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.32) |
| Records are kept 5 years after the year they cover and updated when a case changes. Changes to a saved report keep a history. | [29 CFR 1904.33](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33) |
| A case update or a whole report entered by mistake can be voided with a name and a reason. The original entry stays in the history, lined out. A voided report is left out of the logs and OSHA forms, and can be restored. | [29 CFR 1904.33(b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.33) |
| Setup asks for the most employees the whole company had at any one time last calendar year. With 10 or fewer, the Logs screen says OSHA records are not required for the year unless OSHA or the Bureau of Labor Statistics asks in writing, and that a death, an in-patient hospitalization, an amputation, or the loss of an eye is still reported. With more than 10, it points to the low hazard industry list. | [29 CFR 1904.1(a), (b)(1), (b)(2); 1904.2(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.1) |
| When more than one location is listed, the tool notes that OSHA wants a separate 300 log for each establishment expected to operate for a year or longer, and suggests one records folder per establishment. | [29 CFR 1904.30(a)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.30) |
| The help note on the employee name says owners of a sole proprietorship, partners, and self-employed people are not employees for recordkeeping. | [29 CFR 1904.31(a), (b)(1)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31) |
| The non-employee injury form sends you to the employee injury form for a temp or contract worker you supervise day to day, because those cases go on your own log. | [29 CFR 1904.31(a), (b)(2), (b)(3)](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.31) |
| Form field names and numbering for the 300, 300A, and 301. | [OSHA Forms for Recording Work-Related Injuries and Illnesses](https://www.osha.gov/sites/default/files/OSHA-RK-Forms-Package.pdf) |

## Next steps, photo checklists and other guidance

| Guidance | Source |
|---|---|
| Report this injury to your workers' compensation insurance carrier or agent now. Then open the case to add the report date and claim number. States and policies set their own deadlines, and this tool does not track them. | General industry practice, proposed during the AI assisted build |
| Tell your insurance carrier or agent. | General industry practice, proposed during the AI assisted build |
| Give the employee any claim paperwork your state requires. | General industry practice, proposed during the AI assisted build |
| Save any video of the incident before it is recorded over. | General industry practice, proposed during the AI assisted build |
| Add a case update whenever the work status changes. | General industry practice, proposed during the AI assisted build |
| Be kind and helpful, but don't discuss fault or promise to pay bills. Let your insurance carrier handle that. | General industry practice, proposed during the AI assisted build |
| Photo checklist: all four sides of each vehicle, license plates, the scene and road, the other driver's license and insurance card, and any property that was hit. | General industry practice, proposed during the AI assisted build |
| Photo checklist: take photos before cleanup if it is safe. Wide shots of the area, close ups of the damage, serial number plates, and anything that shows the cause. | General industry practice, proposed during the AI assisted build |
| Photo checklist: the spot exactly as it was found, before cleanup if it is safe. The floor or ground, any object involved, warning signs or cones, and the lighting. Keep any broken item that was involved. | General industry practice, proposed during the AI assisted build |
| Year-end electronic filing of OSHA forms | [29 CFR 1904.41](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.41) |
| Since the last update, was the employee admitted to a hospital as an in-patient for care or treatment? | [29 CFR 1904.39](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| Since the last update, did the employee have an amputation? | [29 CFR 1904.39](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |
| Since the last update, did the employee lose an eye? | [29 CFR 1904.39](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.39) |

## Fields

### Employee injury or illness form

#### Incident details

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | General industry practice, requested by the author | Auto filled to today |
| Reported by (full name) | OSHA (public) | Form 301, "Completed by" |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Location | General industry practice, requested by the author | Free text, or a dropdown if locations are listed in setup |
| Exact location | OSHA (public) | Form 300 column E |

#### Employee information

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

#### Incident description

| Field | Source type | Citation or note |
|---|---|---|
| Date of injury or onset of illness | OSHA (public) | Form 300 column D; Form 301 item 11 |
| Time employee began work | OSHA (public) | Form 301 item 12 |
| Time of event | OSHA (public) | Form 301 item 13 |
| Time cannot be determined | OSHA (public) | Form 301 item 13 |
| What was the employee doing just before the incident? | OSHA (public) | Form 301 item 14 |
| What happened? How did the injury occur? | OSHA (public) | Form 301 item 15 |
| What was the injury or illness? | OSHA (public) | Form 301 item 16; Form 300 column F |
| Body part affected | General industry practice, requested by the author | Also feeds Form 300 column F |
| Side of body | General industry practice, proposed during the AI assisted build |  |
| What object or substance directly harmed the employee? | OSHA (public) | Form 301 item 17; Form 300 column F |
| Type of injury | General industry practice, requested by the author | List wording is general practice. Optional, since OSHA does not ask for it |
| Cause | General industry practice, requested by the author | List wording is general practice. Optional, since OSHA does not ask for it |
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Treatment

| Field | Source type | Citation or note |
|---|---|---|
| Treatment received | General industry practice, requested by the author | First aid list and medical treatment examples from 29 CFR 1904.7(b)(5)(i) to (v) |
| Was the employee seen at a clinic, urgent care, or hospital? | General industry practice, proposed during the AI assisted build |  |
| Name of physician or other health care professional | OSHA (public) | Form 301 item 6 |
| If treated away from the worksite, facility name | OSHA (public) | Form 301 item 7 |
| Facility street | OSHA (public) | Form 301 item 7 |
| Facility city, state, ZIP | OSHA (public) | Form 301 item 7 |
| Was the employee treated in an emergency room? | OSHA (public) | Form 301 item 8 |
| Was the employee hospitalized overnight as an in-patient? | OSHA (public) | Form 301 item 9 |
| Was the employee formally admitted to a hospital or clinic for care or treatment, for any length of time? | OSHA (public) | 29 CFR 1904.39(a)(2), (b)(9) and (b)(10) |

#### Outcome and OSHA recordkeeping

| Field | Source type | Citation or note |
|---|---|---|
| Is the injury or illness work-related? | OSHA (public) | 29 CFR 1904.5(a) and (b)(2) |
| Did the injury or illness result in the employee's death? | OSHA (public) | Form 300 column G; 29 CFR 1904.7(a) |
| Date of death | OSHA (public) | Form 301 item 18 |
| Did a physician or other licensed health care professional recommend days away from work, or did the employer require them? | OSHA (public) | Form 300 columns H and K; 29 CFR 1904.7(b)(3) |
| First day away from work | General industry practice, requested by the author | Needed to count days under 29 CFR 1904.7(b)(3) |
| Did a physician or other licensed health care professional recommend a job transfer or restriction, or did the employer require it? | OSHA (public) | Form 300 columns I and L; 29 CFR 1904.7(b)(4) |
| First day of transfer or restriction | General industry practice, requested by the author | Needed to count days under 29 CFR 1904.7(b)(4)(xi) |
| Restriction details | General industry practice, proposed during the AI assisted build |  |
| Did the employee lose consciousness? | OSHA (public) | 29 CFR 1904.7(b)(6) |
| Did a physician or other licensed health care professional diagnose a significant injury or illness? | OSHA (public) | 29 CFR 1904.7(b)(7) |
| Did the injury result in an amputation? | OSHA (public) | 29 CFR 1904.39(a)(2) and (b)(11) |
| Did the injury result in the loss of an eye? | OSHA (public) | 29 CFR 1904.39(a)(2) |
| Needlestick or cut from a sharp object contaminated with another person's blood or other potentially infectious material? | OSHA (public) | 29 CFR 1904.8(a) |
| Injury or illness category | OSHA (public) | Form 300 column M (1) to (6) |
| Is this a privacy concern case? (The employee's name is kept off the OSHA 300 log.) | OSHA (public) | 29 CFR 1904.29(b)(6) to (b)(8) |
| Record this case on the OSHA 300 log? | OSHA (public) | 29 CFR 1904.4(a), 1904.7(a), 1904.8(a); the owner makes the decision |
| Person who made the decision | General industry practice, proposed during the AI assisted build |  |
| Reason for excluding the case from the OSHA 300 log | General industry practice, proposed during the AI assisted build |  |

#### Investigation, corrective action and workers' compensation

| Field | Source type | Citation or note |
|---|---|---|
| Was personal protective equipment (PPE) required for the task? | General industry practice, requested by the author |  |
| Was the required PPE being worn? | General industry practice, requested by the author |  |
| Type of personal protective equipment | General industry practice, requested by the author |  |
| Had the employee been trained on this task? | General industry practice, proposed during the AI assisted build |  |
| Equipment or tool involved | General industry practice, proposed during the AI assisted build |  |
| Contributing unsafe condition or act | General industry practice, proposed during the AI assisted build |  |
| Root cause | General industry practice, proposed during the AI assisted build |  |
| Employee's own statement | General industry practice, proposed during the AI assisted build |  |
| Corrective action to prevent recurrence | General industry practice, requested by the author |  |
| Person responsible | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |
| Reported to the workers' compensation carrier or agent? | General industry practice, proposed during the AI assisted build | The same three insurance questions as the other forms |
| Date reported to the carrier | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |

### Vehicle accident form

#### Incident details

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | General industry practice, requested by the author | Auto filled to today |
| Reported by (full name) | General industry practice, requested by the author |  |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Business location where the vehicle is based | General industry practice, requested by the author | Free text, or a dropdown if locations are listed in setup |

#### Accident details

| Field | Source type | Citation or note |
|---|---|---|
| Date of accident | General industry practice, requested by the author | The author asked that every report capture the actual date |
| Time of accident | General industry practice, proposed during the AI assisted build |  |
| Time cannot be determined | General industry practice, proposed during the AI assisted build |  |
| Accident location | General industry practice, proposed during the AI assisted build |  |
| Conditions (weather, road, lighting) | General industry practice, proposed during the AI assisted build |  |
| Weather | General industry practice, proposed during the AI assisted build |  |
| Road conditions | General industry practice, proposed during the AI assisted build |  |
| Lighting conditions | General industry practice, proposed during the AI assisted build |  |
| Direction of travel of the company vehicle | General industry practice, proposed during the AI assisted build |  |
| Describe what happened. | General industry practice, requested by the author |  |

#### Driver and vehicle information

| Field | Source type | Citation or note |
|---|---|---|
| Driver's full name | General industry practice, requested by the author |  |
| Is the driver an employee? | General industry practice, proposed during the AI assisted build |  |
| Driver's license number | General industry practice, requested by the author |  |
| License state | General industry practice, requested by the author |  |
| Was the driver on company business at the time? | General industry practice, proposed during the AI assisted build |  |
| Vehicle ownership | General industry practice, requested by the author |  |
| Vehicle (year, make, model) | General industry practice, requested by the author |  |
| Vehicle year | General industry practice, requested by the author |  |
| Make | General industry practice, requested by the author |  |
| Model | General industry practice, requested by the author |  |
| License plate and state | General industry practice, requested by the author |  |
| VIN | General industry practice, requested by the author |  |
| Unit or fleet number, if any | General industry practice, proposed during the AI assisted build |  |
| Damage to the company vehicle | General industry practice, requested by the author |  |
| Is the company vehicle drivable? | General industry practice, proposed during the AI assisted build |  |
| Towed to (shop or yard, and phone) | General industry practice, proposed during the AI assisted build |  |
| Company vehicle passengers (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Other people, vehicles, or property

| Field | Source type | Citation or note |
|---|---|---|
| Was another vehicle, person, or someone else's property involved? | General industry practice, requested by the author |  |
| Other party | General industry practice, requested by the author |  |
| Other party: Role in the incident | General industry practice, proposed during the AI assisted build |  |
| Other party: Full name | General industry practice, requested by the author |  |
| Other party: Phone | General industry practice, requested by the author |  |
| Other party: Address | General industry practice, proposed during the AI assisted build |  |
| Other party: Driver's license number and state | General industry practice, proposed during the AI assisted build |  |
| Other party: Vehicle (year, make, model, color) | General industry practice, requested by the author |  |
| Other party: License plate and state | General industry practice, requested by the author |  |
| Other party: Insurance company | General industry practice, requested by the author |  |
| Other party: Policy number | General industry practice, requested by the author |  |
| Other party: Damage or injury, as observed | General industry practice, proposed during the AI assisted build |  |

#### Injuries, police, and witnesses

| Field | Source type | Citation or note |
|---|---|---|
| Was anyone injured? | General industry practice, proposed during the AI assisted build |  |
| Who was injured, how, and where were they taken? | General industry practice, proposed during the AI assisted build |  |
| Was a company employee injured? | General industry practice, proposed during the AI assisted build | Leads to a linked employee injury report |
| Were police called? | General industry practice, requested by the author |  |
| Police agency, report number and officer | General industry practice, requested by the author |  |
| Police agency | General industry practice, requested by the author |  |
| Police report number | General industry practice, requested by the author |  |
| Officer name and badge number | General industry practice, proposed during the AI assisted build |  |
| Were any citations issued? | General industry practice, proposed during the AI assisted build |  |
| Citation issued to whom, and for what violation? | General industry practice, proposed during the AI assisted build |  |
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Insurance and follow-up

| Field | Source type | Citation or note |
|---|---|---|
| Reported to the insurance carrier or agent? | General industry practice, proposed during the AI assisted build |  |
| Date reported to insurance | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |
| What contributed to the accident? | General industry practice, proposed during the AI assisted build |  |
| Corrective action to prevent recurrence | General industry practice, requested by the author |  |
| Person responsible | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |

### Property damage or loss form

#### Incident details

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | General industry practice, requested by the author | Auto filled to today |
| Reported by (full name) | General industry practice, requested by the author |  |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Business location | General industry practice, requested by the author | Free text, or a dropdown if locations are listed in setup |
| Exact location | General industry practice, proposed during the AI assisted build |  |

#### Property damaged or lost

| Field | Source type | Citation or note |
|---|---|---|
| What kind of property? | General industry practice, proposed during the AI assisted build |  |
| Property ownership | General industry practice, proposed during the AI assisted build |  |
| Owner's or leasing company's name and phone | General industry practice, proposed during the AI assisted build |  |
| Describe what was damaged or lost | General industry practice, proposed during the AI assisted build |  |

#### Incident description

| Field | Source type | Citation or note |
|---|---|---|
| Date of incident | General industry practice, requested by the author | The author asked that every report capture the actual date |
| The exact date is not known | General industry practice, proposed during the AI assisted build |  |
| Time of incident | General industry practice, proposed during the AI assisted build |  |
| Time cannot be determined | General industry practice, proposed during the AI assisted build |  |
| Cause | General industry practice, proposed during the AI assisted build |  |
| Were there signs of forced entry? | General industry practice, proposed during the AI assisted build |  |
| Describe what happened. | General industry practice, requested by the author |  |
| Person who discovered the damage or loss | General industry practice, proposed during the AI assisted build |  |
| Date found | General industry practice, proposed during the AI assisted build |  |
| Time found | General industry practice, proposed during the AI assisted build |  |
| When was the property last seen intact or in place? | General industry practice, proposed during the AI assisted build | Asked only when the exact date or time is not known |

#### Extent of loss and response

| Field | Source type | Citation or note |
|---|---|---|
| Extent of damage or loss | General industry practice, proposed during the AI assisted build |  |
| Estimated cost | General industry practice, proposed during the AI assisted build |  |
| Is any equipment or area out of service, or are business operations interrupted? | General industry practice, proposed during the AI assisted build |  |
| Is any equipment or area out of service? | General industry practice, proposed during the AI assisted build |  |
| What is affected, and until when? | General industry practice, proposed during the AI assisted build |  |
| Did it interrupt business operations? | General industry practice, proposed during the AI assisted build |  |
| Emergency steps taken | General industry practice, proposed during the AI assisted build |  |
| Repair or remediation vendor contacted (name and phone) | General industry practice, proposed during the AI assisted build |  |
| Was a repair or remediation vendor contacted? | General industry practice, proposed during the AI assisted build |  |
| Company name and phone | General industry practice, proposed during the AI assisted build |  |

#### Injuries, police, fire, and witnesses

| Field | Source type | Citation or note |
|---|---|---|
| Was anyone injured? | General industry practice, proposed during the AI assisted build |  |
| Who was injured, how, and where were they taken? | General industry practice, proposed during the AI assisted build |  |
| Was a company employee injured? | General industry practice, proposed during the AI assisted build | Leads to a linked employee injury report |
| Were police called? | General industry practice, proposed during the AI assisted build |  |
| Police agency and report number | General industry practice, proposed during the AI assisted build |  |
| Police agency | General industry practice, proposed during the AI assisted build |  |
| Police report number | General industry practice, proposed during the AI assisted build |  |
| Was the fire department called? | General industry practice, proposed during the AI assisted build |  |
| Fire department and report number | General industry practice, proposed during the AI assisted build |  |
| Fire department | General industry practice, proposed during the AI assisted build |  |
| Fire report or incident number | General industry practice, proposed during the AI assisted build |  |
| Is video footage available? | General industry practice, proposed during the AI assisted build |  |
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |

#### Insurance and follow-up

| Field | Source type | Citation or note |
|---|---|---|
| Reported to the insurance carrier or agent? | General industry practice, proposed during the AI assisted build |  |
| Date reported to insurance | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |
| What contributed to the damage or loss? | General industry practice, proposed during the AI assisted build |  |
| Corrective action to prevent recurrence | General industry practice, requested by the author |  |
| Person responsible | General industry practice, proposed during the AI assisted build |  |
| Due date | General industry practice, proposed during the AI assisted build |  |
| Date completed | General industry practice, proposed during the AI assisted build |  |

### Non-employee injury (customer, visitor, vendor) form

#### Incident details

| Field | Source type | Citation or note |
|---|---|---|
| Date reported | General industry practice, requested by the author | Auto filled to today |
| Reported by (full name) | General industry practice, requested by the author |  |
| Reporter's title | General industry practice, proposed during the AI assisted build |  |
| Reporter's phone | General industry practice, proposed during the AI assisted build |  |
| Business location | General industry practice, requested by the author | Free text, or a dropdown if locations are listed in setup |
| Exact location | General industry practice, proposed during the AI assisted build |  |

#### Injured person information

| Field | Source type | Citation or note |
|---|---|---|
| Injured person's full name | General industry practice, proposed during the AI assisted build |  |
| Reason for visit | General industry practice, proposed during the AI assisted build | Help note based on 29 CFR 1904.31(a), (b)(2) and (b)(3) |
| Reason for being on the premises | General industry practice, proposed during the AI assisted build |  |
| Company name | General industry practice, proposed during the AI assisted build |  |
| Phone | General industry practice, proposed during the AI assisted build |  |
| Address | General industry practice, proposed during the AI assisted build |  |

#### Incident description

| Field | Source type | Citation or note |
|---|---|---|
| Date of incident | General industry practice, requested by the author | The author asked that every report capture the actual date |
| Time of incident | General industry practice, proposed during the AI assisted build |  |
| Time cannot be determined | General industry practice, proposed during the AI assisted build |  |
| What was the person doing immediately before the incident? | General industry practice, proposed during the AI assisted build |  |
| Describe what happened. | General industry practice, requested by the author |  |
| The person's account of what happened, in their own words | General industry practice, proposed during the AI assisted build |  |

#### Site conditions

| Field | Source type | Citation or note |
|---|---|---|
| Walking surface | General industry practice, proposed during the AI assisted build |  |
| Lighting conditions | General industry practice, proposed during the AI assisted build |  |
| Describe the walking surface or hazard | General industry practice, proposed during the AI assisted build |  |
| Did the incident occur outdoors? | General industry practice, proposed during the AI assisted build |  |
| Weather or indoors | General industry practice, proposed during the AI assisted build |  |
| Were warning signs or cones in place? | General industry practice, proposed during the AI assisted build |  |
| Footwear, as observed | General industry practice, proposed during the AI assisted build |  |

#### Injury and response

| Field | Source type | Citation or note |
|---|---|---|
| Pain or injury reported by the person | General industry practice, proposed during the AI assisted build |  |
| Visible injury, as observed | General industry practice, proposed during the AI assisted build |  |
| Body part | General industry practice, proposed during the AI assisted build |  |
| Side of body | General industry practice, proposed during the AI assisted build |  |
| Was first aid offered? | General industry practice, proposed during the AI assisted build |  |
| What first aid was given, and by whom? | General industry practice, proposed during the AI assisted build |  |
| Was an ambulance or 911 called? | General industry practice, proposed during the AI assisted build |  |
| Did the person decline medical treatment? | General industry practice, proposed during the AI assisted build |  |
| Where did the person go after the incident? | General industry practice, proposed during the AI assisted build |  |

#### Witnesses and evidence

| Field | Source type | Citation or note |
|---|---|---|
| Witnesses (name and phone, one per line) | General industry practice, proposed during the AI assisted build |  |
| Was the scene photographed as found? | General industry practice, proposed during the AI assisted build |  |
| Is video footage available? | General industry practice, proposed during the AI assisted build |  |
| Has a copy of the footage been saved? | General industry practice, proposed during the AI assisted build |  |

#### Insurance and follow-up

| Field | Source type | Citation or note |
|---|---|---|
| Reported to the insurance carrier or agent? | General industry practice, proposed during the AI assisted build |  |
| Date reported to insurance | General industry practice, proposed during the AI assisted build |  |
| Claim number | General industry practice, proposed during the AI assisted build |  |
| What contributed to the incident? | General industry practice, proposed during the AI assisted build |  |
| Corrective action to prevent recurrence | General industry practice, requested by the author |  |
| Person responsible | General industry practice, proposed during the AI assisted build |  |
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
| Employee injury or illness | What object or substance directly harmed the employee? | Identify the object or substance that directly caused harm, such as a knife, wet floor, ladder or cleaning solvent. Leave blank if this does not apply. | Form 301 item 17; Form 300 column F |
| Employee injury or illness | Treatment received | Medical treatment includes stitches, staples, prescription medicine (or a non-prescription one at prescription strength), rigid splints or other devices that hold a body part still, physical therapy, and chiropractic care.<br>OSHA's first aid list is complete. Anything not on it is medical treatment.<br>First aid is only:<br>• Non-prescription medicine at non-prescription strength<br>• Tetanus shots (other shots, such as hepatitis B or rabies, are medical treatment)<br>• Cleaning, flushing, or soaking a wound on the surface of the skin<br>• Bandages, gauze pads, butterfly bandages, or Steri-Strips<br>• Hot or cold therapy<br>• Elastic bandages, wraps, or non-rigid back belts<br>• A temporary splint, sling, neck collar, or back board used only to move the injured person<br>• Drilling a fingernail or toenail to relieve pressure, or draining a blister<br>• Eye patches<br>• Removing something from the eye with only irrigation or a cotton swab<br>• Removing a splinter or other material from anywhere else with irrigation, tweezers, or a cotton swab<br>• Finger guards<br>• Massage<br>• Drinking fluids for heat stress<br>It counts even if the employee does not follow the recommended treatment. It does not matter who gives the care. A visit only for observation, counseling, or tests such as X-rays is not medical treatment. | General industry practice, requested by the author. First aid list and medical treatment examples from 29 CFR 1904.7(b)(5)(i) to (v) |
| Employee injury or illness | Was the employee treated in an emergency room? | This question is about a hospital emergency room. For urgent care or a walk-in clinic, answer No and enter the clinic's name under the facility question. | Form 301 item 8 |
| Employee injury or illness | Was the employee hospitalized overnight as an in-patient? | Formally admitted to the hospital, not just seen and sent home. OSHA's Form 301 asks this. It means formally admitted and kept overnight. An emergency room visit with same day release is not in-patient. | Form 301 item 9 |
| Employee injury or illness | Was the employee formally admitted to a hospital or clinic for care or treatment, for any length of time? | OSHA's 24 hour reporting rule covers a formal admission to the in-patient service of a hospital or clinic for care or treatment, even for less than a night. Admission only for observation or diagnostic testing does not count. An emergency room visit with no admission does not count. | 29 CFR 1904.39(a)(2), (b)(9) and (b)(10) |
| Employee injury or illness | Is the injury or illness work-related? | OSHA presumes it is work related when an event or exposure in the work environment caused or contributed to it, or significantly made worse a condition the employee already had ([29 CFR 1904.5](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5)(a)). The exceptions are narrow, and most apply only when the cause is solely outside work. Examples: symptoms that show up at work but come solely from something outside work; an injury that comes solely from eating or drinking for personal use, from personal grooming, from self medication for a non-work condition, or from a personal task outside assigned work hours; a car accident in the company parking lot or access road while commuting; the common cold or flu; and a mental illness, unless the employee gives you a licensed health care professional's opinion that it is work related ([29 CFR 1904.5](https://www.osha.gov/laws-regs/regulations/standardnumber/1904/1904.5)(b)(2)). When unsure, pick "Not sure" and read OSHA's rule at [osha.gov/recordkeeping](https://www.osha.gov/recordkeeping) before you decide. | 29 CFR 1904.5(a) and (b)(2) |
| Employee injury or illness | Did a physician or other licensed health care professional recommend days away from work, or did the employer require them? | Count the recommended or required days even if the employee worked anyway. Include weekends and holidays. Exclude the day of injury. The tool counts days from your case updates. | Form 300 columns H and K; 29 CFR 1904.7(b)(3) |
| Employee injury or illness | Did a physician or other licensed health care professional recommend a job transfer or restriction, or did the employer require it? | Count the recommended or required transfer or restriction even if the employee performed their usual duties anyway. A transfer or restriction that covers only the day of the injury does not count. | Form 300 columns I and L; 29 CFR 1904.7(b)(4) |
| Employee injury or illness | Did the employee lose consciousness? | Any loss of consciousness counts, no matter how short. | 29 CFR 1904.7(b)(6) |
| Employee injury or illness | Did a physician or other licensed health care professional diagnose a significant injury or illness? | Cancer, a chronic irreversible disease, a fractured or cracked bone, or a punctured eardrum, diagnosed by a doctor or other licensed health care professional. | 29 CFR 1904.7(b)(7) |
| Employee injury or illness | Did the injury result in an amputation? | Loss of all or part of a limb or other external body part, including a fingertip, with or without bone loss, and a part that was cut off and reattached, and a medical amputation because the part could not be saved. Not an amputation: skin torn away, a scalping, a severed ear, or a broken or chipped tooth. The removal of an eye is not an amputation either; answer the loss of an eye question for that. | 29 CFR 1904.39(a)(2) and (b)(11) |
| Employee injury or illness | Needlestick or cut from a sharp object contaminated with another person's blood or other potentially infectious material? | A needle, lancet, scalpel, broken glass, or other sharp object that had another person's blood or other potentially infectious material on it. A clean needle or a cut from a clean tool is not this. | 29 CFR 1904.8(a) |
| Employee injury or illness | Injury or illness category | Most cases are "Injury". Pick an illness category for things like a rash from chemicals, breathing problems from fumes, or work related hearing loss. | Form 300 column M (1) to (6) |
| Employee injury or illness | Is this a privacy concern case? (The employee's name is kept off the OSHA 300 log.) | A case where the employee's name stays off the log. Only these: injury to an intimate body part or the reproductive system, sexual assault, mental illness, HIV, hepatitis, tuberculosis, a needlestick or cut from a sharp object contaminated with another person's blood, or another illness where the employee asks to keep their name off the log. The name stays off the OSHA 300. | 29 CFR 1904.29(b)(6) to (b)(8) |
| Employee injury or illness | Record this case on the OSHA 300 log? | Goes on the OSHA 300 log. The tool's suggestion comes from your answers and any case updates. Nothing is picked for you. You make the final call. When unsure, check OSHA's recordkeeping pages at osha.gov/recordkeeping or call your OSHA Area Office. A safety professional can also help. | 29 CFR 1904.4(a), 1904.7(a), 1904.8(a); the owner makes the decision |
| Employee injury or illness | Was personal protective equipment (PPE) required for the task? | protective gear such as gloves, safety glasses or a hard hat | General industry practice, requested by the author |
| Employee injury or illness | Root cause | the underlying reason it happened | General industry practice, proposed during the AI assisted build |
| Employee injury or illness | Reported to the workers' compensation carrier or agent? | Your workers' comp insurance company. Workers' compensation is separate from OSHA. This tool does not file a claim or tell your carrier anything. | General industry practice, proposed during the AI assisted build. The same three insurance questions as the other forms |
| Vehicle accident | Describe what happened. | Write what happened, in order. Facts only. Don't guess, and don't say who was at fault. Include each vehicle’s direction of travel. | General industry practice, requested by the author |
| Vehicle accident | Was the driver on company business at the time? | Was the driver doing something for the business at the time, such as a bank run or a supply pickup? Commuting usually does not count. | General industry practice, proposed during the AI assisted build |
| Vehicle accident | VIN | The 17 character vehicle ID, on the registration, insurance card, or driver's door jamb. | General industry practice, requested by the author |
| Vehicle accident | Other party | Add one entry for each other driver, pedestrian, cyclist, passenger, or owner of property that was hit. | General industry practice, requested by the author |
| Vehicle accident | Other party: Insurance company | Copy it from the other driver's insurance card, or take a photo of the card. | General industry practice, requested by the author |
| Vehicle accident | Was a company employee injured? | If yes, you'll be asked to start a linked employee injury report after you submit this one. That form holds the OSHA questions. | General industry practice, proposed during the AI assisted build. Leads to a linked employee injury report |
| Vehicle accident | Police report number | The report or incident number the officer gives you. You'll need it for the insurance claim. | General industry practice, requested by the author |
| Property damage or loss | What kind of property? | Pick "Vehicle (parked)" only if the vehicle was parked. If it was being driven, use the vehicle accident form. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Owner's or leasing company's name and phone | Record the owner's name and phone. Stick to facts, and don't promise to pay for it. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Date of incident | If you don't know when it happened, enter the date it was found and check "The exact date is not known". | General industry practice, requested by the author. The author asked that every report capture the actual date |
| Property damage or loss | Describe what happened. | Write what happened, in order. Facts only. Don't guess at the cause or at who is to blame. | General industry practice, requested by the author |
| Property damage or loss | When was the property last seen intact or in place? | The last time someone saw it undamaged or in its place. This helps narrow down when it happened. | General industry practice, proposed during the AI assisted build. Asked only when the exact date or time is not known |
| Property damage or loss | Estimated cost | Enter an approximate cost. Leave blank if the cost is unknown. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Emergency steps taken | Do what is reasonable and safe to stop more damage, such as shutting off water or covering a broken window. Keep receipts. Keep damaged items until your insurance company has seen them or says you can throw them away. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Was a company employee injured? | If yes, you'll be asked to start a linked employee injury report after you submit this one. That form holds the OSHA questions. | General industry practice, proposed during the AI assisted build. Leads to a linked employee injury report |
| Property damage or loss | Police report number | The report or incident number the officer gives you. You'll need it for the insurance claim. | General industry practice, proposed during the AI assisted build |
| Property damage or loss | Is video footage available? | Save a copy now. Many camera systems record over old footage within days. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Reason for visit | If the person is your employee, use the employee injury form. The same goes for a temp or contract worker you supervise day to day. OSHA puts their injuries on your log. | General industry practice, proposed during the AI assisted build. Help note based on 29 CFR 1904.31(a), (b)(2) and (b)(3) |
| Non-employee injury (customer, visitor, vendor) | Phone | Ask politely. If the person declines to provide contact information, record “declined.” | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Describe what happened. | Write what happened, in order. Facts only. Don't guess at the cause, don't say who was at fault, and don't promise to pay medical bills. Include what the person was doing just before. Describe any hazard on the walking surface. | General industry practice, requested by the author |
| Non-employee injury (customer, visitor, vendor) | The person's account of what happened, in their own words | Write what they said as closely as you can, and only if they offered it. Don't press them for a statement. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Were warning signs or cones in place? | A wet floor sign, cones, caution tape, or a barrier that was already in place when it happened. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Footwear, as observed | Only what you saw. Examples: sandals, work boots, high heels. Don't ask them to explain it. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Visible injury, as observed | Only what you could see, such as swelling, a cut, or limping. Don't diagnose. Include the side of the body. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Did the person decline medical treatment? | If they say they are fine and don't want help, write that down. An injury can show up later, and this records that help was offered. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Was the scene photographed as found? | Take them before anything is cleaned up or moved, if it is safe. | General industry practice, proposed during the AI assisted build |
| Non-employee injury (customer, visitor, vendor) | Is video footage available? | Save a copy now. Many camera systems record over old footage within days. | General industry practice, proposed during the AI assisted build |
