import { describe, expect, it } from "vitest";
import {
  completeCandidateTask,
  createCandidateTask,
  getReminderDateLabel,
  isValidReminderDate,
} from "./reminders";
import { loadCandidateTasks, saveCandidateTasks } from "../data/storage";

describe("candidate reminders", () => {
  it("labels upcoming, due-today, and overdue reminders by calendar day", () => {
    expect(getReminderDateLabel("2026-12-07", "2026-12-05")).toBe(
      "Due in 2 days",
    );
    expect(getReminderDateLabel("2026-12-05", "2026-12-05")).toBe("Due today");
    expect(getReminderDateLabel("2026-12-04", "2026-12-05")).toBe(
      "Overdue by 1 day",
    );
  });

  it("validates calendar dates and creates completable candidate tasks", () => {
    expect(isValidReminderDate("2026-02-28")).toBe(true);
    expect(isValidReminderDate("2026-02-30")).toBe(false);

    const task = createCandidateTask(
      { title: " Email HR ", dueDate: "2026-12-05", applicationId: "app-1" },
      new Date("2026-12-05T10:00:00.000Z"),
      "task-1",
    );
    expect(task.title).toBe("Email HR");
    expect(task.applicationId).toBe("app-1");
    expect(
      completeCandidateTask(task, new Date("2026-12-05T11:00:00.000Z"))
        .completedAt,
    ).toBe("2026-12-05T11:00:00.000Z");
  });

  it("persists candidate tasks in versioned browser storage", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const tasks = [
      createCandidateTask(
        { title: "Email HR", dueDate: "2026-12-05", applicationId: "" },
        new Date("2026-12-05T10:00:00.000Z"),
        "task-1",
      ),
    ];

    saveCandidateTasks(tasks, storage);

    expect(loadCandidateTasks(storage)).toEqual(tasks);
  });
});
