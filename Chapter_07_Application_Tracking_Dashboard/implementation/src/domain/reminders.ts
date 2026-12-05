export interface CandidateTaskDraft {
  title: string;
  dueDate: string;
  applicationId: string;
}

export interface CandidateTask {
  id: string;
  title: string;
  dueDate: string;
  applicationId?: string;
  createdAt: string;
  completedAt?: string;
}

export function isValidReminderDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function createCandidateTask(
  draft: CandidateTaskDraft,
  now = new Date(),
  id: string = crypto.randomUUID(),
): CandidateTask {
  return {
    id,
    title: draft.title.trim(),
    dueDate: draft.dueDate,
    applicationId: draft.applicationId || undefined,
    createdAt: now.toISOString(),
  };
}

export function completeCandidateTask(
  task: CandidateTask,
  now = new Date(),
): CandidateTask {
  return { ...task, completedAt: now.toISOString() };
}

export function getReminderDateLabel(dueDate: string, today: string): string {
  if (!isValidReminderDate(dueDate) || !isValidReminderDate(today)) {
    return "Date unavailable";
  }

  const daysUntilDue =
    (Date.parse(`${dueDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
    86_400_000;

  if (daysUntilDue === 0) return "Due today";
  if (daysUntilDue < 0) {
    const daysOverdue = Math.abs(daysUntilDue);
    return `Overdue by ${daysOverdue} ${daysOverdue === 1 ? "day" : "days"}`;
  }
  return `Due in ${daysUntilDue} ${daysUntilDue === 1 ? "day" : "days"}`;
}
