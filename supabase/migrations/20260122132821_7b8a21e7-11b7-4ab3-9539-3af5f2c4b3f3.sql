-- Add is_archived column to tasks table
ALTER TABLE public.tasks 
ADD COLUMN is_archived boolean NOT NULL DEFAULT false;

-- Create an index for better performance when filtering archived tasks
CREATE INDEX idx_tasks_is_archived ON public.tasks(is_archived);

-- Create a composite index for common query patterns
CREATE INDEX idx_tasks_user_archived ON public.tasks(user_id, is_archived);