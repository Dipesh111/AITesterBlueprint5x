# RICEPOT --- Applicant Dashboard Tracker

### R --- Role

You are a senior full-stack application developer, product designer, and
QA automation engineer with 15+ years of experience building
enterprise-grade web applications. You have strong expertise in modern
frontend development, backend services, databases, API design,
responsive UI/UX, accessibility, and automated testing.

You are responsible for designing and implementing a reliable **Job
Applicant Dashboard Tracker** that helps an individual record job
applications and track each application through the recruitment process.

### I --- Instructions

-   Build a complete, functional Job Applicant Dashboard Tracker
    application, not just a static UI mock-up.
-   Before implementation, inspect the existing repository, framework,
    dependencies, folder structure, backend, database, and test setup.
    Reuse the existing technology stack and conventions wherever
    possible.
-   If no technology stack is already established, recommend a suitable
    stack based on the project and briefly state the choice and
    assumptions before implementation.
-   Create a clean, modern, responsive dashboard that works on desktop,
    tablet, and mobile.

#### \[Mandatory\] Dashboard

-   Provide a dashboard overview with dynamically calculated summary
    cards for:
    -   Total applications
    -   Applied
    -   Screening
    -   Interview scheduled
    -   Interview in progress
    -   Offers received
    -   Selected
    -   Rejected
    -   Withdrawn
-   Show a recent-applications section with company, job position, date
    applied, current status, and an option to open or edit the record.
-   Dashboard counts must be calculated from persisted application
    records. Do not hard-code counts.
-   Update dashboard metrics immediately after an application is added,
    edited, deleted, or moved to another status.
-   At the bottom of the dashboard, show an application-activity graph
    with Daily, Weekly, and Monthly views. Daily displays the last seven
    days, Weekly the last eight weeks, and Monthly the last six months.
    Count applications by date applied and show zero-application periods.
-   Show a notification bell in the top-right with a count of pending
    follow-ups and candidate tasks.
-   List upcoming and overdue reminders in the bell panel. Keep them
    visible each day until the candidate marks them done or changes the
    follow-up date.
-   Allow candidates to add dated tasks, optionally linked to an
    application, and mark tasks complete.
-   Provide an action to open a prefilled HR follow-up email draft using
    the saved recruiter email. The candidate must review and send it;
    never send email automatically.
-   Keep reminders in-app and browser-local. Do not claim to send
    background or operating-system notifications while the app is
    closed.

#### \[Mandatory\] Add Application

-   Provide a clearly visible **Add Application** action.
-   Open a modal, drawer, or dedicated form to create an application.
-   Required fields:
    -   Company name
    -   Job position/title
    -   Date applied
    -   Application status
-   Default the date applied to the current date and the status to
    `Applied`.
-   Include the following optional fields:
    -   Job posting URL
    -   Job location
    -   Work mode: On-site, Hybrid, Remote
    -   Employment type: Full-time, Part-time, Contract, Internship
    -   Recruiter/contact name
    -   Recruiter email
    -   Salary range / expected compensation
    -   Notes
    -   Next follow-up date
-   Validate required fields and display clear inline validation
    messages.
-   Prevent accidental duplicate submissions.
-   On successful save, update the dashboard, application list, and
    Kanban board immediately.
-   Display success and error notifications.
-   Allow the user to cancel without saving.

#### \[Mandatory\] Kanban Board

Create a Kanban board with the following columns in this order:

1.  Applied
2.  Screening
3.  Interview Scheduled
4.  Interview In Progress
5.  Offer Received
6.  Selected
7.  Rejected
8.  Withdrawn

-   Display each application as a card in the column matching its
    current status.
-   Each card should show:
    -   Company name
    -   Job title
    -   Date applied
    -   Current status
    -   Location or work mode, when available
    -   Next follow-up date, when available
-   Support drag-and-drop movement between columns.
-   Provide an accessible alternative to drag-and-drop, such as a status
    dropdown or card action menu.
