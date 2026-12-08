# Flowcharts

These are the design diagrams the tool was built from. GitHub renders them automatically.

## Start to finish

```mermaid
flowchart TD
    A["Double click the HTML file"] --> B{"First time?"}
    B -- Yes --> C["One time setup: business name, locations, pick the records folder"]
    B -- No --> D["Home screen"]
    C --> D
    D --> E["New incident"]
    D --> F["Open an incident / add a case update"]
    D --> G["Logs and printing"]
    E --> H["Intake: incident type, date reported, location"]
    H --> I["Questions for that type"]
    I --> J["Photos and files"]
    J --> K["Review, type your name, title and phone, submit"]
    K --> L["Incident folder created"]
    K --> M["Yearly master log updated"]
    K --> N["Next steps checklist shown"]
    F --> M
    G --> O["Print OSHA 300, 300A, 301 equivalents"]
```

## Incident types

Version 0.4.9 builds all four branches.

```mermaid
flowchart LR
    T{"Incident type"} --> EI["Employee injury or illness"]
    T --> VA["Vehicle accident"]
    T --> PD["Property damage or loss"]
    T --> TP["Non-employee injury"]
    EI --> EI2["Employee, what happened, treatment, OSHA outcome, investigation"]
    VA --> VA2["Driver, vehicles, other party, police, injuries"]
    PD --> PD2["What was damaged, cause, estimate, police or fire"]
    TP --> TP2["Injured person, what happened, conditions, first aid, witnesses"]
    EI2 --> S["Photos, corrective action, typed signature, submit"]
    VA2 --> S
    PD2 --> S
    TP2 --> S
```

## Vehicle accident with an injured employee

The property damage form works the same way: if an employee was hurt, it shows the reporting note and offers a linked employee injury report. On the non-employee form, picking "They work for us" shows the same note and says to use the employee injury form.

```mermaid
flowchart TD
    A["Vehicle accident report"] --> B{"Was one of your employees injured?"}
    B -- No --> C["Saved in the Vehicle Accident folder and log"]
    B -- Yes --> C
    B -- Yes --> W["Red note under the answer: 8 hours for a death, 24 hours for an in-patient hospitalization, amputation or eye loss. Stays on the saved report until the linked report exists"]
    W --> D["Tool offers a linked employee injury report"]
    D --> E["Date, place, driver, and description are copied over"]
    E --> F["Employee injury form asks the OSHA questions"]
    F --> G["Saved in the Employee Injury folder and log"]
    G --- H["Both reports show each other's case number"]
    C --- H
```

## How the tool suggests recordability

The tool suggests. The owner decides, and the tool never fills in the answer. Every suggestion, deadline note and Help note that bears on reporting or recording ends with a line to check with an attorney, the insurance carrier, or the claims administrator (TPA). Sources: 29 CFR 1904.4(a), 1904.5(a), 1904.7(a), 1904.8(a), 1904.29(b)(3), 1904.33(b)(1), 1904.39.

```mermaid
flowchart TD
    A{"Work related?"} -- No --> N["Suggest: not recordable. Still saved in the incident log"]
    A -- Not sure --> Q["No suggestion. Check with your attorney, insurance carrier, or claims administrator (TPA)"]
    A -- Yes --> B{"Any of these? Death, days away, restriction or transfer, medical treatment beyond first aid, loss of consciousness, significant diagnosed injury, amputation, loss of an eye, admission for care, contaminated needlestick or sharp"}
    B -- "No, and the treatment or the diagnosis is Not known yet" --> U["No suggestion. Come back within 7 calendar days of learning more. Listed in the To do box"]
    U --> O
    B -- "No, but hospitalized overnight is Yes" --> K["No suggestion. Caution: the answers do not agree. Check them, and who to ask"]
    K --> O
    B -- No --> N
    B -- Yes --> R["Suggest: recordable"]
    R --> O{"Owner picks Yes or No"}
    N --> O
    Q --> O
    O -- Yes --> V["On the 300. Note: 7 calendar days from learning of the case, and check the entry"]
    O -- No --> W["Kept in the incident log only"]
    O -- "No, where the tool suggested Yes" --> Y["Asks who decided and why. Shown on the yearly log"]
    Y --> W
```

## The OSHA call banner

The banner does not depend on the work related answer. It shows on the intake form, and on the case update form as soon as a later admission, amputation or eye loss is ticked or "Deceased" is picked. It ends by saying the final call is the owner's, to call the attorney, carrier or claims administrator right away when in doubt, and that the OSHA deadline keeps running. Sources: 29 CFR 1904.5(a), 1904.39, and OSHA's State Plans page.

