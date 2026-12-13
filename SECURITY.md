# Security and privacy

Incident Intake keeps records that can hold medical details, birth dates, home addresses, and driver's license numbers. The tool sends nothing anywhere, but bugs could still put those records at risk on someone's own computer.

## Reporting a problem

Please don't open a public issue for a security or privacy problem.

Use GitHub's private reporting instead: go to the **Security** tab of this repository and click **Report a vulnerability**. If that isn't available, email info@raxarisk.com with "Security" in the subject.

Helpful details:

- What you found and how to reproduce it, using made up data only
- Which browser and version you used
- What could happen if someone used it

We aim to reply within 3 days and will keep you posted until it's fixed. With your permission, we'll credit you in the release notes.

## What counts

- Anything that sends data off the computer
- Anything that saves records somewhere other than the folder the user picked
- A confidential field (301 data, privacy case names) showing up in the shareable log
- A way to change a locked report without leaving a history

## Supported versions

Only the latest version on the `main` branch gets fixes.
