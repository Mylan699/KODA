import { Task, Project, WeeklyData, HeatmapData, FocusSession } from '@/types';

export const projects: Project[] = [
  { id: '1', name: 'FocusFlow', color: '#6366f1' },
  { id: '2', name: 'Marketing', color: '#f59e0b' },
  { id: '3', name: 'Personal', color: '#10b981' },
];

export const tasks: Task[] = [
  {
    id: '1',
    title: 'Design new dashboard layout',
    description: 'Create wireframes and high-fidelity mockups for the analytics dashboard',
    status: 'todo',
    priority: 'high',
    projectId: '1',
    project: projects[0],
    estimateMinutes: 120,
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    title: 'Implement user authentication',
    description: 'Set up OAuth with Google and GitHub providers',
    status: 'todo',
    priority: 'high',
    projectId: '1',
    project: projects[0],
    estimateMinutes: 180,
    createdAt: new Date('2024-01-14'),
  },
  {
    id: '3',
    title: 'Write blog post about productivity',
    description: 'Share tips on deep work and focus strategies',
    status: 'in-progress',
    priority: 'medium',
    projectId: '2',
    project: projects[1],
    estimateMinutes: 90,
    createdAt: new Date('2024-01-13'),
  },
  {
    id: '4',
    title: 'Review pull requests',
    description: 'Check and merge pending PRs from the team',
    status: 'in-progress',
    priority: 'medium',
    projectId: '1',
    project: projects[0],
    estimateMinutes: 45,
    createdAt: new Date('2024-01-12'),
  },
  {
    id: '5',
    title: 'Update documentation',
    description: 'Add API documentation for new endpoints',
    status: 'done',
    priority: 'low',
    projectId: '1',
    project: projects[0],
    estimateMinutes: 60,
    createdAt: new Date('2024-01-11'),
  },
  {
    id: '6',
    title: 'Weekly team sync',
    description: 'Discuss progress and blockers',
    status: 'done',
    priority: 'medium',
    projectId: '1',
    project: projects[0],
    estimateMinutes: 30,
    createdAt: new Date('2024-01-10'),
  },
];

export const weeklyData: WeeklyData[] = [
  { day: 'Mon', focusHours: 5.2, distractionHours: 1.8 },
  { day: 'Tue', focusHours: 6.1, distractionHours: 1.2 },
  { day: 'Wed', focusHours: 4.5, distractionHours: 2.1 },
  { day: 'Thu', focusHours: 7.0, distractionHours: 0.8 },
  { day: 'Fri', focusHours: 5.8, distractionHours: 1.5 },
  { day: 'Sat', focusHours: 2.0, distractionHours: 0.5 },
  { day: 'Sun', focusHours: 1.5, distractionHours: 0.2 },
];

// Generate heatmap data for the past year
export const generateHeatmapData = (): HeatmapData[] => {
  const data: HeatmapData[] = [];
  const today = new Date();
  
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate random intensity (0-4) with some patterns
    const dayOfWeek = date.getDay();
    let baseValue = dayOfWeek === 0 || dayOfWeek === 6 ? 1 : 3;
    const randomVariation = Math.floor(Math.random() * 3) - 1;
    const value = Math.max(0, Math.min(4, baseValue + randomVariation));
    
    data.push({
      date: date.toISOString().split('T')[0],
      value,
    });
  }
  
  return data;
};

export const heatmapData = generateHeatmapData();

export const recentSessions: FocusSession[] = [
  {
    id: '1',
    taskId: '3',
    startAt: new Date(Date.now() - 3600000),
    endAt: new Date(Date.now() - 2100000),
    type: 'focus',
    duration: 1500,
  },
  {
    id: '2',
    taskId: '4',
    startAt: new Date(Date.now() - 7200000),
    endAt: new Date(Date.now() - 5700000),
    type: 'focus',
    duration: 1500,
  },
];

export const todayStats = {
  focusTime: 234, // minutes
  tasksCompleted: 4,
  currentStreak: 7, // days
};
