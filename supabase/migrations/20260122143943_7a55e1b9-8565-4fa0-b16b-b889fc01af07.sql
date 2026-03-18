-- Add profession/role field to profiles table
ALTER TABLE public.profiles 
ADD COLUMN profession text DEFAULT NULL;