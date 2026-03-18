import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  estimate_minutes: number;
  position: number;
  due_date: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  project?: Project | null;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  task_id: string | null;
  start_at: string;
  end_at: string | null;
  type: 'focus' | 'break';
  duration_seconds: number;
  created_at: string;
}

// Projects hooks
export function useProjects() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['projects', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Project[];
    },
    enabled: !!user,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: { name: string; color: string }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data: project, error } = await supabase
        .from('projects')
        .insert({ ...data, user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      return project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Projet créé');
    },
    onError: (error) => {
      toast.error('Erreur lors de la création: ' + error.message);
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; name?: string; color?: string }) => {
      const { data: project, error } = await supabase
        .from('projects')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Projet mis à jour');
    },
    onError: (error) => {
      toast.error('Erreur lors de la mise à jour: ' + error.message);
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Projet supprimé');
    },
    onError: (error) => {
      toast.error('Erreur lors de la suppression: ' + error.message);
    },
  });
}

// Tasks hooks
export function useTasks(options?: { includeArchived?: boolean }) {
  const { user } = useAuth();
  const includeArchived = options?.includeArchived ?? false;
  
  return useQuery({
    queryKey: ['tasks', user?.id, includeArchived],
    queryFn: async () => {
      if (!user) return [];
      
      // Build query - note: is_archived column added via migration
      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          project:projects(*)
        `)
        .order('position', { ascending: true });
      
      if (error) throw error;
      
      // Filter archived tasks client-side since types may not be updated yet
      const tasksWithArchived = (data as any[]).map(task => ({
        ...task,
        is_archived: task.is_archived ?? false,
      })) as Task[];
      
      if (!includeArchived) {
        return tasksWithArchived.filter(task => !task.is_archived);
      }
      
      return tasksWithArchived;
    },
    enabled: !!user,
  });
}

export function useArchiveTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_archived }: { id: string; is_archived: boolean }) => {
      // Use type assertion since is_archived column was added via migration
      const { data: task, error } = await supabase
        .from('tasks')
        .update({ is_archived } as any)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return task;
    },
    onSuccess: (_, { is_archived }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success(is_archived ? 'Tâche archivée' : 'Tâche restaurée');
    },
    onError: (error) => {
      toast.error('Erreur: ' + error.message);
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      project_id?: string;
      estimate_minutes?: number;
      position?: number;
      due_date?: string | null;
    }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data: task, error } = await supabase
        .from('tasks')
        .insert({ ...data, user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created');
    },
    onError: (error) => {
      toast.error('Failed to create task: ' + error.message);
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Task> & { id: string }) => {
      const { data: task, error } = await supabase
        .from('tasks')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error) => {
      toast.error('Failed to update task: ' + error.message);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task deleted');
    },
    onError: (error) => {
      toast.error('Failed to delete task: ' + error.message);
    },
  });
}

// Focus sessions hooks
export function useFocusSessions(limit = 10) {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['focus-sessions', user?.id, limit],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('*')
        .order('start_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as FocusSession[];
    },
    enabled: !!user,
  });
}

export function useTodayStats() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['today-stats', user?.id],
    queryFn: async () => {
      if (!user) return { focusMinutes: 0, tasksCompleted: 0 };
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // Get today's focus sessions
      const { data: sessions, error: sessionsError } = await supabase
        .from('focus_sessions')
        .select('duration_seconds')
        .eq('type', 'focus')
        .gte('start_at', today.toISOString());
      
      if (sessionsError) throw sessionsError;
      
      // Get tasks completed today
      const { data: completedTasks, error: tasksError } = await supabase
        .from('tasks')
        .select('id')
        .eq('status', 'done')
        .gte('updated_at', today.toISOString());
      
      if (tasksError) throw tasksError;
      
      const totalSeconds = sessions?.reduce((acc, s) => acc + (s.duration_seconds || 0), 0) || 0;
      
      return {
        focusMinutes: Math.floor(totalSeconds / 60),
        tasksCompleted: completedTasks?.length || 0,
      };
    },
    enabled: !!user,
  });
}

export function useCreateFocusSession() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      task_id?: string;
      type: 'focus' | 'break';
      duration_seconds: number;
      start_at?: string;
      end_at?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data: session, error } = await supabase
        .from('focus_sessions')
        .insert({
          ...data,
          user_id: user.id,
          start_at: data.start_at || new Date().toISOString(),
          end_at: data.end_at || new Date().toISOString(),
        })
        .select()
        .single();
      
      if (error) throw error;
      return session;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['focus-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['today-stats'] });
      toast.success('Focus session saved!');
    },
    onError: (error) => {
      toast.error('Failed to save session: ' + error.message);
    },
  });
}

// Profile hooks
export function useProfile() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      display_name?: string | null;
      first_name?: string | null;
      last_name?: string | null;
      phone?: string | null;
      avatar_url?: string | null;
      profession?: string | null;
      daily_focus_goal?: number;
      pomodoro_length?: number;
      break_length?: number;
      work_hours_start?: string;
      work_hours_end?: string;
      timezone?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data: profile, error } = await supabase
        .from('profiles')
        .update(data)
        .eq('user_id', user.id)
        .select()
        .single();
      
      if (error) throw error;
      return profile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Settings saved');
    },
    onError: (error) => {
      toast.error('Failed to save settings: ' + error.message);
    },
  });
}
