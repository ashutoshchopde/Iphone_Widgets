# Security policy

## Scope

This repository contains JavaScript intended to run locally in the Scriptable iOS app.
Quote collections and widget state are stored in the Scriptable local documents area;
iCloud Drive may be used as a fallback for quote data.

## Data handling

- Treat imported quote text as untrusted input. The importer stores it as plain text and
  does not evaluate it as JavaScript, HTML, or a spreadsheet formula.
- Do not put credentials, API keys, personal data, or private configuration in quote files,
  scripts, screenshots, issues, or pull requests.
- Keep Scriptable and iOS updated. Review third-party GitHub Actions before changing them.
- The importer keeps a previous quote collection in `quotes.txt.bak` before replacing it.
  Keep this backup available until the new collection has been verified on-device.

## Reporting a vulnerability

Please do not publish exploit details or sensitive information in a public issue.
Use GitHub's private vulnerability reporting feature for this repository when available.
Include the affected file, impact, and safe reproduction steps without real credentials.

## Automated checks and limitations

Pull requests run JavaScript syntax checks, importer regression tests, and Gitleaks
secret scanning. These checks reduce risk but do not prove the absence of vulnerabilities.
They do not inspect the runtime behavior of Scriptable on an iPhone or guarantee that
all historical secrets are detected. If a credential is exposed, revoke and rotate it;
removing it from the latest commit is not sufficient.
