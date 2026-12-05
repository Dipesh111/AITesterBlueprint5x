import {
  formatDate,
  formatRelativeDate,
  STATUS_META,
  type JobApplication,
} from "../domain/application";
import { Icon } from "./Icon";

interface ApplicationsTableProps {
  applications: JobApplication[];
  isFiltered: boolean;
  onClearFilters: () => void;
  onDelete: (application: JobApplication) => void;
  onEdit: (application: JobApplication) => void;
  onOpen: (application: JobApplication) => void;
}

export function ApplicationsTable({
  applications,
  isFiltered,
  onClearFilters,
  onDelete,
  onEdit,
  onOpen,
}: ApplicationsTableProps) {
  if (applications.length === 0) {
    return (
      <div className="table-empty">
        <span className="empty-illustration">
          <Icon name="search" size={27} />
        </span>
        <h3>{isFiltered ? "No applications found" : "No applications yet"}</h3>
        <p>
          {isFiltered
            ? "Try a different search or clear your filters."
            : "Add your first application to keep your job search organized."}
        </p>
        {isFiltered && (
          <button className="button button-quiet" onClick={onClearFilters} type="button">
            Clear search and filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="applications-table">
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Position</th>
            <th scope="col">Application date</th>
            <th scope="col">Status</th>
            <th scope="col">Location</th>
            <th scope="col">Next follow-up</th>
            <th scope="col">Updated</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const meta = STATUS_META[application.status];
            return (
              <tr key={application.id}>
                <td>
                  <button
                    className="table-primary-link"
                    onClick={() => onOpen(application)}
                    type="button"
                  >
                    {application.companyName}
                  </button>
                </td>
                <td className="table-position">{application.jobTitle}</td>
                <td>{formatDate(application.dateApplied)}</td>
                <td>
                  <span className={`status-pill status-${meta.className}`}>
                    {application.status}
                  </span>
                </td>
                <td>{application.location || "—"}</td>
                <td>
                  {application.nextFollowUpDate
                    ? formatDate(application.nextFollowUpDate)
                    : "—"}
                </td>
                <td className="updated-cell">
                  {formatRelativeDate(application.updatedAt)}
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      aria-label={`View ${application.companyName} ${application.jobTitle}`}
                      className="icon-button small-icon-button"
                      onClick={() => onOpen(application)}
                      type="button"
                    >
                      <Icon name="eye" size={17} />
                    </button>
                    <button
                      aria-label={`Edit ${application.companyName} ${application.jobTitle}`}
                      className="icon-button small-icon-button"
                      onClick={() => onEdit(application)}
                      type="button"
                    >
                      <Icon name="edit" size={17} />
                    </button>
                    <button
                      aria-label={`Delete ${application.companyName} ${application.jobTitle}`}
                      className="icon-button small-icon-button danger-action"
                      onClick={() => onDelete(application)}
                      type="button"
                    >
                      <Icon name="trash" size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
