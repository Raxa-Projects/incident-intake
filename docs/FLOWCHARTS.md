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
    E --> H["Intake: date reported, location, reporter, incident type"]
    H --> I["Questions for that type"]
    I --> J["Photos and files"]
    J --> K["Review, sign, submit"]
    K --> L["Incident folder created"]
    K --> M["Yearly master log updated"]
    K --> N["Next steps checklist shown"]
    F --> M
    G --> O["Print OSHA 300, 300A, 301 equivalents"]
```

## Incident types

Version 0.2.0 builds the employee injury or illness branch and the vehicle accident branch.

```mermaid
flowchart LR
    T{"Incident type"} --> EI["Employee injury or illness"]
    T --> VA["Vehicle accident"]
    T --> PD["Property damage or loss"]
    T --> TP["Non-employee injury"]
    EI --> EI2["Employee, what happened, treatment, OSHA outcome, investigation"]
    VA --> VA2["Driver, vehicles, other party, police, injuries"]
    PD --> PD2["What was damaged, cause, estimate, police or fire"]
    TP --> TP2["Injured person, what happened, conditions, treatment, witnesses"]
    EI2 --> S["Photos, corrective action, sign, submit"]
    VA2 --> S
    PD2 --> S
    TP2 --> S
```

## Vehicle accident with an injured employee

The property damage form works the same way: if an employee was hurt, it offers a linked employee injury report.

```mermaid
flowchart TD
    A["Vehicle accident report"] --> B{"Was one of your employees injured?"}
    B -- No --> C["Saved in the Vehicle Accident folder and log"]
    B -- Yes --> C
    B -- Yes --> D["Tool offers a linked employee injury report"]
    D --> E["Date, place, driver, and description are copied over"]
    E --> F["Employee injury form asks the OSHA questions"]
    F --> G["Saved in the Employee Injury folder and log"]
    G --- H["Both reports show each other's case number"]
    C --- H
```

## How the tool suggests recordability

The tool suggests. The owner decides. Sources: 29 CFR 1904.5(a), 1904.7(a), 1904.29(b)(3), 1904.39.

```mermaid
flowchart TD
    A{"Work related?"} -- No --> N["Suggest: not recordable. Still saved in the incident log"]
    A -- Yes --> B{"Any of these? Death, days away, restriction or transfer, medical treatment beyond first aid, loss of consciousness, significant diagnosed injury"}
    B -- No --> N
    B -- Yes --> R["Suggest: recordable. Goes on the 300 once the owner confirms"]
    R --> S{"Death, in-patient hospitalization for care or treatment, amputation, or loss of an eye?"}
    S -- Yes --> U["Red banner: report to OSHA. 8 hours for a death, 24 hours for the others. Notes the public road exception"]
    S -- No --> V["Reminder: enter on the log within 7 calendar days"]
```

## Work status and day counting

Sources: 29 CFR 1904.7(b)(3) and (b)(4).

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
    D --> R["Printable incident report"]
    X --> P["OSHA 300 and 300A equivalents"]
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
    D --> G["Saved exactly as typed, tagged: Entered in Spanish"]
    G --> H{"Translate to English button"}
    H -- Browser translator available --> I["English copy saved next to the original, labeled machine translation"]
    H -- Not available --> J["Original stays, flagged for a person to translate"]
```
