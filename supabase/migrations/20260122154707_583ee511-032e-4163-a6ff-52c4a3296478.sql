-- Add notification preferences to profiles
ALTER TABLE public.profiles
ADD COLUMN notification_delay_hours integer NOT NULL DEFAULT 24,
ADD COLUMN notification_sound_enabled boolean NOT NULL DEFAULT true;