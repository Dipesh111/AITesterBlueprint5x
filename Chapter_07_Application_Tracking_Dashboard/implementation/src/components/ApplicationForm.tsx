import { useState, type FormEvent, type ReactNode } from "react";
import {
  APPLICATION_STATUSES,
  type ApplicationDraft,
  type EmploymentType,
  type WorkMode,
  validateApplicationDraft,
} from "../domain/application";
import { Icon } from "./Icon";

interface ApplicationFormProps {
  initialDraft: ApplicationDraft;
  mode: "create" | "edit";
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (draft: ApplicationDraft) => void;
}

export function ApplicationForm({
  initialDraft,
  mode,
  isSaving,
  onCancel,
  onSubmit,
}: ApplicationFormProps) {
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ApplicationDraft, string>>
  >({});

  function setField<Key extends keyof ApplicationDraft>(
    key: Key,
    value: ApplicationDraft[Key],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateApplicationDraft(draft);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    onSubmit(draft);
  }

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onCancel();
      }}
    >
      <section
        aria-labelledby="application-form-title"
        aria-modal="true"
        className="dialog application-dialog"
        role="dialog"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">{mode === "create" ? "New record" : "Update record"}</p>
            <h2 id="application-form-title">
              {mode === "create" ? "Add application" : "Edit application"}
            </h2>
          </div>
          <button
            aria-label="Close application form"
            className="icon-button"
            onClick={onCancel}
            type="button"
          >
            <Icon name="close" />
          </button>
        </div>

        <form className="application-form" noValidate onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field
              error={errors.companyName}
              id="companyName"
              label="Company name"
              required
            >
              <input
                autoFocus
                aria-required="true"
                aria-describedby={errors.companyName ? "companyName-error" : undefined}
                aria-invalid={Boolean(errors.companyName)}
                id="companyName"
                onChange={(event) => setField("companyName", event.target.value)}
                placeholder="e.g. Northstar Labs"
                value={draft.companyName}
              />
            </Field>
            <Field
              error={errors.jobTitle}
              id="jobTitle"
              label="Job title"
              required
            >
              <input
                aria-required="true"
                aria-describedby={errors.jobTitle ? "jobTitle-error" : undefined}
                aria-invalid={Boolean(errors.jobTitle)}
                id="jobTitle"
                onChange={(event) => setField("jobTitle", event.target.value)}
                placeholder="e.g. Product Designer"
                value={draft.jobTitle}
              />
            </Field>
            <Field
              error={errors.dateApplied}
              id="dateApplied"
              label="Date applied"
              required
            >
              <input
                aria-required="true"
                aria-describedby={errors.dateApplied ? "dateApplied-error" : undefined}
                aria-invalid={Boolean(errors.dateApplied)}
                id="dateApplied"
                onChange={(event) => setField("dateApplied", event.target.value)}
                type="date"
                value={draft.dateApplied}
              />
            </Field>
            <Field id="status" label="Application status" required>
              <select
                aria-required="true"
                id="status"
                onChange={(event) =>
                  setField("status", event.target.value as ApplicationDraft["status"])
                }
                value={draft.status}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
            <Field error={errors.jobUrl} id="jobUrl" label="Job posting URL">
              <input
                aria-describedby={errors.jobUrl ? "jobUrl-error" : undefined}
                aria-invalid={Boolean(errors.jobUrl)}
                id="jobUrl"
                onChange={(event) => setField("jobUrl", event.target.value)}
                placeholder="https://..."
                type="url"
                value={draft.jobUrl}
              />
            </Field>
            <Field id="location" label="Location">
              <input
                id="location"
                onChange={(event) => setField("location", event.target.value)}
                placeholder="City, region, or country"
                value={draft.location}
              />
            </Field>
            <Field id="workMode" label="Work mode">
              <select
                id="workMode"
                onChange={(event) =>
                  setField("workMode", event.target.value as WorkMode | "")
                }
                value={draft.workMode}
              >
                <option value="">Not specified</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </Field>
            <Field id="employmentType" label="Employment type">
              <select
                id="employmentType"
                onChange={(event) =>
                  setField(
                    "employmentType",
                    event.target.value as EmploymentType | "",
                  )
                }
                value={draft.employmentType}
              >
                <option value="">Not specified</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </Field>
            <Field id="recruiterName" label="Recruiter / contact">
              <input
                id="recruiterName"
                onChange={(event) => setField("recruiterName", event.target.value)}
                placeholder="Contact name"
                value={draft.recruiterName}
              />
            </Field>
            <Field
              error={errors.recruiterEmail}
              id="recruiterEmail"
              label="Recruiter email"
            >
              <input
                aria-describedby={
                  errors.recruiterEmail ? "recruiterEmail-error" : undefined
                }
                aria-invalid={Boolean(errors.recruiterEmail)}
                id="recruiterEmail"
                onChange={(event) => setField("recruiterEmail", event.target.value)}
                placeholder="name@company.com"
                type="email"
                value={draft.recruiterEmail}
              />
            </Field>
            <Field id="salaryRange" label="Salary range / compensation">
              <input
                id="salaryRange"
                onChange={(event) => setField("salaryRange", event.target.value)}
                placeholder="Optional"
                value={draft.salaryRange}
              />
            </Field>
            <Field
              error={errors.nextFollowUpDate}
              id="nextFollowUpDate"
              label="Next follow-up"
            >
              <input
                aria-describedby={
                  errors.nextFollowUpDate ? "nextFollowUpDate-error" : undefined
                }
                aria-invalid={Boolean(errors.nextFollowUpDate)}
                id="nextFollowUpDate"
                onChange={(event) =>
                  setField("nextFollowUpDate", event.target.value)
                }
                type="date"
                value={draft.nextFollowUpDate}
              />
            </Field>
            <Field className="form-field-wide" id="notes" label="Notes">
              <textarea
                id="notes"
                onChange={(event) => setField("notes", event.target.value)}
                placeholder="Add context, reminders, or interview notes"
                rows={4}
                value={draft.notes}
              />
            </Field>
          </div>
          <div className="dialog-actions">
            <button className="button button-quiet" onClick={onCancel} type="button">
              Cancel
            </button>
            <button className="button button-primary" disabled={isSaving} type="submit">
              <Icon name={mode === "create" ? "plus" : "check"} size={18} />
              {isSaving
                ? "Saving…"
                : mode === "create"
                  ? "Save application"
                  : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

interface FieldProps {
  children: ReactNode;
  className?: string;
  error?: string;
  id: string;
  label: string;
  required?: boolean;
}

function Field({
  children,
  className = "",
  error,
  id,
  label,
  required,
}: FieldProps) {
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true" className="required-mark"> *</span>}
      </label>
      {children}
      {error && (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
