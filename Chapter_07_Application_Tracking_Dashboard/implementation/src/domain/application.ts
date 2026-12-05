export const APPLICATION_STATUSES = [
  "Applied",
  "Screening",
  "Interview Scheduled",
  "Interview In Progress",
  "Offer Received",
  "Selected",
  "Rejected",
  "Withdrawn",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type WorkMode = "On-site" | "Hybrid" | "Remote";
export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Internship";

export interface StatusChange {
  from: ApplicationStatus | null;
  to: ApplicationStatus;
  changedAt: string;
}

export interface ApplicationDraft {
  companyName: string;
  jobTitle: string;
  dateApplied: string;
  status: ApplicationStatus;
  jobUrl: string;
  location: string;
  workMode: WorkMode | "";
  employmentType: EmploymentType | "";
  recruiterName: string;
  recruiterEmail: string;
  salaryRange: string;
  notes: string;
  nextFollowUpDate: string;
}

export interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  dateApplied: string;
  status: ApplicationStatus;
  jobUrl?: string;
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  recruiterName?: string;
  recruiterEmail?: string;
  salaryRange?: string;
  notes?: string;
  nextFollowUpDate?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusChange[];
}

export const STATUS_META: Record<
  ApplicationStatus,
  { className: string; shortLabel: string }
> = {
  Applied: { className: "applied", shortLabel: "Applied" },
  Screening: { className: "screening", shortLabel: "Screening" },
  "Interview Scheduled": {
    className: "interview-scheduled",
    shortLabel: "Interview Scheduled",
  },
  "Interview In Progress": {
    className: "interview-progress",
    shortLabel: "Interview In Progress",
  },
  "Offer Received": {
    className: "offer-received",
    shortLabel: "Offer Received",
  },
  Selected: { className: "selected", shortLabel: "Selected" },
  Rejected: { className: "rejected", shortLabel: "Rejected" },
  Withdrawn: { className: "withdrawn", shortLabel: "Withdrawn" },
};

export type SortOption =
  | "date-desc"
  | "date-asc"
  | "company-asc"
  | "company-desc"
  | "updated-desc";

export interface ApplicationFilters {
  query: string;
  status: ApplicationStatus | "";
  dateFrom: string;
  dateTo: string;
  workMode: WorkMode | "";
  employmentType: EmploymentType | "";
}

export type DashboardMetrics = {
  total: number;
} & Record<ApplicationStatus, number>;

const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const optionalValue = (value: string): string | undefined => {
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
};

export function getTodayLocalDate(now = new Date()): string {
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function createEmptyDraft(now = new Date()): ApplicationDraft {
  return {
    companyName: "",
    jobTitle: "",
    dateApplied: getTodayLocalDate(now),
    status: "Applied",
    jobUrl: "",
    location: "",
    workMode: "",
    employmentType: "",
    recruiterName: "",
    recruiterEmail: "",
    salaryRange: "",
    notes: "",
    nextFollowUpDate: "",
  };
}

export function toApplicationDraft(application: JobApplication): ApplicationDraft {
  return {
    companyName: application.companyName,
    jobTitle: application.jobTitle,
    dateApplied: application.dateApplied,
    status: application.status,
    jobUrl: application.jobUrl ?? "",
    location: application.location ?? "",
    workMode: application.workMode ?? "",
    employmentType: application.employmentType ?? "",
    recruiterName: application.recruiterName ?? "",
    recruiterEmail: application.recruiterEmail ?? "",
    salaryRange: application.salaryRange ?? "",
    notes: application.notes ?? "",
    nextFollowUpDate: application.nextFollowUpDate ?? "",
  };
}

export function validateApplicationDraft(
  draft: ApplicationDraft,
): Partial<Record<keyof ApplicationDraft, string>> {
  const errors: Partial<Record<keyof ApplicationDraft, string>> = {};

  if (!draft.companyName.trim()) errors.companyName = "Company name is required.";
  if (!draft.jobTitle.trim()) errors.jobTitle = "Job title is required.";
  if (!draft.dateApplied || !isValidDate(draft.dateApplied)) {
    errors.dateApplied = "Enter a valid application date.";
  }
  if (!APPLICATION_STATUSES.includes(draft.status)) {
    errors.status = "Choose a valid application status.";
  }
  if (draft.jobUrl.trim()) {
    try {
      const url = new URL(draft.jobUrl);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        errors.jobUrl = "Use an http or https URL.";
      }
    } catch {
      errors.jobUrl = "Enter a valid URL, including https://.";
    }
  }
  if (
    draft.recruiterEmail.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.recruiterEmail.trim())
  ) {
    errors.recruiterEmail = "Enter a valid email address.";
  }
  if (draft.nextFollowUpDate && !isValidDate(draft.nextFollowUpDate)) {
    errors.nextFollowUpDate = "Enter a valid follow-up date.";
  }

  return errors;
}

