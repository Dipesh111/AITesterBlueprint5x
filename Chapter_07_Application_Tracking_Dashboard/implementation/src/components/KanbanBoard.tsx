import { useState, type DragEvent } from "react";
import {
  APPLICATION_STATUSES,
  formatDate,
  STATUS_META,
  type ApplicationStatus,
  type JobApplication,
} from "../domain/application";
import { Icon } from "./Icon";

interface KanbanBoardProps {
  applications: JobApplication[];
  onAdd: (status: ApplicationStatus) => void;
  onDelete: (application: JobApplication) => void;
  onEdit: (application: JobApplication) => void;
  onOpen: (application: JobApplication) => void;
  onStatusChange: (application: JobApplication, status: ApplicationStatus) => void;
}

export function KanbanBoard({
  applications,
  onAdd,
  onDelete,
  onEdit,
  onOpen,
  onStatusChange,
}: KanbanBoardProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);

  function handleDrop(event: DragEvent<HTMLElement>, status: ApplicationStatus) {
    event.preventDefault();
    const applicationId =
      event.dataTransfer.getData("text/plain") || draggedId;
    const application = applications.find((item) => item.id === applicationId);
    if (application && application.status !== status) {
      onStatusChange(application, status);
    }
    setDraggedId(null);
  }

  if (applications.length === 0) {
    return (
      <div className="empty-board">
        <span className="empty-illustration">
          <Icon name="board" size={28} />
        </span>
        <h3>No applications to show</h3>
        <p>Add an application to start tracking your progress.</p>
        <button className="button button-primary" onClick={() => onAdd("Applied")} type="button">
          <Icon name="plus" size={18} />
          Add application
        </button>
      </div>
    );
  }

  return (
    <div aria-label="Application status board" className="kanban-scroll">
      <div className="kanban-board">
        {APPLICATION_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const items = applications.filter((application) => application.status === status);

          return (
            <section
              aria-labelledby={`column-${meta.className}`}
              className={`kanban-column column-${meta.className}`}
              key={status}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(event, status)}
            >
              <header className="column-header">
                <span className={`column-dot dot-${meta.className}`} />
                <h3 id={`column-${meta.className}`}>{status}</h3>
                <span aria-label={`${items.length} applications`} className="column-count">
                  {items.length}
                </span>
              </header>
              <div className="column-cards">
                {items.map((application) => (
                  <article
                    className={`application-card ${
                      draggedId === application.id ? "is-dragging" : ""
                    }`}
                    draggable
                    key={application.id}
                    onDragEnd={() => setDraggedId(null)}
                    onDragStart={(event) => {
                      setDraggedId(application.id);
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", application.id);
                    }}
                  >
                    <button
                      className="card-title-button"
                      onClick={() => onOpen(application)}
                      type="button"
                    >
                      <strong>{application.jobTitle}</strong>
                      <span>{application.companyName}</span>
                    </button>
                    <div className="card-date">
                      <Icon name="calendar" size={14} />
                      {formatDate(application.dateApplied)}
                    </div>
                    {(application.location || application.workMode) && (
                      <div className="card-meta">
                        <Icon name="map" size={14} />
                        {[application.location, application.workMode]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    )}
                    {application.nextFollowUpDate && (
                      <div className="card-meta card-follow-up">
                        <Icon name="clock" size={14} />
                        Follow up {formatDate(application.nextFollowUpDate)}
                      </div>
                    )}
                    <div className="card-footer">
                      <label className="card-status-select">
                        <span className="sr-only">
                          Move {application.jobTitle} at {application.companyName}
                        </span>
                        <select
                          aria-label={`Move ${application.jobTitle} at ${application.companyName}`}
                          onChange={(event) =>
                            onStatusChange(
                              application,
                              event.target.value as ApplicationStatus,
                            )
                          }
                          value={application.status}
                        >
                          {APPLICATION_STATUSES.map((option) => (
                            <option key={option} value={option}>
                              Move to {option}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="card-actions">
                        <button
                          aria-label={`Edit ${application.companyName} ${application.jobTitle}`}
                          className="mini-action"
                          onClick={() => onEdit(application)}
                          type="button"
                        >
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          aria-label={`Delete ${application.companyName} ${application.jobTitle}`}
                          className="mini-action danger-action"
                          onClick={() => onDelete(application)}
                          type="button"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
                {items.length === 0 && (
                  <p className="column-empty">Drop an application here</p>
                )}
              </div>
              <button
                className="column-add"
                onClick={() => onAdd(status)}
                type="button"
              >
                <Icon name="plus" size={16} />
                Add card
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
