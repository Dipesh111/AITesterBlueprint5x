import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUSES,
  createApplication,
  createEmptyDraft,
  filterAndSortApplications,
  getDashboardMetrics,
  updateApplication,
  validateApplicationDraft,
  type ApplicationFilters,
  type JobApplication,
} from "./application";
import { loadApplications, saveApplications } from "../data/storage";

const makeApplication = (
  overrides: Partial<ReturnType<typeof createEmptyDraft>> = {},
  id = "app-1",
  timestamp = "2026-01-01T10:00:00.000Z",
): JobApplication => {
  const draft = {
    ...createEmptyDraft(new Date(timestamp)),
    companyName: "Acme",
    jobTitle: "QA Engineer",
    dateApplied: "2026-01-01",
    ...overrides,
  };
  return createApplication(draft, new Date(timestamp), id);
};

const noFilters: ApplicationFilters = {
  query: "",
  status: "",
  dateFrom: "",
  dateTo: "",
  workMode: "",
  employmentType: "",
};

describe("application domain", () => {
  it("counts every saved status dynamically", () => {
    const applications = APPLICATION_STATUSES.map((status, index) =>
      makeApplication({ status }, `app-${index}`),
    );

    expect(getDashboardMetrics(applications)).toEqual({
      total: 8,
      Applied: 1,
      Screening: 1,
      "Interview Scheduled": 1,
      "Interview In Progress": 1,
      "Offer Received": 1,
      Selected: 1,
      Rejected: 1,
      Withdrawn: 1,
    });
  });

  it("searches case-insensitively across company, title, location, recruiter, and notes", () => {
    const application = makeApplication({
      location: "Bengaluru",
      recruiterName: "Jordan Lee",
      notes: "Referred by an engineer",
    });
    const searches = ["ACME", "qa eng", "BENGALURU", "jordan", "REFERRED"];

    for (const query of searches) {
      expect(
        filterAndSortApplications(
          [application],
          { ...noFilters, query },
          "date-desc",
        ),
      ).toHaveLength(1);
    }
  });

  it("combines status, date range, work mode, and employment filters", () => {
    const matching = makeApplication({
      status: "Interview Scheduled",
      dateApplied: "2026-01-15",
      workMode: "Hybrid",
      employmentType: "Full-time",
    });
    const outsideRange = makeApplication(
      { ...createEmptyDraft(), companyName: "Other", jobTitle: "Tester", dateApplied: "2026-02-01" },
      "app-2",
    );
    const filters: ApplicationFilters = {
      ...noFilters,
      status: "Interview Scheduled",
      dateFrom: "2026-01-10",
      dateTo: "2026-01-20",
      workMode: "Hybrid",
      employmentType: "Full-time",
    };

    expect(
      filterAndSortApplications(
        [outsideRange, matching],
        filters,
        "date-desc",
      ),
    ).toEqual([matching]);
  });

  it("sorts by applied date and company name in both directions", () => {
    const old = makeApplication(
      { companyName: "Beta", dateApplied: "2026-01-01" },
      "old",
    );
    const recent = makeApplication(
      { companyName: "Alpha", dateApplied: "2026-02-01" },
      "recent",
    );

    expect(
      filterAndSortApplications([old, recent], noFilters, "date-desc").map(
        ({ id }) => id,
      ),
    ).toEqual(["recent", "old"]);
    expect(
      filterAndSortApplications([old, recent], noFilters, "date-asc").map(
        ({ id }) => id,
      ),
    ).toEqual(["old", "recent"]);
    expect(
      filterAndSortApplications([old, recent], noFilters, "company-asc").map(
        ({ id }) => id,
      ),
    ).toEqual(["recent", "old"]);
    expect(
      filterAndSortApplications([old, recent], noFilters, "company-desc").map(
        ({ id }) => id,
      ),
    ).toEqual(["old", "recent"]);
  });

  it("records status changes without changing the creation timestamp", () => {
    const original = makeApplication();
    const updated = updateApplication(
      original,
      { ...createEmptyDraft(), companyName: "Acme", jobTitle: "QA Engineer", status: "Screening" },
      new Date("2026-01-02T10:00:00.000Z"),
    );

    expect(updated.createdAt).toBe(original.createdAt);
    expect(updated.updatedAt).toBe("2026-01-02T10:00:00.000Z");
    expect(updated.statusHistory).toHaveLength(2);
    expect(updated.statusHistory[1]).toEqual({
      from: "Applied",
      to: "Screening",
      changedAt: "2026-01-02T10:00:00.000Z",
    });
  });

  it("validates required fields and optional URL/email inputs", () => {
    const empty = createEmptyDraft();
    expect(validateApplicationDraft(empty)).toMatchObject({
      companyName: "Company name is required.",
      jobTitle: "Job title is required.",
    });

    const invalid = {
      ...empty,
      companyName: "Acme",
      jobTitle: "QA Engineer",
      dateApplied: "2026-02-31",
      jobUrl: "not-a-url",
      recruiterEmail: "not-an-email",
    };
    expect(validateApplicationDraft(invalid)).toMatchObject({
      dateApplied: "Enter a valid application date.",
      jobUrl: "Enter a valid URL, including https://.",
      recruiterEmail: "Enter a valid email address.",
    });
  });
});

describe("application persistence", () => {
  it("round-trips saved applications through versioned browser storage", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const applications = [makeApplication()];

    saveApplications(applications, storage);

    expect(loadApplications(storage)).toEqual(applications);
  });

  it("rejects malformed saved data rather than silently replacing it", () => {
    const storage = {
      getItem: () => "{broken",
      setItem: () => undefined,
    };

    expect(() => loadApplications(storage)).toThrow(
      "Saved application data is unreadable. It has not been overwritten.",
    );
  });
});
