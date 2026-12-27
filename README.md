# personal-finance-management-app

A personal finance and net worth app in a single file, `index.html`, with no build step.

- **Cash flow:** transactions, bank CSV import, income, budgets, bills, receivables and payables, and reminders with a calendar file
- **Net worth:** assets, savings, investments, loans and cards
- **Protection:** risk checkup, insurance, warranties and documents
- **Goals:** goal and retirement planning
- **Reports:** monthly and yearly summaries, with CSV download

Bank imports are matched to income sources, bills, loan payments, SIPs, investments, receivables and payables.

## Running it

The app is built to run as a claude.ai artifact, which provides private storage for each person, file downloads and attachments. Opened anywhere else, it works but does not save: anything you add is lost when you close the page.

No financial records are kept in this repository. The sample data and the test data are made up.

## Tests

The tests need Node, Python 3 and Playwright with Chromium. They use simulated storage.

```bash
tests/run.sh
```
