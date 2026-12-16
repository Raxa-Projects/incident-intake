# Contributing to Incident Intake

Thanks for stopping by. Incident Intake is a free tool for small businesses that have no incident form at all, and every bit of help makes it better for them. You don't need to be a developer to help. Some of the most useful contributions here need no code.

¿Habla español? Necesitamos revisores de español. Vea [Ayuda con el español](#ayuda-con-el-español) abajo.

## Ways to help, easiest first

| You are... | You can... | Time |
|---|---|---|
| Anyone | Try the demo and tell us what confused you. Open a [bug report](../../issues/new?template=bug_report.yml) | 10 minutes |
| A small business owner or office manager | Tell us what your real incident process looks like and what's missing. Start a [discussion](../../discussions) | 15 minutes |
| A fluent Spanish speaker | Review the Spanish wording. Use the [Spanish wording](../../issues/new?template=spanish_wording.yml) form | 30 minutes |
| A safety, HR, or claims person | Check a rule, deadline, or help note against OSHA. Use the [OSHA rule check](../../issues/new?template=osha_rule_check.yml) form | 30 minutes |
| An Excel user | Open the sample logs in Microsoft Excel and tell us if anything looks off | 10 minutes |
| A developer | Pick up an issue labeled [good first issue](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22) or [help wanted](../../issues?q=is%3Aopen+label%3A%22help+wanted%22) | Varies |

Not sure where you fit? Open an issue and say hi. That counts.

## Before you start on code

1. Look for an open issue first. If there isn't one, open one so we can agree on the idea before you spend time on it.
2. Comment on the issue so nobody else picks it up at the same time.
3. Keep each pull request to one change. Small pull requests get reviewed fast.

## Running it locally

The whole tool is one file: `incident-intake.html`. No build step and no outside libraries.

```bash
git clone https://github.com/Raxa-Projects/incident-intake.git
cd incident-intake
npm install
npx playwright install chromium
npm test
```

`npm test` opens the tool in a headless browser and runs the full check on made up data. It takes a couple of minutes and should end with `ALL PASSED`. The same check runs on every pull request.

To see your change by hand, double click `incident-intake.html` and open it in Chrome or Edge. Click **Try the demo first** so nothing is saved.

## The house rules for changes

These keep the tool safe for the people who rely on it.

1. **Made up data only.** Never put a real person, business, claim, or record in code, tests, screenshots, issues, or pull requests. Use obviously fake names like Jane Doe and Acme Co.
2. **Nothing leaves the computer.** No network calls, analytics, trackers, CDNs, or outside libraries. This is the core promise of the tool.
3. **It suggests, the owner decides.** The tool can point out that a case looks recordable or that a deadline applies. It never makes the call or fills in the answer.
4. **Cite the rule.** Any field, rule, or help note that comes from OSHA needs its source (for example 29 CFR 1904.7) in [docs/SOURCES.md](docs/SOURCES.md). If it's general practice and not a rule, mark it that way.
5. **Not legal advice.** Wording should inform, not instruct. Avoid "you must" unless a rule actually says so, and cite it when it does.
6. **Keep the wording plain.** Short sentences. Words a shop owner uses, not a lawyer.
7. **English and Spanish together.** If you add or change visible text, add the Spanish too. If you can't, say so in the pull request and we'll find a reviewer.
8. **Add or update a test** for anything that changes behavior.

## Pull request checklist

The pull request template has these, but here they are up front:

- [ ] `npm test` ends with `ALL PASSED`
- [ ] Only made up data
- [ ] No network calls or outside libraries added
- [ ] New or changed text has Spanish, or I said it needs a reviewer
- [ ] OSHA based changes cite their source in `docs/SOURCES.md`
- [ ] Screenshots updated with `npm run screenshots` if the screens changed

## What happens after you open a pull request

- We aim to reply within 2 days, even if it's just "got it, looking soon."
- A maintainer reviews it. Changes to OSHA wording get a closer look, so they may take longer.
- Once it's merged, you're added to the contributors list in the README. Thank you.

## Reporting a security or privacy problem

Incident records hold medical details and home addresses. If you find a way the tool could expose them, please don't open a public issue. Follow [SECURITY.md](SECURITY.md) instead.

## Ayuda con el español

La herramienta tiene un botón para cambiar entre inglés y español. Si habla español con fluidez, puede ayudar así:

1. Abra `incident-intake.html` en Chrome o Edge y haga clic en **Español**.
2. Pruebe la demostración y lea las preguntas y notas de ayuda.
3. Si algo suena raro, poco natural o confuso, abra un informe con el formulario [Spanish wording](../../issues/new?template=spanish_wording.yml). Puede escribirlo en español.

No necesita saber programar.

## Code of conduct

Be kind. Everyone here is volunteering their time. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
