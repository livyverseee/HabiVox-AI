const STORAGE_KEY = "habivox_fake_db_v1";

const defaultDB = {
  user: {
    id: "demo-user",
    name: "Adventurer",
    goal_title: "",
    goal_days: 21,
    current_day: 0,
    last_claim_date: null
  },
  tasks: [
    { id: "task-1", title: "Complete Daily Meditation", time: "10:00 AM", completed: false, date: new Date().toISOString().split("T")[0] },
    { id: "task-2", title: "Review Project Goals", time: "11:30 AM", completed: true, date: new Date().toISOString().split("T")[0] },
    { id: "task-3", title: "Deep Work Session", time: "2:00 PM", completed: false, date: new Date().toISOString().split("T")[0] }
  ]
};

const mergeWithDefaults = (raw) => {
  if (!raw || typeof raw !== "object") return structuredClone(defaultDB);

  return {
    user: {
      ...defaultDB.user,
      ...(raw.user && typeof raw.user === "object" ? raw.user : {})
    },
    tasks: Array.isArray(raw.tasks) ? raw.tasks : []
  };
};

export const fakeDB = mergeWithDefaults(defaultDB);

export const fakeDBStorageKey = STORAGE_KEY;
export const fakeDBDefaults = defaultDB;
export const mergeFakeDBWithDefaults = mergeWithDefaults;