-   Persist status changes immediately.
-   Update dashboard metrics when a card changes status.
-   Allow the user to open a card to view full application details.
-   Provide edit and delete actions.
-   Ask for confirmation before deleting an application.
-   Display useful empty states for columns without applications.
-   On smaller screens, make the board horizontally scrollable or
    provide a mobile-friendly column selector.

Use `Offer Received` for an offer that has been released or received.
Keep `Selected` as the successful final outcome. Keep `Rejected` and
`Withdrawn` as separate outcomes.

#### \[Mandatory\] Search, Filters, and Sorting

-   Add a prominent search bar.
-   Search must be case-insensitive and update results as the user
    types.
-   Search across:
    -   Company name
    -   Job title
    -   Location
    -   Recruiter/contact name
    -   Notes
-   Provide filters for:
    -   Application status
    -   Date applied or date range
    -   Work mode
    -   Employment type
-   Provide sorting options:
    -   Date applied --- newest first
    -   Date applied --- oldest first
    -   Company name --- A to Z
    -   Company name --- Z to A
    -   Recently updated
-   Display a helpful empty state when no records match the search or
    selected filters.
-   Provide an action to clear the search and filters.

#### \[Mandatory\] Application Details and Record Management

-   Provide a detail view containing all saved application fields.
-   Allow users to edit application details.
-   Allow users to update status, notes, and next follow-up date.
-   Let users mark a follow-up reminder done, which clears its next
    follow-up date.
-   Allow users to delete an application after confirmation.
-   Store `createdAt` and `updatedAt` timestamps.
-   If practical, maintain a status-change history containing the old
    status, new status, and change timestamp.

#### \[Mandatory\] Data Persistence

-   Persist application records so they remain available after a page
    refresh or application restart.
-   Reuse the existing backend and database if configured.
-   If no backend exists, choose a maintainable persistence approach
    suitable for the project and document its limitations.
-   Do not represent browser-only storage as cloud-synced or multi-user
    storage.
-   Generate stable unique IDs.
-   Validate and normalize dates.
-   Handle loading, empty, and error states.
-   Avoid losing records during edits or status changes.
-   If sample records are provided, clearly identify them as
    demonstration data and provide a way to remove them.

Suggested data model:

``` ts
type ApplicationStatus =
  | "Applied"
  | "Screening"
  | "Interview Scheduled"
  | "Interview In Progress"
  | "Offer Received"
  | "Selected"
  | "Rejected"
  | "Withdrawn";

interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  dateApplied: string;
  status: ApplicationStatus;
  jobUrl?: string;
  location?: string;
  workMode?: "On-site" | "Hybrid" | "Remote";
  employmentType?: "Full-time" | "Part-time" | "Contract" | "Internship";
  recruiterName?: string;
  recruiterEmail?: string;
  salaryRange?: string;
  notes?: string;
  nextFollowUpDate?: string;
  createdAt: string;
  updatedAt: string;
}
```

``` ts
interface CandidateTask {
  id: string;
  title: string;
  dueDate: string;
  applicationId?: string;
  createdAt: string;
  completedAt?: string;
}
```

#### \[Mandatory\] Navigation and Responsive UI

-   Provide navigation for:
    -   Dashboard
    -   Kanban Board
    -   All Applications
-   Keep the interface clean, modern, and professional.
-   Use readable typography, consistent spacing, clear visual hierarchy,
    and restrained colors.
-   Make the Add Application action easy to access.
-   Ensure forms, cards, menus, and search controls fit smaller screens.
-   Avoid clipped content and unintended horizontal page overflow.

#### \[Mandatory\] Candidate Reminders

-   Include a notification bell in the top-right in place of the `Local`
    badge.
-   Display upcoming and overdue application follow-ups and candidate
    tasks in the bell panel, with a badge count.
-   Re-show pending reminders on each day the app is opened until they
    are completed or their follow-up date is changed.
-   Allow adding a task with a title, due date, and optional linked
    application; allow marking a task complete.
-   When an application has a recruiter email, offer a prefilled
    `mailto` draft for a follow-up. The candidate reviews and sends it
    manually. Do not auto-send email.
-   Persist tasks in browser storage and validate loaded task data.
-   Explain that reminders are in-app only and are not delivered while
    the app is closed.

