import { fakeDB, fakeDBDefaults, fakeDBStorageKey, mergeFakeDBWithDefaults } from "@/lib/fakeDB";

const isBrowser = () => typeof window !== "undefined";

const createTaskId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

const save = () => {
  if (!isBrowser()) return;
  window.localStorage.setItem(fakeDBStorageKey, JSON.stringify(fakeDB));
};

const load = () => {
  if (!isBrowser()) return getSnapshot();
  const raw = window.localStorage.getItem(fakeDBStorageKey);
  const parsed = raw ? mergeFakeDBWithDefaults(JSON.parse(raw)) : mergeFakeDBWithDefaults(fakeDBDefaults);

  fakeDB.user = parsed.user;
  fakeDB.tasks = parsed.tasks;
  save();
  return getSnapshot();
};

const getSnapshot = () => ({
  user: { ...fakeDB.user },
  tasks: fakeDB.tasks.map((task) => ({ ...task }))
});

const today = () => new Date().toISOString().split("T")[0];

export const hydrateDB = () => load();

export const getGoal = () => ({ ...fakeDB.user });

export const getTasks = () => fakeDB.tasks.map((task) => ({ ...task }));

export const registerUser = (name, email, password) => {
  fakeDB.user.name = name;
  save();
  return { ...fakeDB.user };
};

export const loginUser = (email, password) => {
  // Mock login, just return current user
  return { ...fakeDB.user };
};

export const claimCoin = () => {
  const currentDate = today();
  if (fakeDB.user.last_claim_date === currentDate) return { ...fakeDB.user, claimed: false };

  fakeDB.user.current_day += 1;
  fakeDB.user.last_claim_date = currentDate;
  save();
  return { ...fakeDB.user, claimed: true };
};

export const addTask = (task) => {
  const title = (task?.title || "").trim();
  if (!title) return null;

  const createdTask = {
    id: task?.id || createTaskId(),
    title,
    time: task?.time || "",
    completed: Boolean(task?.completed),
    date: task?.date || ""
  };
  fakeDB.tasks.push(createdTask);
  save();
  return { ...createdTask };
};

export const deleteTask = (id) => {
  fakeDB.tasks = fakeDB.tasks.filter((task) => task.id !== id);
  save();
  return getTasks();
};

export const toggleTask = (id) => {
  fakeDB.tasks = fakeDB.tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task));
  save();
  return getTasks();
};

export const updateGoal = (name, goal_title, days) => {
  fakeDB.user.name = name;
  fakeDB.user.goal_title = goal_title;
  fakeDB.user.goal_days = days;
  save();
  return { ...fakeDB.user };
};
