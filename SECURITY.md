# Security policy

Plumbline has no backend and stores nothing on a server, so most of the usual attack surface doesn't exist. Issues can still matter: a way to make the app send data somewhere, a cross-site scripting path through an imported file or a share link, or a weakness in the security headers.

## Reporting

Please open a private report through GitHub's **Security → Report a vulnerability** on this repository rather than a public issue. Include the steps to reproduce and the browser you used. I aim to reply within a week.

## In scope

- Anything that causes answers to leave the browser without the user exporting them
- Script injection through imported JSON, share links or stored data
- Bypasses of the Content Security Policy in `public/_headers`

## Out of scope

- Data a user chooses to export, print or share
- Attacks that need physical access to an unlocked device
