export type GoalRecord = {
  id: string;
  name: string;
  goal_title: string;
  goal_days: number;
  current_day: number;
  last_claim_date: string | null;
};

export type TaskRecord = {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  date?: string;
};

export function hydrateDB(): { user: GoalRecord; tasks: TaskRecord[] };
export function getGoal(): GoalRecord;
export function getTasks(): TaskRecord[];
export function registerUser(name: string, email?: string, password?: string): GoalRecord;
export function loginUser(email?: string, password?: string): GoalRecord;
export function claimCoin(): GoalRecord & { claimed: boolean };
export function addTask(task: Partial<TaskRecord>): TaskRecord | null;
export function deleteTask(id: string): TaskRecord[];
export function toggleTask(id: string): TaskRecord[];
export function updateGoal(name: string, goal_title: string, days: number): GoalRecord;