export function createApplication(
  draft: ApplicationDraft,
  now = new Date(),
  id: string = crypto.randomUUID(),
): JobApplication {
  const timestamp = now.toISOString();

  return {
    id,
    companyName: draft.companyName.trim(),
    jobTitle: draft.jobTitle.trim(),
    dateApplied: draft.dateApplied,
    status: draft.status,
    jobUrl: optionalValue(draft.jobUrl),
    location: optionalValue(draft.location),
    workMode: draft.workMode || undefined,
    employmentType: draft.employmentType || undefined,
    recruiterName: optionalValue(draft.recruiterName),
    recruiterEmail: optionalValue(draft.recruiterEmail),
    salaryRange: optionalValue(draft.salaryRange),
    notes: optionalValue(draft.notes),
    nextFollowUpDate: optionalValue(draft.nextFollowUpDate),
    createdAt: timestamp,
    updatedAt: timestamp,
    statusHistory: [{ from: null, to: draft.status, changedAt: timestamp }],
  };
}

export function updateApplication(
  current: JobApplication,
  draft: ApplicationDraft,
  now = new Date(),
): JobApplication {
  const timestamp = now.toISOString();
  const statusHistory =
    current.status === draft.status
      ? current.statusHistory
      : [
          ...current.statusHistory,
          { from: current.status, to: draft.status, changedAt: timestamp },
        ];

  return {
    ...current,
    companyName: draft.companyName.trim(),
    jobTitle: draft.jobTitle.trim(),
    dateApplied: draft.dateApplied,
    status: draft.status,
    jobUrl: optionalValue(draft.jobUrl),
    location: optionalValue(draft.location),
    workMode: draft.workMode || undefined,
    employmentType: draft.employmentType || undefined,
    recruiterName: optionalValue(draft.recruiterName),
    recruiterEmail: optionalValue(draft.recruiterEmail),
    salaryRange: optionalValue(draft.salaryRange),
    notes: optionalValue(draft.notes),
    nextFollowUpDate: optionalValue(draft.nextFollowUpDate),
    updatedAt: timestamp,
    statusHistory,
  };
}

export function getDashboardMetrics(
  applications: JobApplication[],
): DashboardMetrics {
  const metrics = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0]),
  ) as Record<ApplicationStatus, number>;

  for (const application of applications) {
    metrics[application.status] += 1;
  }

  return { total: applications.length, ...metrics };
}

export function filterAndSortApplications(
  applications: JobApplication[],
  filters: ApplicationFilters,
  sortBy: SortOption,
): JobApplication[] {
  const query = filters.query.trim().toLocaleLowerCase();
  const filtered = applications.filter((application) => {
    if (
      query &&
      ![
        application.companyName,
        application.jobTitle,
        application.location,
        application.recruiterName,
        application.notes,
      ]
        .filter((value): value is string => Boolean(value))
        .some((value) => value.toLocaleLowerCase().includes(query))
    ) {
      return false;
    }
    if (filters.status && application.status !== filters.status) return false;
    if (filters.workMode && application.workMode !== filters.workMode) return false;
    if (
      filters.employmentType &&
      application.employmentType !== filters.employmentType
    ) {
      return false;
    }
    if (filters.dateFrom && application.dateApplied < filters.dateFrom) return false;
    if (filters.dateTo && application.dateApplied > filters.dateTo) return false;
    return true;
  });

  return filtered.sort((left, right) => {
    switch (sortBy) {
      case "date-asc":
        return left.dateApplied.localeCompare(right.dateApplied);
      case "company-asc":
        return left.companyName.localeCompare(right.companyName);
      case "company-desc":
        return right.companyName.localeCompare(left.companyName);
      case "updated-desc":
        return right.updatedAt.localeCompare(left.updatedAt);
      case "date-desc":
      default:
        return right.dateApplied.localeCompare(left.dateApplied);
    }
  });
}

export function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatRelativeDate(value: string, now = new Date()): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  const days = Math.floor((now.getTime() - date.getTime()) / 86_400_000);
  if (days <= 0) return "Updated today";
  if (days === 1) return "Updated yesterday";
  return `Updated ${days} days ago`;
}
