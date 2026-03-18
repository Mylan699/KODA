export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TimerMode = 'pomodoro' | 'manual';
export type SessionType = 'focus' | 'break';

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  projectId?: string;
  project?: Project;
  estimateMinutes: number;
  createdAt: Date;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  startAt: Date;
  endAt?: Date;
  type: SessionType;
  duration: number; // in seconds
}

export interface DailyStats {
  date: string;
  focusMinutes: number;
  tasksCompleted: number;
}

export interface WeeklyData {
  day: string;
  focusHours: number;
  distractionHours: number;
}

export interface HeatmapData {
  date: string;
  value: number; // 0-4 intensity
}

export interface UserSettings {
  dailyFocusGoal: number; // in minutes
  workHoursStart: string;
  workHoursEnd: string;
  pomodoroLength: number; // in minutes
  breakLength: number; // in minutes
  timezone: string;
}
