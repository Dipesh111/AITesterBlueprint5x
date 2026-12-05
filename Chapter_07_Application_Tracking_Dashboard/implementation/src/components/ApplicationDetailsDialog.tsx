import {
  APPLICATION_STATUSES,
  formatDate,
  formatRelativeDate,
  STATUS_META,
  type ApplicationStatus,
  type JobApplication,
} from "../domain/application";
import { Icon } from "./Icon";

interface ApplicationDetailsDialogProps {
  application: JobApplication;
  onClose: () => void;
  onDelete: (application: JobApplication) => void;
  onEdit: (application: JobApplication) => void;
  onStatusChange: (application: JobApplication, status: ApplicationStatus) => void;
}

export function ApplicationDetailsDialog({
  application,
  onClose,
  onDelete,
  onEdit,
  onStatusChange,
}: ApplicationDetailsDialogProps) {
  const statusMeta = STATUS_META[application.status];
  const details = [
    ["Location", application.location],
    ["Work mode", application.workMode],
    ["Employment type", application.employmentType],
    ["Recruiter / contact", application.recruiterName],
    ["Recruiter email", application.recruiterEmail],
    ["Salary range", application.salaryRange],
    ["Next follow-up", application.nextFollowUpDate
      ? formatDate(application.nextFollowUpDate)
      : undefined],
  ] as const;

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        aria-labelledby="application-details-title"
        aria-modal="true"
        className="dialog details-dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">Application details</p>
            <h2 id="application-details-title">{application.jobTitle}</h2>
            <p className="details-company">{application.companyName}</p>
          </div>
          <button
            aria-label="Close application details"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="details-body">
          <div className="details-status-row">
            <span className={`status-pill status-${statusMeta.className}`}>
              {application.status}
            </span>
            <label className="details-status-control">
              <span className="sr-only">Change application status</span>
              <select
                aria-label={`Change status for ${application.companyName} ${application.jobTitle}`}
                onChange={(event) =>
                  onStatusChange(
                    application,
                    event.target.value as ApplicationStatus,
                  )
                }
                value={application.status}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="details-grid">
            <DetailItem label="Date applied" value={formatDate(application.dateApplied)} />
            {details.map(([label, value]) => (
              <DetailItem key={label} label={label} value={value} />
            ))}
            <DetailItem
              label="Last updated"
              value={formatRelativeDate(application.updatedAt)}
            />
            {application.jobUrl && (
              <div className="detail-item">
                <span>Job posting</span>
                <a
                  href={application.jobUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open job posting <Icon name="external" size={14} />
                </a>
              </div>
            )}
          </div>

          <section className="detail-notes">
            <h3>Notes</h3>
            <p>{application.notes || "No notes have been added."}</p>
          </section>

          {application.statusHistory.length > 1 && (
            <section className="history-section">
              <h3>Status history</h3>
              <ol className="status-history">
                {application.statusHistory
                  .slice()
                  .reverse()
                  .map((change, index) => (
                    <li key={`${change.changedAt}-${index}`}>
                      <span className="history-dot" />
                      <div>
                        <strong>
                          {change.from ? `${change.from} → ` : ""}
                          {change.to}
                        </strong>
                        <span>{formatDate(change.changedAt.slice(0, 10))}</span>
                      </div>
                    </li>
                  ))}
              </ol>
            </section>
          )}
        </div>

        <div className="dialog-actions details-actions">
          <button
            className="button button-danger-quiet"
            onClick={() => onDelete(application)}
            type="button"
          >
            <Icon name="trash" size={17} />
            Delete
          </button>
          <div className="actions-spacer" />
          <button className="button button-quiet" onClick={onClose} type="button">
            Close
          </button>
          <button
            className="button button-primary"
            onClick={() => onEdit(application)}
            type="button"
          >
            <Icon name="edit" size={17} />
            Edit application
          </button>
        </div>
      </section>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}