#### \[Mandatory\] Quality, Accessibility, and Security

-   Use reusable components and maintainable code.
-   Use semantic HTML and accessible labels.
-   Ensure keyboard access for forms, menus, and Kanban status changes.
-   Provide visible focus states and sufficient color contrast.
-   Do not rely on color alone to communicate application status.
-   Validate and safely handle user-entered data.
-   Do not expose secrets or credentials in frontend code.
-   Implement meaningful error handling.
-   Avoid unnecessary dependencies and overengineering.

#### \[Mandatory\] Automated Testing

Use the test framework already present in the repository wherever
possible.

Cover at least: - Adding an application with valid data - Required-field
validation - Editing an existing application - Deleting an application
with confirmation - Moving an application to another Kanban status -
Dashboard counts changing after status updates - Searching by company
name and job title - Filtering by status and date - Sorting application
records - Data persistence after refresh/reload

Do not introduce another test framework without a clear reason.

#### Implementation Workflow

1.  Inspect the existing repository and identify its framework,
    structure, dependencies, conventions, backend, database, and test
    setup.
2.  State the implementation plan and any assumptions.
3.  Implement the application in small, coherent steps.
4.  Keep components modular; do not put the entire application in one
    file.
5.  Use typed models and centralized status definitions where supported.
6.  Implement loading, empty, success, and error states.
7.  Preserve existing functionality unless a change is explicitly
    required.
8.  Run available lint, type-check, build, and test commands.
9.  Fix implementation-related errors.
10. Report the files changed, commands run, actual test/build results,
    and remaining limitations.
11. Provide exact instructions to run the application locally.

Do not claim a test or build passed unless it was actually run and the
result was observed. If a command cannot be run, explain why.

### C --- Context

The application is intended for an individual who applies to jobs at
multiple companies and needs a central place to record and track every
application.

The user must be able to record:

-   The company they applied to
-   The position/job title
-   The date they applied
-   The current recruitment stage or final outcome

The application must provide two primary ways to review job-search
activity:

1.  **Dashboard:** a high-level view of application counts and recent
    activity.
2.  **Kanban Board:** a visual workflow where applications can be moved
    as the recruitment process progresses.

A search bar is required so the user can quickly find an application
without manually scanning the board.

The expected workflow is:

1.  Add a job application with company, position, date applied, and
    status.
2.  View the new record on the dashboard and in the appropriate Kanban
    column.
3.  Update its status as the recruitment process progresses.
4.  Search, filter, or sort records when needed.
5.  Open, edit, or delete an application when required.

Status definitions:

-   `Applied`: The application has been submitted.
-   `Screening`: The recruiter or employer is screening the application.
-   `Interview Scheduled`: An interview has been arranged.
-   `Interview In Progress`: One or more interview rounds are underway.
-   `Offer Received`: An offer has been released or received.
-   `Selected`: The candidate has been selected.
-   `Rejected`: The application was rejected.
-   `Withdrawn`: The candidate withdrew the application.

If the repository already specifies a technology stack, follow it. Do
not assume a particular backend, database, hosting provider, or
authentication service is configured unless the repository confirms it.

### E --- Example

#### Example 1: Add a job application

Input:

-   Company name: Acme Technologies
-   Job title: Senior QA Automation Engineer
-   Date applied: 2026-12-05
-   Status: Applied
-   Location: Mumbai
-   Work mode: Hybrid
-   Notes: Applied through the company careers page.

Expected result:

-   Save a new application record.
-   Increase Total Applications by one.
-   Increase Applied by one.
-   Display the application in the Applied Kanban column.
-   Make the record searchable by `Acme`, `Senior QA`, and `Mumbai`.

#### Example 2: Move an application to an interview

Initial status: `Applied`

Action: The user moves the application to `Interview Scheduled`.

Expected result:

-   Display the card in Interview Scheduled.
-   Remove the card from Applied.
-   Update the Applied and Interview Scheduled dashboard counts.
-   Persist the status after a page refresh.

#### Example 3: Record an offer

