import { useEffect, useMemo, useState } from "react";
import { ApplicationDetailsDialog } from "./components/ApplicationDetailsDialog";
import { ApplicationActivityChart } from "./components/ApplicationActivityChart";
import { ApplicationForm } from "./components/ApplicationForm";
import { ApplicationsTable } from "./components/ApplicationsTable";
import { Icon, type IconName } from "./components/Icon";
import { KanbanBoard } from "./components/KanbanBoard";
import { NotificationCenter } from "./components/NotificationCenter";
import {
  APPLICATION_STATUSES,
  createApplication,
  createEmptyDraft,
  filterAndSortApplications,
  formatDate,
  getTodayLocalDate,
  getDashboardMetrics,
  STATUS_META,
  toApplicationDraft,
  updateApplication,
  type ApplicationDraft,
  type ApplicationFilters,
  type ApplicationStatus,
  type JobApplication,
  type SortOption,
} from "./domain/application";
import {
  completeCandidateTask,
  createCandidateTask,
  type CandidateTask,
  type CandidateTaskDraft,
} from "./domain/reminders";
import {
  loadApplications,
  loadCandidateTasks,
  saveApplications,
  saveCandidateTasks,
} from "./data/storage";
import "./App.css";

type View = "dashboard" | "board" | "applications";
type ToastMessage = { text: string; kind: "success" | "error" };
type FormState =
  | { mode: "create"; initialDraft: ApplicationDraft }
  | { mode: "edit"; application: JobApplication };

const EMPTY_FILTERS: ApplicationFilters = {
  query: "",
  status: "",
  dateFrom: "",
  dateTo: "",
  workMode: "",
  employmentType: "",
};

const NAV_ITEMS: { id: View; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "board", label: "Kanban Board", icon: "board" },
  { id: "applications", label: "All Applications", icon: "list" },
];

const METRIC_ICONS: Record<ApplicationStatus | "total", IconName> = {
  total: "briefcase",
  Applied: "arrow",
  Screening: "eye",
  "Interview Scheduled": "calendar",
  "Interview In Progress": "clock",
  "Offer Received": "briefcase",
  Selected: "check",
  Rejected: "close",
  Withdrawn: "external",
};

function getStorageAdapter(): Pick<Storage, "getItem" | "setItem"> {
  return {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  };
}

function readStoredApplications(): {
  applications: JobApplication[];
  error: string | null;
} {
  try {
    return { applications: loadApplications(getStorageAdapter()), error: null };
  } catch (error) {
    return {
      applications: [],
      error:
        error instanceof Error
          ? error.message
          : "Saved applications could not be loaded.",
    };
  }
}

function readStoredTasks(): {
  tasks: CandidateTask[];
  error: string | null;
} {
  try {
    return { tasks: loadCandidateTasks(getStorageAdapter()), error: null };
  } catch (error) {
    return {
      tasks: [],
      error:
        error instanceof Error
          ? error.message
          : "Saved reminders could not be loaded.",
    };
  }
}

