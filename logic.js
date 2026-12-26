export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key, amount) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function weekKeys(key) {
  const date = parseDateKey(key);
  const mondayOffset = (date.getDay() + 6) % 7;
  const monday = addDays(key, -mondayOffset);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

export function habitStreak(completedDates, todayKey) {
  const completed = new Set(completedDates);
  let cursor = completed.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let streak = 0;

  while (completed.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function moveUnfinishedTasks(tasks, fromKey, toKey) {
  return tasks.map((task) =>
    task.date === fromKey && !task.done ? { ...task, date: toKey } : task,
  );
}

export function goalProgress(goal) {
  if (!goal.target || goal.target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((goal.current / goal.target) * 100)));
}

export function createId(prefix = "item") {
  const random =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}
