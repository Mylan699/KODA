import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useCreateFocusSession, useProfile } from '@/hooks/useData';
import { useTimerStore, useTimeRemaining } from '@/hooks/useTimerStore';

export function CircularTimer() {
  const { data: profile } = useProfile();
  const createSession = useCreateFocusSession();
  
  const {
    mode,
    isRunning,
    sessionStartTime,
    taskId,
    focusDuration,
    breakDuration,
    setDurations,
    start,
    pause,
    reset,
    markCompleted,
  } = useTimerStore();

  const timeRemaining = useTimeRemaining();

  // Sync profile durations with store
  useEffect(() => {
    const focus = (profile?.pomodoro_length || 25) * 60;
    const breakTime = (profile?.break_length || 5) * 60;
    setDurations(focus, breakTime);
  }, [profile?.pomodoro_length, profile?.break_length, setDurations]);

  // Handle session completion
  useEffect(() => {
    if (timeRemaining === 0 && isRunning) {
      const result = markCompleted();
      if (result) {
        // Save session to database
        createSession.mutate({
          type: result.mode,
          duration_seconds: result.duration,
          task_id: taskId || undefined,
          start_at: new Date(result.sessionStartTime).toISOString(),
          end_at: new Date().toISOString(),
        });

        if (result.mode === 'focus') {
          toast.success('Focus session complete! 🎉');
        } else {
          toast.success('Break over!');
        }
      }
    }
  }, [timeRemaining, isRunning, markCompleted, createSession, taskId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggle = useCallback(() => {
    if (!isRunning) {
      start();
    } else {
      pause();
      // Save partial session if > 1 minute
      if (sessionStartTime) {
        const elapsedSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
        if (elapsedSeconds > 60) {
          createSession.mutate({
            type: mode,
            duration_seconds: elapsedSeconds,
            task_id: taskId || undefined,
            start_at: new Date(sessionStartTime).toISOString(),
            end_at: new Date().toISOString(),
          });
        }
      }
    }
  }, [isRunning, mode, start, pause, sessionStartTime, taskId, createSession]);

  const handleReset = useCallback(() => {
    reset();
  }, [reset]);

  // Expose start function for external use
  useEffect(() => {
    (window as any).focusFlow = {
      startSession: (taskTitle: string, duration: number, taskIdParam?: string) => {
        setDurations(duration, breakDuration);
        start(taskIdParam);
        toast.info('Focus session started', { description: taskTitle });
      },
    };
  }, [breakDuration, setDurations, start]);

  const progress = mode === 'focus'
    ? ((focusDuration - timeRemaining) / focusDuration) * 100
    : ((breakDuration - timeRemaining) / breakDuration) * 100;

  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      {/* Circular timer */}
      <div className="relative w-44 h-44 mb-4">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            className="stroke-surface-dark-muted/30"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <motion.circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            className="stroke-primary"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5 }}
          />
        </svg>

        {/* Time display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.span
              key={timeRemaining}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="text-3xl font-bold font-mono text-surface-dark-foreground"
            >
              {formatTime(timeRemaining)}
            </motion.span>
          </AnimatePresence>
          <span className="text-xs text-surface-dark-muted mt-1 uppercase tracking-wider">
            {mode === 'focus' ? 'Focus' : 'Break'}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleReset}
          className="h-10 w-10 rounded-full text-surface-dark-muted hover:text-surface-dark-foreground hover:bg-surface-dark-muted/20"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>

        <Button
          size="lg"
          onClick={handleToggle}
          className={cn(
            'h-14 w-14 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground transition-transform duration-200 hover:scale-105 active:scale-95',
            isRunning && 'animate-timer-pulse'
          )}
        >
          {isRunning ? (
            <Pause className="h-6 w-6" />
          ) : (
            <Play className="h-6 w-6 ml-0.5" />
          )}
        </Button>

        <div className="w-10" />
      </div>
    </div>
  );
}