function App() {
  const [stored, setStored] = useState(readStoredApplications);
  const [storedTasks, setStoredTasks] = useState(readStoredTasks);
  const [activeView, setActiveView] = useState<View>("dashboard");
  const [filters, setFilters] = useState<ApplicationFilters>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>("date-desc");
  const [formState, setFormState] = useState<FormState | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [today, setToday] = useState(getTodayLocalDate);

  const applications = stored.applications;
  const selectedApplication =
    applications.find((application) => application.id === selectedId) ?? null;
  const visibleApplications = useMemo(
    () => filterAndSortApplications(applications, filters, sortBy),
    [applications, filters, sortBy],
  );
  const metrics = useMemo(
    () => getDashboardMetrics(applications),
    [applications],
  );
  const recentApplications = useMemo(
    () =>
      filterAndSortApplications(applications, filters, "updated-desc").slice(0, 5),
    [applications, filters],
  );
  const hasActiveFilters = Boolean(
    filters.query ||
      filters.status ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.workMode ||
      filters.employmentType,
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = window.setInterval(
      () => setToday(getTodayLocalDate()),
      60_000,
    );
    return () => window.clearInterval(timer);
  }, []);

  function persistApplications(
    nextApplications: JobApplication[],
    successMessage: string,
  ): boolean {
    if (stored.error) {
      setToast({
        kind: "error",
        text: "Saving is disabled until the stored data can be loaded safely.",
      });
      return false;
    }

    try {
      saveApplications(nextApplications, getStorageAdapter());
      setStored({ applications: nextApplications, error: null });
      setToast({ kind: "success", text: successMessage });
      return true;
    } catch (error) {
      setStored((current) => ({
        ...current,
        error:
          error instanceof Error
            ? error.message
            : "Applications could not be saved.",
      }));
      setToast({
        kind: "error",
        text:
          error instanceof Error
            ? error.message
            : "Applications could not be saved.",
      });
      return false;
    }
  }

  function persistTasks(
    nextTasks: CandidateTask[],
    successMessage: string,
  ): boolean {
    if (storedTasks.error) {
      setToast({
        kind: "error",
        text: "Saving reminders is disabled until the stored data can be loaded safely.",
      });
      return false;
    }

    try {
      saveCandidateTasks(nextTasks, getStorageAdapter());
      setStoredTasks({ tasks: nextTasks, error: null });
      setToast({ kind: "success", text: successMessage });
      return true;
    } catch (error) {
      setStoredTasks((current) => ({
        ...current,
        error:
          error instanceof Error ? error.message : "Reminders could not be saved.",
      }));
      setToast({
        kind: "error",
        text:
          error instanceof Error ? error.message : "Reminders could not be saved.",
      });
      return false;
    }
  }

  function addCandidateTask(draft: CandidateTaskDraft): boolean {
    if (!draft.title.trim() || !draft.dueDate) {
      setToast({ kind: "error", text: "Enter a task and due date." });
      return false;
    }
    return persistTasks(
      [...storedTasks.tasks, createCandidateTask(draft)],
      "Reminder added.",
    );
  }

  function completeTask(task: CandidateTask) {
    const nextTasks = storedTasks.tasks.map((item) =>
      item.id === task.id ? completeCandidateTask(item) : item,
    );
    persistTasks(nextTasks, "Task marked done.");
  }

  function completeFollowUp(application: JobApplication) {
    const updated = applications.map((item) =>
      item.id === application.id
        ? updateApplication(item, {
            ...toApplicationDraft(item),
            nextFollowUpDate: "",
          })
        : item,
    );
    persistApplications(updated, "Follow-up marked done.");
  }

  function openCreate(status: ApplicationStatus = "Applied") {
    if (stored.error) {
      setToast({ kind: "error", text: "Resolve the storage issue before adding records." });
      return;
    }
    const initialDraft = { ...createEmptyDraft(), status };
    setSelectedId(null);
    setFormState({ mode: "create", initialDraft });
  }

  function openEdit(application: JobApplication) {
    setSelectedId(null);
    setFormState({ mode: "edit", application });
  }

  function handleFormSubmit(draft: ApplicationDraft) {
    if (isSaving) return;
    setIsSaving(true);
    if (formState?.mode === "create") {
      const application = createApplication(draft);
      if (persistApplications([...applications, application], "Application added.")) {
        setFormState(null);
      }
    } else if (formState?.mode === "edit") {
      const updated = applications.map((application) =>
        application.id === formState.application.id
          ? updateApplication(application, draft)
          : application,
      );
      if (persistApplications(updated, "Application updated.")) {
        setFormState(null);
      }
    }
    setIsSaving(false);
  }

  function updateStatus(
    application: JobApplication,
    status: ApplicationStatus,
  ) {
    if (application.status === status) return;
    const updated = applications.map((item) =>
      item.id === application.id
        ? updateApplication(item, { ...toApplicationDraft(item), status })
        : item,
    );
    persistApplications(updated, `Moved to ${status}.`);
  }

  function askToDelete(application: JobApplication) {
    setSelectedId(null);
    setDeleteTarget(application);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const nextApplications = applications.filter(
      (application) => application.id !== deleteTarget.id,
    );
    if (persistApplications(nextApplications, "Application deleted.")) {
      setDeleteTarget(null);
    }
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setSortBy("date-desc");
  }

  function retryStorage() {
    const result = readStoredApplications();
    const tasksResult = readStoredTasks();
    setStored(result);
    setStoredTasks(tasksResult);
    setToast(
      result.error || tasksResult.error
        ? {
            kind: "error",
            text: result.error ?? tasksResult.error ?? "Saved data could not be loaded.",
          }
        : { kind: "success", text: "Saved data loaded." },
    );
  }

  const title =
    activeView === "dashboard"
      ? "Dashboard"
      : activeView === "board"
        ? "Kanban Board"
        : "All Applications";

  return (
    <div className="app-shell">
      <aside aria-label="Main navigation" className="sidebar">
        <a
          aria-label="Job Tracker home"
          className="brand"
          href="#dashboard"
          onClick={(event) => {
            event.preventDefault();
            setActiveView("dashboard");
          }}
        >
          <span className="brand-mark">
            <Icon name="briefcase" size={25} />
          </span>
          <span className="brand-name">Job Tracker</span>
        </a>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              aria-current={activeView === item.id ? "page" : undefined}
              className={`nav-item ${activeView === item.id ? "is-active" : ""}`}
              key={item.id}
              onClick={() => setActiveView(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </button>
          ))}
          <button
            className="nav-item nav-add-item"
            disabled={Boolean(stored.error)}
            onClick={() => openCreate()}
            type="button"
          >
            <Icon name="plus" size={20} />
            <span>Add Application</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-promo">
            <span className="promo-target" aria-hidden="true">✦</span>
            <strong>Make your next move</strong>
            <span>One application at a time.</span>
          </div>
          <div className="privacy-note">
            <span className="privacy-dot" />
            Saved on this device
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <label className="global-search">
            <Icon name="search" size={19} />
            <span className="sr-only">Search applications</span>
            <input
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  query: event.target.value,
                }))
              }
              placeholder="Search by company, position, location, recruiter, or notes..."
              type="search"
              value={filters.query}
            />
            {filters.query && (
              <button
                aria-label="Clear search"
                className="search-clear"
                onClick={() =>
                  setFilters((current) => ({ ...current, query: "" }))
                }
                type="button"
              >
                <Icon name="close" size={16} />
              </button>
            )}
          </label>
          <div className="topbar-right">
            <span className="topbar-date">
              <Icon name="calendar" size={17} />
              {formatDate(today)}
            </span>
            <NotificationCenter
              applications={applications}
              onAddTask={addCandidateTask}
              onCompleteFollowUp={completeFollowUp}
              onCompleteTask={completeTask}
              onOpenApplication={setSelectedId}
              storageError={storedTasks.error}
              tasks={storedTasks.tasks}
              today={today}
            />
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div className="page-title-group">
              <span className="page-title-icon">
                <Icon
                  name={activeView === "board" ? "board" : activeView === "applications" ? "list" : "briefcase"}
                  size={28}
                />
              </span>
              <div>
                <p className="eyebrow">Your job search, organized</p>
                <h1>{activeView === "dashboard" ? "Job Application Tracker" : title}</h1>
                <p className="page-subtitle">
                  {activeView === "dashboard"
                    ? "Track applications and stay focused on what’s next."
                    : activeView === "board"
                      ? "Move each application forward through your process."
                      : "Search, sort, and manage every application in one place."}
                </p>
              </div>
            </div>
            <button
              className="button button-primary add-main-button"
              disabled={Boolean(stored.error)}
              onClick={() => openCreate()}
              type="button"
            >
              <Icon name="plus" size={19} />
              Add Application
            </button>
          </div>

          {stored.error && (
            <div className="storage-alert" role="alert">
              <div>
                <strong>Saved data needs attention</strong>
                <p>{stored.error} Your existing records have not been overwritten.</p>
              </div>
              <button className="button button-quiet" onClick={retryStorage} type="button">
                Retry loading
              </button>
            </div>
          )}

          {storedTasks.error && !stored.error && (
            <div className="storage-alert" role="alert">
              <div>
                <strong>Saved reminders need attention</strong>
                <p>{storedTasks.error} Existing reminders have not been overwritten.</p>
              </div>
              <button className="button button-quiet" onClick={retryStorage} type="button">
                Retry loading
              </button>
            </div>
          )}

          {activeView === "dashboard" && (
            <DashboardView
              applications={recentApplications}
              allApplications={applications}
              metrics={metrics}
              onOpen={setSelectedId}
              onViewAll={() => setActiveView("applications")}
              today={today}
            />
          )}

          {activeView === "board" && (
            <>
              <FilterBar
                filters={filters}
                onChange={setFilters}
                onClear={clearFilters}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
              <KanbanBoard
                applications={visibleApplications}
                onAdd={openCreate}
                onDelete={askToDelete}
                onEdit={openEdit}
                onOpen={(application) => setSelectedId(application.id)}
                onStatusChange={updateStatus}
              />
              <p className="board-hint">
                Drag cards between columns or use each card’s status menu.
              </p>
            </>
          )}

          {activeView === "applications" && (
            <section className="content-card applications-page-card">
              <FilterBar
                filters={filters}
                onChange={setFilters}
                onClear={clearFilters}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
              <ApplicationsTable
                applications={visibleApplications}
                isFiltered={hasActiveFilters}
                onClearFilters={clearFilters}
                onDelete={askToDelete}
                onEdit={openEdit}
                onOpen={(application) => setSelectedId(application.id)}
              />
              {visibleApplications.length > 0 && (
                <div className="table-foot">
                  Showing {visibleApplications.length} of {applications.length}{" "}
                  {applications.length === 1 ? "application" : "applications"}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {formState && (
        <ApplicationForm
          initialDraft={
            formState.mode === "create"
              ? formState.initialDraft
              : toApplicationDraft(formState.application)
          }
          isSaving={isSaving}
          mode={formState.mode}
          onCancel={() => setFormState(null)}
          onSubmit={handleFormSubmit}
        />
      )}

      {selectedApplication && (
        <ApplicationDetailsDialog
          application={selectedApplication}
          onClose={() => setSelectedId(null)}
          onDelete={askToDelete}
          onEdit={openEdit}
          onStatusChange={updateStatus}
        />
      )}

      {deleteTarget && (
        <div className="dialog-backdrop confirm-backdrop" role="presentation">
          <section
            aria-labelledby="delete-title"
            aria-modal="true"
            className="dialog confirm-dialog"
            role="alertdialog"
          >
            <span className="confirm-icon">
              <Icon name="trash" size={22} />
            </span>
            <h2 id="delete-title">Delete this application?</h2>
            <p>
              This will remove the {deleteTarget.jobTitle} application at{" "}
              <strong>{deleteTarget.companyName}</strong> from this device. This
              action cannot be undone.
            </p>
            <div className="dialog-actions">
              <button
                className="button button-quiet"
                onClick={() => setDeleteTarget(null)}
                type="button"
              >
                Keep application
              </button>
              <button
                className="button button-danger"
                onClick={confirmDelete}
                type="button"
              >
                Delete application
              </button>
            </div>
          </section>
        </div>
      )}

      {toast && (
        <div
          aria-live={toast.kind === "error" ? "assertive" : "polite"}
          className={`toast toast-${toast.kind}`}
          role={toast.kind === "error" ? "alert" : "status"}
        >
          <Icon name={toast.kind === "success" ? "check" : "close"} size={18} />
          <span>{toast.text}</span>
          <button
            aria-label="Dismiss notification"
            className="toast-dismiss"
            onClick={() => setToast(null)}
            type="button"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

interface DashboardViewProps {
  applications: JobApplication[];
  allApplications: JobApplication[];
  metrics: ReturnType<typeof getDashboardMetrics>;
  onOpen: (id: string) => void;
  onViewAll: () => void;
  today: string;
}

function DashboardView({
  applications,
  allApplications,
  metrics,
  onOpen,
  onViewAll,
  today,
}: DashboardViewProps) {
  return (
    <>
      <section aria-label="Application overview" className="metric-grid">
        <MetricCard
          className="metric-total"
          icon={METRIC_ICONS.total}
          label="Total Applications"
          value={metrics.total}
        />
        {APPLICATION_STATUSES.map((status) => (
          <MetricCard
            className={`metric-${STATUS_META[status].className}`}
            icon={METRIC_ICONS[status]}
            key={status}
            label={status}
            value={metrics[status]}
          />
        ))}
      </section>

      <section className="content-card recent-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Latest activity</p>
            <h2>Recent applications</h2>
          </div>
          <button className="text-button" onClick={onViewAll} type="button">
            View all applications
            <Icon name="arrow" size={17} />
          </button>
        </div>
        {applications.length === 0 ? (
          <div className="dashboard-empty">
            <span className="empty-illustration">
              <Icon name="briefcase" size={27} />
            </span>
            <div>
              <h3>No applications yet</h3>
              <p>
                Add your first application to see your job search take shape.
                Your records stay in this browser.
              </p>
            </div>
          </div>
        ) : (
          <div className="recent-list">
            {applications.map((application) => {
              const statusMeta = STATUS_META[application.status];
              return (
                <button
                  className="recent-row"
                  key={application.id}
                  onClick={() => onOpen(application.id)}
                  type="button"
                >
                  <span className="company-avatar">
                    {application.companyName.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="recent-main">
                    <strong>{application.companyName}</strong>
                    <span>{application.jobTitle}</span>
                  </span>
                  <span className="recent-date">{formatDate(application.dateApplied)}</span>
                  <span className={`status-pill status-${statusMeta.className}`}>
                    {application.status}
                  </span>
                  <Icon className="recent-arrow" name="arrow" size={17} />
                </button>
              );
            })}
          </div>
        )}
      </section>

      <ApplicationActivityChart applications={allApplications} today={today} />

      <section className="local-storage-card">
        <span className="local-storage-icon">
          <Icon name="briefcase" size={19} />
        </span>
        <div>
          <strong>Your applications are saved locally</strong>
          <p>
            Records persist in this browser on this device. They are not synced
            to an account or shared across devices.
          </p>
        </div>
      </section>
    </>
  );
}

interface MetricCardProps {
  className: string;
  icon: IconName;
  label: string;
  value: number;
}

function MetricCard({ className, icon, label, value }: MetricCardProps) {
  return (
    <article className={`metric-card ${className}`}>
      <span className="metric-icon">
        <Icon name={icon} size={21} />
      </span>
      <div className="metric-copy">
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </article>
  );
}

interface FilterBarProps {
  filters: ApplicationFilters;
  onChange: (filters: ApplicationFilters) => void;
  onClear: () => void;
  onSortChange: (sort: SortOption) => void;
  sortBy: SortOption;
}

function FilterBar({
  filters,
  onChange,
  onClear,
  onSortChange,
  sortBy,
}: FilterBarProps) {
  return (
    <div className="filter-toolbar">
      <div className="filter-toolbar-title">
        <Icon name="filter" size={18} />
        <span>Filter applications</span>
      </div>
      <div className="filter-controls">
        <label className="filter-select">
          <span className="sr-only">Filter by status</span>
          <select
            onChange={(event) =>
              onChange({
                ...filters,
                status: event.target.value as ApplicationFilters["status"],
              })
            }
            value={filters.status}
          >
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-select">
          <span className="sr-only">Filter by work mode</span>
          <select
            onChange={(event) =>
              onChange({
                ...filters,
                workMode: event.target.value as ApplicationFilters["workMode"],
              })
            }
            value={filters.workMode}
          >
            <option value="">All work modes</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote">Remote</option>
          </select>
        </label>
        <label className="filter-select">
          <span className="sr-only">Filter by employment type</span>
          <select
            onChange={(event) =>
              onChange({
                ...filters,
                employmentType: event.target
                  .value as ApplicationFilters["employmentType"],
              })
            }
            value={filters.employmentType}
          >
            <option value="">All employment types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
          </select>
        </label>
        <label className="date-filter">
          <span className="sr-only">Applied from</span>
          <input
            aria-label="Applied from"
            onChange={(event) =>
              onChange({ ...filters, dateFrom: event.target.value })
            }
            type="date"
            value={filters.dateFrom}
          />
        </label>
        <label className="date-filter">
          <span className="sr-only">Applied to</span>
          <input
            aria-label="Applied to"
            onChange={(event) =>
              onChange({ ...filters, dateTo: event.target.value })
            }
            type="date"
            value={filters.dateTo}
          />
        </label>
        <label className="filter-select sort-select">
          <span className="sr-only">Sort applications</span>
          <select
            onChange={(event) => onSortChange(event.target.value as SortOption)}
            value={sortBy}
          >
            <option value="date-desc">Date applied · Newest</option>
            <option value="date-asc">Date applied · Oldest</option>
            <option value="company-asc">Company · A to Z</option>
            <option value="company-desc">Company · Z to A</option>
            <option value="updated-desc">Recently updated</option>
          </select>
        </label>
        <button className="clear-filters-button" onClick={onClear} type="button">
          Clear filters
        </button>
      </div>
    </div>
  );
}

export default App;
