import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface TaskTag {
  id: string;
  task_id: string;
  tag_id: string;
  tag?: Tag;
}

// Fetch all tags for the current user
export function useTags() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['tags', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      // Use type assertion since tags table was added via migration
      const { data, error } = await (supabase as any)
        .from('tags')
        .select('*')
        .order('name', { ascending: true });
      
      if (error) throw error;
      return (data || []) as Tag[];
    },
    enabled: !!user,
  });
}

// Create a new tag
export function useCreateTag() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: { name: string; color: string }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data: tag, error } = await (supabase as any)
        .from('tags')
        .insert({ ...data, user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      return tag as Tag;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      toast.success('Tag créé');
    },
    onError: (error: any) => {
      if (error.code === '23505') {
        toast.error('Un tag avec ce nom existe déjà');
      } else {
        toast.error('Erreur: ' + error.message);
      }
    },
  });
}

// Update an existing tag
export function useUpdateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; name?: string; color?: string }) => {
      const { data: tag, error } = await (supabase as any)
        .from('tags')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return tag as Tag;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Tag mis à jour');
    },
    onError: (error: any) => {
      if (error.code === '23505') {
        toast.error('Un tag avec ce nom existe déjà');
      } else {
        toast.error('Erreur: ' + error.message);
      }
    },
  });
}

// Delete a tag
export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from('tags')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Tag supprimé');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
}

// Get all task-tag mappings for the current user (for filtering)
export function useAllTaskTags() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['all-task-tags', user?.id],
    queryFn: async () => {
      if (!user) return {};
      
      const { data, error } = await (supabase as any)
        .from('task_tags')
        .select('task_id, tag_id');
      
      if (error) throw error;
      
      // Create a map of task_id -> array of tag_ids
      const taskTagsMap: Record<string, string[]> = {};
      (data || []).forEach((tt: { task_id: string; tag_id: string }) => {
        if (!taskTagsMap[tt.task_id]) {
          taskTagsMap[tt.task_id] = [];
        }
        taskTagsMap[tt.task_id].push(tt.tag_id);
      });
      
      return taskTagsMap;
    },
    enabled: !!user,
  });
}

// Get tags for a specific task
export function useTaskTags(taskId: string) {
  return useQuery({
    queryKey: ['task-tags', taskId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('task_tags')
        .select(`
          *,
          tag:tags(*)
        `)
        .eq('task_id', taskId);
      
      if (error) throw error;
      return (data || []).map((tt: any) => tt.tag).filter(Boolean) as Tag[];
    },
    enabled: !!taskId,
  });
}

// Add a tag to a task
export function useAddTagToTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, tagId }: { taskId: string; tagId: string }) => {
      const { data, error } = await (supabase as any)
        .from('task_tags')
        .insert({ task_id: taskId, tag_id: tagId })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['task-tags', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error: any) => {
      if (error.code !== '23505') { // Ignore duplicate errors
        toast.error('Erreur: ' + error.message);
      }
    },
  });
}

// Remove a tag from a task
export function useRemoveTagFromTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, tagId }: { taskId: string; tagId: string }) => {
      const { error } = await (supabase as any)
        .from('task_tags')
        .delete()
        .eq('task_id', taskId)
        .eq('tag_id', tagId);
      
      if (error) throw error;
    },
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['task-tags', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
}

// Set all tags for a task (replace existing)
export function useSetTaskTags() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, tagIds }: { taskId: string; tagIds: string[] }) => {
      // First, delete all existing tags for this task
      const { error: deleteError } = await (supabase as any)
        .from('task_tags')
        .delete()
        .eq('task_id', taskId);
      
      if (deleteError) throw deleteError;

      // Then, insert the new tags
      if (tagIds.length > 0) {
        const { error: insertError } = await (supabase as any)
          .from('task_tags')
          .insert(tagIds.map(tagId => ({ task_id: taskId, tag_id: tagId })));
        
        if (insertError) throw insertError;
      }
    },
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['task-tags', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
}
