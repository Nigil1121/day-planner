import {
  addDays,
  createId,
  goalProgress,
  habitStreak,
  moveUnfinishedTasks,
  parseDateKey,
  toDateKey,
  weekKeys,
} from "./logic.js";

const STORAGE_KEY = "open-source-day-planner:v1";
const THEME_KEY = "open-source-day-planner:theme";

const starterHabits = ["Train", "Read 10 minutes", "Drink water", "Sleep by 11"].map(
  (name) => ({ id: createId("habit"), name, completedDates: [] }),
);

const defaultState = {
  tasks: [],
  habits: starterHabits,
  goals: [],
  journal: {},
};

let selectedDate = toDateKey(new Date());
let state = loadState();

const elements = {
  todayLabel: document.querySelector("#todayLabel"),
  greeting: document.querySelector("#greeting"),
  summary: document.querySelector("#summary"),
  datePicker: document.querySelector("#datePicker"),
  weekView: document.querySelector("#weekView"),
  taskForm: document.querySelector("#taskForm"),
  taskInput: document.querySelector("#taskInput"),
  taskList: document.querySelector("#taskList"),
  emptyTasks: document.querySelector("#emptyTasks"),
  habitForm: document.querySelector("#habitForm"),
  habitInput: document.querySelector("#habitInput"),
  habitList: document.querySelector("#habitList"),
  emptyHabits: document.querySelector("#emptyHabits"),
  goalForm: document.querySelector("#goalForm"),
  goalInput: document.querySelector("#goalInput"),
  goalTarget: document.querySelector("#goalTarget"),
  goalList: document.querySelector("#goalList"),
  emptyGoals: document.querySelector("#emptyGoals"),
  journalInput: document.querySelector("#journalInput"),
  journalStatus: document.querySelector("#journalStatus"),
  importInput: document.querySelector("#importInput"),
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== "object") return structuredClone(defaultState);

    return {
      tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
      habits: Array.isArray(saved.habits) ? saved.habits : [],
      goals: Array.isArray(saved.goals) ? saved.goals : [],
      journal:
        saved.journal && typeof saved.journal === "object" ? saved.journal : {},
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatDate(key, options = {}) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    ...options,
  }).format(parseDateKey(key));
}

function makeButton(label, ariaLabel, onClick, className = "icon-button") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-label", ariaLabel);
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
}

function renderHeader() {
  const today = toDateKey(new Date());
  const tasks = state.tasks.filter((task) => task.date === selectedDate);
  const doneTasks = tasks.filter((task) => task.done).length;
  const doneHabits = state.habits.filter((habit) =>
    habit.completedDates.includes(selectedDate),
  ).length;

  elements.todayLabel.textContent = formatDate(selectedDate);
  elements.greeting.textContent =
    selectedDate === today ? "Plan today, calmly." : "Plan this day, calmly.";
  elements.summary.textContent = `${doneTasks} of ${tasks.length} tasks done · ${doneHabits} of ${state.habits.length} habits done`;
  elements.datePicker.value = selectedDate;
}

function renderWeek() {
  elements.weekView.replaceChildren();

  for (const key of weekKeys(selectedDate)) {
    const tasks = state.tasks.filter((task) => task.date === key);
    const done = tasks.filter((task) => task.done).length;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `day-button${key === selectedDate ? " selected" : ""}`;
    button.setAttribute("aria-label", `Open ${formatDate(key)}`);

    const day = document.createElement("strong");
    day.textContent = formatDate(key, { weekday: "short", month: undefined, year: undefined });
    const date = document.createElement("span");
    date.textContent = formatDate(key, { weekday: undefined, year: undefined });
    const count = document.createElement("span");
    count.textContent = tasks.length ? `${done}/${tasks.length} tasks` : "No tasks";

    button.append(day, date, count);
    button.addEventListener("click", () => {
      selectedDate = key;
      render();
    });
    elements.weekView.append(button);
  }
}

function renderTasks() {
  const tasks = state.tasks.filter((task) => task.date === selectedDate);
  elements.taskList.replaceChildren();
  elements.emptyTasks.hidden = tasks.length > 0;

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = `item${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.title} ${task.done ? "not done" : "done"}`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveState();
      render();
    });

    const main = document.createElement("div");
    main.className = "item-main";
    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = task.title;
    main.append(title);

    const remove = makeButton("Delete", `Delete ${task.title}`, () => {
      state.tasks = state.tasks.filter((candidate) => candidate.id !== task.id);
      saveState();
      render();
    }, "icon-button delete-button");

    item.append(checkbox, main, remove);
    elements.taskList.append(item);
  }
}

