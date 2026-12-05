import { useState, type FormEvent } from "react";
import { formatDate, type JobApplication } from "../domain/application";
import {
  getReminderDateLabel,
  type CandidateTask,
  type CandidateTaskDraft,
} from "../domain/reminders";
import { Icon } from "./Icon";

interface NotificationCenterProps {
  applications: JobApplication[];
  tasks: CandidateTask[];
  today: string;
  storageError: string | null;
  onAddTask: (draft: CandidateTaskDraft) => boolean;
  onCompleteTask: (task: CandidateTask) => void;
  onCompleteFollowUp: (application: JobApplication) => void;
  onOpenApplication: (id: string) => void;
}

type Reminder =
  | {
      id: string;
      kind: "follow-up";
      dueDate: string;
      application: JobApplication;
    }
  | {
      id: string;
      kind: "task";
      dueDate: string;
      task: CandidateTask;
      application?: JobApplication;
    };

function createEmailDraftHref(application: JobApplication): string {
  const subject = `Follow-up: ${application.jobTitle} application at ${application.companyName}`;
  const greeting = application.recruiterName
    ? `Hello ${application.recruiterName},`
    : "Hello,";
  const body = [
    greeting,
    "",
    `I hope you're well. I'm following up on my application for the ${application.jobTitle} position at ${application.companyName}.`,
    "",
    "I would appreciate any update you can share about the hiring process.",
    "",
    "Thank you for your time.",
  ].join("\n");
  return `mailto:${application.recruiterEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function NotificationCenter({
  applications,
  tasks,
  today,
  storageError,
  onAddTask,
  onCompleteTask,
  onCompleteFollowUp,
  onOpenApplication,
}: NotificationCenterProps) {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDueDate, setTaskDueDate] = useState(today);
  const [taskApplicationId, setTaskApplicationId] = useState("");
  const applicationsById = new Map(
    applications.map((application) => [application.id, application]),
  );
  const reminders: Reminder[] = [
    ...applications
      .filter(
        (application) =>
          application.nextFollowUpDate &&
          application.status !== "Selected" &&
          application.status !== "Rejected" &&
          application.status !== "Withdrawn",
      )
      .map((application) => ({
        id: `follow-up:${application.id}`,
        kind: "follow-up" as const,
        dueDate: application.nextFollowUpDate as string,
        application,
      })),
    ...tasks
      .filter((task) => !task.completedAt)
      .map((task) => ({
        id: `task:${task.id}`,
        kind: "task" as const,
        dueDate: task.dueDate,
        task,
        application: task.applicationId
          ? applicationsById.get(task.applicationId)
          : undefined,
      })),
  ].sort((left, right) => left.dueDate.localeCompare(right.dueDate));

  function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = taskTitle.trim();
    if (!title || !taskDueDate) return;
    const saved = onAddTask({
      title,
      dueDate: taskDueDate,
      applicationId: taskApplicationId,
    });
    if (!saved) return;
    setTaskTitle("");
    setTaskDueDate(today);
    setTaskApplicationId("");
    setIsAddingTask(false);
  }

  return (
    <details className="notification-center">
      <summary
        aria-label={`Notifications: ${reminders.length} ${reminders.length === 1 ? "reminder" : "reminders"}`}
        className="notification-trigger"
      >
        <Icon name="bell" size={20} />
        {reminders.length > 0 && (
          <span aria-hidden="true" className="notification-count">
            {reminders.length > 99 ? "99+" : reminders.length}
          </span>
        )}
      </summary>
      <section
        aria-label="Notifications and reminders"
        className="notification-panel"
      >
        <div className="notification-panel-heading">
          <div>
            <h2>Reminders</h2>
            <p>Daily in-app reminders stay here until completed.</p>
          </div>
          <button
            className="button button-quiet notification-add-button"
            disabled={Boolean(storageError)}
            onClick={() => setIsAddingTask((current) => !current)}
            type="button"
          >
            <Icon name="plus" size={16} />
            Add task
          </button>
        </div>

        {storageError && (
          <p className="notification-storage-error" role="alert">
            {storageError} Task changes are disabled.
          </p>
        )}

        {isAddingTask && (
          <form className="notification-task-form" onSubmit={handleAddTask}>
            <label>
              <span>Task</span>
              <input
                autoFocus
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="e.g. Prepare for interview"
                required
                value={taskTitle}
              />
            </label>
            <label>
              <span>Due date</span>
              <input
                onChange={(event) => setTaskDueDate(event.target.value)}
                required
                type="date"
                value={taskDueDate}
              />
            </label>
            <label>
              <span>Application (optional)</span>
              <select
                onChange={(event) => setTaskApplicationId(event.target.value)}
                value={taskApplicationId}
              >
                <option value="">No application linked</option>
                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    {application.companyName} — {application.jobTitle}
                  </option>
                ))}
              </select>
            </label>
            <div className="notification-task-actions">
              <button
                className="button button-quiet"
                onClick={() => setIsAddingTask(false)}
                type="button"
              >
                Cancel
              </button>
              <button className="button button-primary" type="submit">
                Save task
              </button>
            </div>
          </form>
        )}

        {reminders.length === 0 ? (
          <div className="notification-empty">
            <Icon name="check" size={19} />
            <span>No upcoming follow-ups or tasks.</span>
          </div>
        ) : (
          <ul className="notification-list">
            {reminders.map((reminder) => {
              const application = reminder.application;
              const title =
                reminder.kind === "follow-up"
                  ? `Follow up at ${reminder.application.companyName}`
                  : reminder.task.title;
              const dueLabel = getReminderDateLabel(reminder.dueDate, today);
              const isOverdue = reminder.dueDate < today;

              return (
                <li className="notification-item" key={reminder.id}>
                  <div className="notification-item-copy">
                    <span
                      className={`notification-item-icon ${isOverdue ? "is-overdue" : ""}`}
                    >
                      <Icon
                        name={reminder.kind === "follow-up" ? "mail" : "check"}
                        size={17}
                      />
                    </span>
                    <div className="notification-item-text">
                      <strong>{title}</strong>
                      {application && (
                        <span>
                          {application.jobTitle}
                          {reminder.kind === "task"
                            ? ` · ${application.companyName}`
                            : ""}
                        </span>
                      )}
                      <span className={isOverdue ? "reminder-overdue" : ""}>
                        {dueLabel} · {formatDate(reminder.dueDate)}
                      </span>
                    </div>
                  </div>
                  <div className="notification-item-actions">
                    {application && (
                      <button
                        className="notification-action"
                        onClick={() => onOpenApplication(application.id)}
                        type="button"
                      >
                        View
                      </button>
                    )}
                    {reminder.kind === "follow-up" &&
                      reminder.application.recruiterEmail && (
                        <a
                          className="notification-action"
                          href={createEmailDraftHref(reminder.application)}
                        >
                          Draft email
                        </a>
                      )}
                    {reminder.kind === "follow-up" ? (
                      <button
                        className="notification-action"
                        disabled={Boolean(storageError)}
                        onClick={() =>
                          onCompleteFollowUp(reminder.application)
                        }
                        type="button"
                      >
                        Done
                      </button>
                    ) : (
                      <button
                        className="notification-action"
                        disabled={Boolean(storageError)}
                        onClick={() => onCompleteTask(reminder.task)}
                        type="button"
                      >
                        Done
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="notification-note">
          Emails open as drafts for you to review and send. Nothing is sent
          automatically.
        </p>
      </section>
    </details>
  );
}