```mermaid
flowchart TD
    S{"Death, formal admission for care or treatment, amputation, or loss of an eye?"} -- No --> X["No banner"]
    S -- Yes --> P{"State typed in setup runs its own State Plan for private employers?"}
    P -- Yes --> P2["Banner starts with a bold line and a link to that State Plan"]
    P -- No --> P3["Banner carries the general line with a link to OSHA's State Plans page"]
    P2 --> U["Red banner on every step: 8 hours for a death, 24 hours for the others, how to report, a voicemail does not count"]
    P3 --> U
    U --> Y{"Work related answered No or Not sure?"}
    Y -- Yes --> Z["Adds: work relatedness is presumed for events at work. If it happened at work, call and ask"]
    U --> T{"Vehicle cause?"}
    T -- Yes --> T2["Adds the public road and public transportation exception"]
```

## The log check after a case update

Source: 29 CFR 1904.33(b)(1).

```mermaid
flowchart TD
    A["Case update saved"] --> B{"Case off the OSHA log, and the update shows days away, restriction or transfer, a death, an in-patient admission, an amputation, the loss of an eye, medical treatment beyond first aid, a significant diagnosis, or loss of consciousness?"}
    B -- No --> C["Back to the incident"]
    B -- Yes --> D["Log check screen with the tool's suggestion"]
    D -- "Yes, with name" --> E["The recordable answer changes to Yes and the case goes on the 300. The change history records every answer that changed"]
    D -- "No, with name and reason" --> F["Stays off the log. The decision is kept in the history"]
    D -- "Decide later" --> G["Warning on the incident, Check log flag on the home list"]
```

## Unfinished reports

```mermaid
flowchart TD
    A["Typing in a report"] --> B["Kept in the records folder as draft.json, a moment after each change"]
    B --> C{"What happens next?"}
    C -- "Submitted" --> D["Report saved, draft.json removed"]
    C -- "Tab closed, reload, or back to home" --> E["Home screen offers: Continue or Discard"]
    C -- "Save fails" --> F["Plain message, answers stay on screen, same case number on the next try"]
    E -- Continue --> A
    E -- Discard --> G["draft.json removed. A folder a failed save left half written, with no case file in it, is removed too"]
```

A correction that was started before someone else changed the same report is merged with that change when it is continued, and the tool says which answers it kept.

Attached files are not kept in an unfinished report. In the demo it lasts only until the tab is closed or reloaded, and the home screen says so.

## Saving a report

A report is written in an order that leaves no half saved case behind. Source: general practice for record keeping, proposed during the build.

```mermaid
flowchart TD
    A["Submit"] --> B{"Already saving?"}
    B -- Yes --> B2["Second click ignored"]
    B -- No --> R{"Report on disk newer than the one on screen? Another window or computer saved first"}
    R -- Yes --> R2["Save refused, with a plain message. A correction is merged into the newer version and shown again"]
    R -- No --> C["Attached files written, each one once"]
    C --> D["Printable report written"]
    D --> E["Case data file written last, with the next revision number. The case exists from here on"]
    E --> F{"Excel log open in another program?"}
    F -- No --> G["Log rewritten. Saved screen says so"]
    F -- Yes --> H["Saved screen says the log was NOT updated. The year and log are remembered in logs-to-update.json"]
    H --> I["Home and Logs screens show a warning with Update the logs now"]
    C -- "A write fails" --> J["Plain message. Answers and files stay on screen. Same case number on the next try"]
    D -- "A write fails" --> J
```

When the records folder is opened, the tool reads every case folder. A folder it can't read, a case file that does not fit its folder (wrong type or year, no valid date), or a second folder with the same case number, is listed on screen with its name, and is never silently dropped or counted. A case number that was ever used in a folder name is not used again.

## Voiding a mistake

Source: 29 CFR 1904.33(b)(1). No saved report is deleted.

