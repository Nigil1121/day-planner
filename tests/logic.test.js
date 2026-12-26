import assert from "node:assert/strict";
import test from "node:test";

import {
  addDays,
  goalProgress,
  habitStreak,
  moveUnfinishedTasks,
  weekKeys,
} from "../logic.js";

test("addDays crosses month and year boundaries", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});

test("weekKeys returns Monday through Sunday", () => {
  assert.deepEqual(weekKeys("2026-12-26"), [
    "2026-12-21",
    "2026-12-22",
    "2026-12-23",
    "2026-12-24",
    "2026-12-25",
    "2026-12-26",
    "2026-12-27",
  ]);
});

test("habitStreak counts today or yesterday as the current streak", () => {
  const dates = ["2026-12-23", "2026-12-24", "2026-12-25"];
  assert.equal(habitStreak(dates, "2026-12-26"), 3);
  assert.equal(habitStreak([...dates, "2026-12-26"], "2026-12-26"), 4);
  assert.equal(habitStreak(dates, "2026-12-28"), 0);
});

test("moveUnfinishedTasks only moves open tasks from the selected day", () => {
  const tasks = [
    { id: "1", title: "Open", date: "2026-12-26", done: false },
    { id: "2", title: "Done", date: "2026-12-26", done: true },
    { id: "3", title: "Other day", date: "2026-12-27", done: false },
  ];

  assert.deepEqual(moveUnfinishedTasks(tasks, "2026-12-26", "2026-12-27"), [
    { id: "1", title: "Open", date: "2026-12-27", done: false },
    { id: "2", title: "Done", date: "2026-12-26", done: true },
    { id: "3", title: "Other day", date: "2026-12-27", done: false },
  ]);
});

test("goalProgress is clamped between 0 and 100", () => {
  assert.equal(goalProgress({ current: 3, target: 10 }), 30);
  assert.equal(goalProgress({ current: 15, target: 10 }), 100);
  assert.equal(goalProgress({ current: 3, target: 0 }), 0);
});
