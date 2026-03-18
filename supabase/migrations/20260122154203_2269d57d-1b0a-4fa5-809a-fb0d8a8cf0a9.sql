-- Change due_date from date to timestamp to include time
ALTER TABLE public.tasks 
ALTER COLUMN due_date TYPE timestamp with time zone 
USING due_date::timestamp with time zone;