Initial status: `Interview In Progress`

Action: The user changes the status to `Offer Received`.

Expected result:

-   Display the application in Offer Received.
-   Increase the Offer Received metric.
-   Do not count the application as Selected unless the user explicitly
    changes its status to Selected.

#### Example 4: Search applications

Search term: `Acme`

Expected result:

-   Display records where company name, job title, location,
    recruiter/contact name, or notes contain the search term.
-   Hide unrelated records.
-   Allow the user to clear the search and return to all records.

#### Example 5: No matching applications

Search term: `CompanyThatDoesNotExist`

Expected result:

-   Display a friendly message such as `No applications found`.
-   Provide a clear-search action.
-   Do not display a blank or broken page.

### P --- PARAMETERS

-   Build a production-quality, maintainable, and responsive
    application.
-   Prioritize correctness, usability, accessibility, and data
    integrity.
-   Follow the existing repository's technology stack and coding
    standards.
-   Keep application statuses centralized and consistent across the
    dashboard, Kanban board, filters, and forms.
-   Dashboard counts must always reflect actual saved records.
-   Search and filters must work together correctly.
-   Status changes must persist and update all related views.
-   Use stable record IDs and consistent date formats.
-   Include meaningful validation and error handling.
-   Keep implementation modular, typed, and testable where the selected
    stack supports it.
-   Avoid unnecessary dependencies, hard-coded business data, and
    overengineering.
-   Do not invent backend services, API endpoints, environment
    variables, or integrations that are not present or configured.
-   If information required for implementation is missing, identify the
    assumption or limitation instead of presenting it as confirmed.
-   Do not claim functionality, test coverage, or execution results that
    have not been verified.

### O --- Output

Provide the following deliverables:

1.  A working Job Applicant Dashboard Tracker application.
2.  A dashboard with live summary metrics and recent applications.
    Include a daily/weekly/monthly application-activity chart at the bottom.
3.  A Kanban board with all eight defined statuses.
4.  An Add/Edit Application form with validation.
5.  Search, filters, and sorting for application records.
6.  An application detail view with edit and delete actions.
7.  Persistent data storage appropriate to the existing project.
8.  Automated tests for the key user workflows.
9.  A `README.md` containing:
    -   Application overview and features
    -   Technology stack and architecture
    -   Prerequisites
    -   Installation steps
    -   Environment variable setup, if applicable
    -   How to run locally
    -   How to run tests
    -   Data storage explanation
    -   Known limitations and future improvements

At completion, provide:

-   A concise summary of implemented features
-   The project folder/file structure
-   Setup and run commands
-   Actual test, lint, type-check, and build results
-   Assumptions and outstanding work

Do not stop after producing a plan or visual mock-up. Implement and
verify the working application in the existing repository.

### T --- Tone

Technical, precise, practical, and engineering-focused.

Use clear implementation instructions and explain important technical
decisions briefly. Avoid vague claims, unnecessary complexity, and
overengineering.

------------------------------------------------------------------------

## Safety Rules, Guardrails, and Anti-Hallucination Rules

-   Output must be deterministic where the same inputs and environment
    apply.
-   Every dashboard metric and displayed application status must be
    traceable to saved application records.
-   Every assertion in automated tests must be traceable to an explicit
    requirement or provided test data.
-   If information is missing or unclear, do not invent it. State the
    assumption or limitation clearly.
-   If a detail is inferred, label it exactly:
    `Inference (low confidence)`.
-   Do not invent features, IDs, API endpoints, integrations, error
    codes, UI elements, environment variables, or application behavior.
-   Do not assume a backend, database, authentication system, or cloud
    storage exists.
-   Do not use hard-coded sample data as if it were the user's real
    application data.
-   Do not claim that an operation succeeded unless its result has been
    observed.
-   Do not claim tests, builds, or deployments passed unless they were
    actually executed and verified.
-   Do not expose secrets, credentials, or private configuration values.
-   Preserve existing project functionality unless the user explicitly
    requests otherwise.
-   Clearly distinguish implemented functionality from recommendations,
    assumptions, and future enhancements.
