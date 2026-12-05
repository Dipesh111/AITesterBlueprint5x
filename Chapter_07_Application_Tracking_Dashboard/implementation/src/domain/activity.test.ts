import { describe, expect, it } from "vitest";
import {
  createApplication,
  createEmptyDraft,
  type JobApplication,
} from "./application";
import { getApplicationActivity } from "./activity";

function makeApplication(dateApplied: string, id: string): JobApplication {
  return createApplication(
    {
      ...createEmptyDraft(new Date("2026-12-05T12:00:00")),
      companyName: "Example",
      jobTitle: "Engineer",
      dateApplied,
    },
    new Date("2026-12-05T12:00:00"),
    id,
  );
}

describe("application activity", () => {
  it("groups applications into the latest seven calendar days", () => {
    const applications = [
      makeApplication("2026-11-28", "outside"),
      makeApplication("2026-11-29", "first-day"),
      makeApplication("2026-11-30", "second-day"),
      makeApplication("2026-12-05", "today"),
    ];

    const buckets = getApplicationActivity(
      applications,
      "daily",
      "2026-12-05",
    );

    expect(buckets).toHaveLength(7);
    expect(buckets[0]).toMatchObject({
      startDate: "2026-11-29",
      endDate: "2026-11-29",
      count: 1,
    });
    expect(buckets[1].count).toBe(1);
    expect(buckets[6]).toMatchObject({
      startDate: "2026-12-05",
      endDate: "2026-12-05",
      count: 1,
    });
  });

  it("groups applications into the latest eight Monday-based weeks", () => {
    const applications = [
      makeApplication("2026-10-11", "outside"),
      makeApplication("2026-10-12", "oldest-week"),
      makeApplication("2026-11-29", "previous-week"),
      makeApplication("2026-11-30", "current-week-start"),
      makeApplication("2026-12-05", "current-week"),
    ];

    const buckets = getApplicationActivity(
      applications,
      "weekly",
      "2026-12-05",
    );

    expect(buckets).toHaveLength(8);
    expect(buckets[0]).toMatchObject({
      startDate: "2026-10-12",
      endDate: "2026-10-18",
      count: 1,
    });
    expect(buckets[6].count).toBe(1);
    expect(buckets[7]).toMatchObject({
      startDate: "2026-11-30",
      endDate: "2026-12-06",
      count: 2,
    });
  });

  it("groups applications into the latest six months and retains empty periods", () => {
    const applications = [
      makeApplication("2026-06-30", "outside"),
      makeApplication("2026-07-01", "july"),
      makeApplication("2026-12-05", "december-1"),
      makeApplication("2026-12-05", "december-2"),
    ];

    const buckets = getApplicationActivity(
      applications,
      "monthly",
      "2026-12-05",
    );

    expect(buckets).toHaveLength(6);
    expect(buckets[0]).toMatchObject({
      startDate: "2026-07-01",
      endDate: "2026-07-31",
      count: 1,
    });
    expect(buckets[1].count).toBe(0);
    expect(buckets[5]).toMatchObject({
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      count: 2,
    });
  });
});