```mermaid
flowchart TD
    A["Mistake found"] --> B{"What is wrong?"}
    B -- "One case update" --> C["Void the update, with a name and a reason"]
    C --> D["Lined out in the history. Day counts and the outcome are worked out without it"]
    B -- "The whole report, or its year" --> E["Void report screen, with a name and a reason"]
    E -- "Void this report" --> F["Left out of the logs and OSHA forms. Listed on the Voided sheet. Folder and files stay"]
    E -- "Start a corrected copy" --> G["New report with the same answers, case updates and log decisions. The original stays active for now"]
    G --> G2["When the copy is signed and saved, the original is voided and the two are linked"]
    G2 --> F
    F -- Restore --> I{"Corrected copy still active?"}
    I -- Yes --> I2["Restore is blocked, so the case is not counted twice"]
    I -- No --> H["Back on the logs. Both steps stay in the void history"]
```

## Do you need OSHA logs?

Sources: 29 CFR 1904.1, 1904.2 and 1904.39. Setup asks for the headcount and the Logs screen shows the result, with a line to check with an attorney, the insurance carrier, or the claims administrator (TPA) before deciding.

```mermaid
flowchart TD
    A["Most employees the whole company had at any one time last calendar year"] --> B{"More than 10?"}
    B -- "No, 10 or fewer at all times" --> C["OSHA 300, 300A and 301 not required, unless OSHA or the Bureau of Labor Statistics asks in writing"]
    B -- Yes --> D{"Establishment in a low hazard industry OSHA lists as partly exempt? The tool links the NAICS lookup and the list. It does not check them"}
    D -- Yes --> C
    D -- No --> E["Keep the 300, 300A and 301"]
    C --> F["Every employer: report a death within 8 hours, and an in-patient hospitalization, amputation or loss of an eye within 24 hours"]
    E --> F
```

State plans can differ, and the note starts with a link to the State Plan when the State typed in setup has one. The result depends on the headcount typed, and the note says so. A business with more than one establishment keeps a log for each one that is expected to operate a year or longer (29 CFR 1904.30), which in this tool means one records folder for each.

## Work status and day counting

Sources: 29 CFR 1904.7(b)(3) and (b)(4).

No days are counted from the date of death on. Days that have not happened yet, such as a return date still ahead, are marked as an estimate. When an employee leaves because of the injury, the tool asks for an estimate of the remaining days and whether they are days away or days of restriction, and counts one estimate, from the latest such update. Days away and restrictions count as a doctor recommended them, whether or not the employee followed the recommendation. A permanent job change counts at least one restricted day. With an expected return date, the count ends the day before it. Once that date has passed the count is held there, not grown, and the case is flagged on the home screen until a case update says how it ended. A case that has reached the 180 day cap is flagged the same way, and the cap is applied in date order. Two statuses can't start on the same day without a question first. The box marked in columns G to J of the log always follows the day counts.

```mermaid
stateDiagram-v2
    [*] --> FullDuty: Injury, no lost time
    [*] --> DaysAway: Off work
    [*] --> Restricted: Transfer or restriction
    DaysAway --> Restricted: Back with restrictions
    DaysAway --> FullDuty: Released to full duty
    Restricted --> DaysAway: Taken off work again
    Restricted --> FullDuty: Released to full duty
    Restricted --> Closed: Permanent job modification
    FullDuty --> Closed: Case closed
    DaysAway --> Closed: Left employment or 180 day cap
    Restricted --> Closed: Left employment or 180 day cap
```

## Where the data goes

```mermaid
flowchart LR
    F["Intake form"] --> D["Incident data file in its folder"]
    U["Case updates"] --> D
    D --> X["Yearly Excel log, rebuilt from the data files"]
    D --> C["Confidential files, employee injuries only: 301 data and privacy case list"]
    D --> R["Printable incident report"]
    W["Report in progress"] --> J["draft.json in the records folder, removed on submit"]
    O["Records folder opened"] --> T["Day counts on open cases brought up to today"]
    T --> X
    X --> P["OSHA 300 and 300A equivalents"]
    X --> Q["A download with the 300 alone, for handing over"]
    Y["Year end: average employees, total hours"] --> P
```

## English and Spanish

```mermaid
flowchart TD
    A["Manager picks Español at the top"] --> B["Whole form shows in Spanish"]
    B --> C["Dropdowns and checkboxes"]
    B --> D["Typed answers, like the description"]
    C --> E["Saved as codes, not words"]
    E --> F["Logs and OSHA forms print in English automatically"]
    D --> G["Saved exactly as typed. Tagged Entered in Spanish when typed while the screen was in Spanish"]
    G --> H{"Translate to English button"}
    H -- Browser translator available --> I["English copy saved next to the original, labeled machine translation"]
    H -- Not available --> J["Original stays, flagged for a person to translate"]
```
