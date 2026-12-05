# Job Application Tracker

A responsive dashboard for tracking job applications from submission through interviews and final outcomes. The interface follows the reference design in `../design/Modern Job Application Tracker Dashboard.png`.

## Features

- Dashboard metrics for total applications and all eight recruitment statuses.
- Daily, weekly, and monthly application-activity chart using saved application dates.
- Recent application activity and a Kanban board with drag-and-drop status changes.
- Accessible status dropdowns as an alternative to drag and drop.
- Add, view, edit, and confirmed-delete application workflows.
- Search across company, job title, location, recruiter, and notes.
- Combined status, date range, work mode, and employment-type filters.
- Sorting by application date, company name, or last update.
- Status-change history and follow-up date reminders.
- Top-right notification bell with daily in-app follow-up and task reminders.
- Candidate task creation, optional application linking, and completion tracking.
- Prefilled HR follow-up email drafts opened in the user's email client for review.
- Versioned browser storage with visible load/save errors.
- Responsive layouts for desktop, tablet, and mobile.

## Technology

- React 19
- TypeScript
- Vite
- Vitest for domain and persistence tests

## Requirements

- Node.js 20.19+ or 22.12+ (Node.js 24 is also supported by the current Vite toolchain).
- npm.

## Install and run locally

From this directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Quality checks

```bash
npm run test
npm run lint
npm run build
```

## Data storage and limitations

Application records and candidate tasks are saved in versioned `localStorage` in the current browser profile. Data remains after a page refresh, but it is not uploaded to a server and does not sync across browsers, devices, or users. Clearing browser site data can remove saved records. This is a single-user, browser-local tracker; it does not provide accounts, server backups, or cloud synchronization.

The notification bell shows upcoming and overdue follow-ups and tasks each day until completed or changed. These reminders are only visible in the app; they are not pushed to the operating system or delivered while the app is closed. Follow-up email actions open a prefilled draft using `mailto`; the candidate must review and send it manually. No email is sent automatically.

No sample applications are inserted automatically. Dashboard metrics always derive from saved application records.
The activity graph also derives from saved records and groups by application date: the daily view shows the last seven days, the weekly view the last eight weeks, and the monthly view the last six months.

## Deploy to Vercel later

This is a static Vite application and includes a `vercel.json` build configuration. To deploy from the repository:

1. Import the Git repository into Vercel.
2. Set the project **Root Directory** to `Chapter_07_Application_Tracking_Dashboard/implementation`.
3. Use `npm install` as the install command and `npm run build` as the build command.
4. Set the output directory to `dist`.
5. Deploy. No environment variables or backend services are required for the current browser-local version.

Deployment serves the app but does not make `localStorage` cloud-backed. Each user's records stay in that user's browser.

## Known limitations and future improvements

- No cross-device synchronization, login, shared workspace, or cloud database.
- No automatic email sending, calendar integration, or background push notifications.
- Opening an email draft depends on an email application being configured in the user's environment.
- Records are only available in the browser profile where they were entered.
- A future cloud-synced version would need a backend/database, user authentication, migrations, and a data export/import strategy.
