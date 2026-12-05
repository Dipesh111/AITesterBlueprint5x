import type { ApplicationStatus, JobApplication } from "../domain/application";
import { APPLICATION_STATUSES } from "../domain/application";
import {
  isValidReminderDate,
  type CandidateTask,
} from "../domain/reminders";

const STORAGE_KEY = "applicant-dashboard:v1";
const STORAGE_VERSION = 1;
const TASKS_STORAGE_KEY = "applicant-dashboard:tasks:v1";
const TASKS_STORAGE_VERSION = 1;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export class ApplicationStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApplicationStorageError";
  }
}

export class CandidateTaskStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CandidateTaskStorageError";
  }
}

function isStatus(value: unknown): value is ApplicationStatus {
  return (
    typeof value === "string" &&
    APPLICATION_STATUSES.includes(value as ApplicationStatus)
  );
}

function isApplication(value: unknown): value is JobApplication {
  if (typeof value !== "object" || value === null) return false;
  const application = value as Partial<JobApplication>;
  const optionalStrings = [
    application.jobUrl,
    application.location,
    application.recruiterName,
    application.recruiterEmail,
    application.salaryRange,
    application.notes,
    application.nextFollowUpDate,
  ];
  const historyIsValid =
    Array.isArray(application.statusHistory) &&
    application.statusHistory.every((change) => {
      if (typeof change !== "object" || change === null) return false;
      return (
        (change.from === null || isStatus(change.from)) &&
        isStatus(change.to) &&
        typeof change.changedAt === "string"
      );
    });

  return (
    typeof application.id === "string" &&
    typeof application.companyName === "string" &&
    typeof application.jobTitle === "string" &&
    typeof application.dateApplied === "string" &&
    isStatus(application.status) &&
    typeof application.createdAt === "string" &&
    typeof application.updatedAt === "string" &&
    optionalStrings.every((field) => field === undefined || typeof field === "string") &&
    (application.workMode === undefined ||
      ["On-site", "Hybrid", "Remote"].includes(application.workMode)) &&
    (application.employmentType === undefined ||
      ["Full-time", "Part-time", "Contract", "Internship"].includes(
        application.employmentType,
      )) &&
    historyIsValid
  );
}

function isCandidateTask(value: unknown): value is CandidateTask {
  if (typeof value !== "object" || value === null) return false;
  const task = value as Partial<CandidateTask>;
  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    task.title.trim().length > 0 &&
    typeof task.dueDate === "string" &&
    isValidReminderDate(task.dueDate) &&
    typeof task.createdAt === "string" &&
    (task.applicationId === undefined ||
      typeof task.applicationId === "string") &&
    (task.completedAt === undefined || typeof task.completedAt === "string")
  );
}

export function loadApplications(storage: StorageLike): JobApplication[] {
  let serialized: string | null;
  try {
    serialized = storage.getItem(STORAGE_KEY);
  } catch {
    throw new ApplicationStorageError(
      "Saved applications could not be read from this browser.",
    );
  }
  if (serialized === null) return [];

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("version" in parsed) ||
      parsed.version !== STORAGE_VERSION ||
      !("applications" in parsed) ||
      !Array.isArray(parsed.applications) ||
      !parsed.applications.every(isApplication)
    ) {
      throw new Error("Stored data does not match the supported format.");
    }
    const applications = parsed.applications as JobApplication[];
    if (new Set(applications.map(({ id }) => id)).size !== applications.length) {
      throw new Error("Stored application IDs are not unique.");
    }
    return applications;
  } catch {
    throw new ApplicationStorageError(
      "Saved application data is unreadable. It has not been overwritten.",
    );
  }
}

export function saveApplications(
  applications: JobApplication[],
  storage: StorageLike,
): void {
  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, applications }),
    );
  } catch {
    throw new ApplicationStorageError(
      "Applications could not be saved. Check browser storage availability and space.",
    );
  }
}

export function loadCandidateTasks(storage: StorageLike): CandidateTask[] {
  let serialized: string | null;
  try {
    serialized = storage.getItem(TASKS_STORAGE_KEY);
  } catch {
    throw new CandidateTaskStorageError(
      "Candidate reminders could not be read from this browser.",
    );
  }
  if (serialized === null) return [];

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("version" in parsed) ||
      parsed.version !== TASKS_STORAGE_VERSION ||
      !("tasks" in parsed) ||
      !Array.isArray(parsed.tasks) ||
      !parsed.tasks.every(isCandidateTask)
    ) {
      throw new Error("Stored reminders do not match the supported format.");
    }
    const tasks = parsed.tasks as CandidateTask[];
    if (new Set(tasks.map(({ id }) => id)).size !== tasks.length) {
      throw new Error("Stored reminder IDs are not unique.");
    }
    return tasks;
  } catch {
    throw new CandidateTaskStorageError(
      "Saved reminder data is unreadable. It has not been overwritten.",
    );
  }
}

export function saveCandidateTasks(
  tasks: CandidateTask[],
  storage: StorageLike,
): void {
  try {
    storage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify({ version: TASKS_STORAGE_VERSION, tasks }),
    );
  } catch {
    throw new CandidateTaskStorageError(
      "Reminders could not be saved. Check browser storage availability and space.",
    );
  }
}