function renderHabits() {
  elements.habitList.replaceChildren();
  elements.emptyHabits.hidden = state.habits.length > 0;

  for (const habit of state.habits) {
    const done = habit.completedDates.includes(selectedDate);
    const item = document.createElement("li");
    item.className = `item${done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = done;
    checkbox.setAttribute("aria-label", `Mark ${habit.name} ${done ? "not done" : "done"}`);
    checkbox.addEventListener("change", () => {
      habit.completedDates = checkbox.checked
        ? [...new Set([...habit.completedDates, selectedDate])]
        : habit.completedDates.filter((date) => date !== selectedDate);
      saveState();
      render();
    });

    const main = document.createElement("div");
    main.className = "item-main";
    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = habit.name;
    const meta = document.createElement("span");
    meta.className = "item-meta";
    const streak = habitStreak(habit.completedDates, toDateKey(new Date()));
    meta.textContent = `${streak} day streak`;
    main.append(title, meta);

    const remove = makeButton("Delete", `Delete ${habit.name}`, () => {
      state.habits = state.habits.filter((candidate) => candidate.id !== habit.id);
      saveState();
      render();
    }, "icon-button delete-button");

    item.append(checkbox, main, remove);
    elements.habitList.append(item);
  }
}

function renderGoals() {
  elements.goalList.replaceChildren();
  elements.emptyGoals.hidden = state.goals.length > 0;

  for (const goal of state.goals) {
    const item = document.createElement("li");
    item.className = "item";

    const main = document.createElement("div");
    main.className = "item-main";
    const title = document.createElement("span");
    title.className = "item-title";
    title.textContent = goal.name;
    const meta = document.createElement("span");
    meta.className = "item-meta";
    meta.textContent = `${goal.current} of ${goal.target} · ${goalProgress(goal)}%`;

    const progress = document.createElement("div");
    progress.className = "progress";
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", String(goalProgress(goal)));
    const bar = document.createElement("div");
    bar.className = "progress-bar";
    bar.style.width = `${goalProgress(goal)}%`;
    progress.append(bar);
    main.append(title, meta, progress);

    const controls = document.createElement("div");
    controls.className = "goal-controls";
    controls.append(
      makeButton("−", `Decrease ${goal.name}`, () => {
        goal.current = Math.max(0, goal.current - 1);
        saveState();
        render();
      }),
      makeButton("+", `Increase ${goal.name}`, () => {
        goal.current = Math.min(goal.target, goal.current + 1);
        saveState();
        render();
      }),
      makeButton("Delete", `Delete ${goal.name}`, () => {
        state.goals = state.goals.filter((candidate) => candidate.id !== goal.id);
        saveState();
        render();
      }, "icon-button delete-button"),
    );

    item.append(main, controls);
    elements.goalList.append(item);
  }
}

function renderJournal() {
  elements.journalInput.value = state.journal[selectedDate] ?? "";
  elements.journalStatus.textContent = "Saved on this device";
}

function render() {
  renderHeader();
  renderWeek();
  renderTasks();
  renderHabits();
  renderGoals();
  renderJournal();
}

elements.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = elements.taskInput.value.trim();
  if (!title) return;
  state.tasks.push({ id: createId("task"), title, date: selectedDate, done: false });
  elements.taskInput.value = "";
  saveState();
  render();
});

elements.habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = elements.habitInput.value.trim();
  if (!name) return;
  state.habits.push({ id: createId("habit"), name, completedDates: [] });
  elements.habitInput.value = "";
  saveState();
  render();
});

elements.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = elements.goalInput.value.trim();
  const target = Number(elements.goalTarget.value);
  if (!name || !Number.isFinite(target) || target < 1) return;
  state.goals.push({ id: createId("goal"), name, target, current: 0 });
  elements.goalInput.value = "";
  elements.goalTarget.value = "10";
  saveState();
  render();
});

let journalTimer;
elements.journalInput.addEventListener("input", () => {
  elements.journalStatus.textContent = "Saving…";
  clearTimeout(journalTimer);
  journalTimer = setTimeout(() => {
    const value = elements.journalInput.value;
    if (value.trim()) state.journal[selectedDate] = value;
    else delete state.journal[selectedDate];
    saveState();
    elements.journalStatus.textContent = "Saved on this device";
  }, 300);
});

document.querySelector("#previousDay").addEventListener("click", () => {
  selectedDate = addDays(selectedDate, -1);
  render();
});

document.querySelector("#nextDay").addEventListener("click", () => {
  selectedDate = addDays(selectedDate, 1);
  render();
});

document.querySelector("#todayButton").addEventListener("click", () => {
  selectedDate = toDateKey(new Date());
  render();
});

elements.datePicker.addEventListener("change", () => {
  if (!elements.datePicker.value) return;
  selectedDate = elements.datePicker.value;
  render();
});

document.querySelector("#moveUnfinished").addEventListener("click", () => {
  state.tasks = moveUnfinishedTasks(state.tasks, selectedDate, addDays(selectedDate, 1));
  saveState();
  render();
});

document.querySelector("#exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `day-planner-${toDateKey(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

elements.importInput.addEventListener("change", async () => {
  const [file] = elements.importInput.files;
  if (!file) return;

  try {
    const imported = JSON.parse(await file.text());
    if (!imported || typeof imported !== "object") throw new Error("Invalid file");
    state = {
      tasks: Array.isArray(imported.tasks) ? imported.tasks : [],
      habits: Array.isArray(imported.habits) ? imported.habits : [],
      goals: Array.isArray(imported.goals) ? imported.goals : [],
      journal:
        imported.journal && typeof imported.journal === "object" ? imported.journal : {},
    };
    saveState();
    render();
  } catch {
    window.alert("That file could not be imported. Please choose a Day Planner JSON export.");
  } finally {
    elements.importInput.value = "";
  }
});

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
}

applyTheme(
  localStorage.getItem(THEME_KEY) ??
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
);

document.querySelector("#themeButton").addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

render();
