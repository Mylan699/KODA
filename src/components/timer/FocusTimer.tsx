import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, Timer as TimerIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useCreateFocusSession, useProfile, useTodayStats } from '@/hooks/useData';
import { useTimerStore, useTimeRemaining } from '@/hooks/useTimerStore';
import { useNotifications } from '@/hooks/useNotifications';
import { playSessionCompleteSound } from '@/lib/sounds';
import { useLanguage } from '@/hooks/useLanguage';

type TimerMode = 'focus' | 'break';

interface FocusTimerProps {
  onSessionComplete?: (type: TimerMode, duration: number) => void;
}

export function FocusTimer({ onSessionComplete }: FocusTimerProps) {
  const { t } = useLanguage();
  const { data: profile } = useProfile();
  const { data: todayStats } = useTodayStats();
  const createSession = useCreateFocusSession();
  const { createNotification } = useNotifications();
  
  const soundEnabled = (profile as any)?.notification_sound_enabled ?? true;
  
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
    switchMode,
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
        onSessionComplete?.(result.mode, result.duration);
        
        // Play completion sound
        if (soundEnabled) {
          playSessionCompleteSound();
        }
        
        // Save session to database
        createSession.mutate({
          type: result.mode,
          duration_seconds: result.duration,
          task_id: taskId || undefined,
          start_at: new Date(result.sessionStartTime).toISOString(),
          end_at: new Date().toISOString(),
        });

        // Create in-app notification
        const durationMinutes = Math.round(result.duration / 60);
        if (result.mode === 'focus') {
          createNotification({
            type: 'session_complete',
            title: t('focus.focusCompleteTitle'),
            message: t('focus.focusCompleteMsg').replace('{minutes}', String(durationMinutes)),
            link: '/focus',
          });
          toast.success(t('focus.sessionCompleted'), {
            description: t('focus.breakTime'),
          });
        } else {
          createNotification({
            type: 'session_complete',
            title: t('focus.breakCompleteTitle'),
            message: t('focus.breakCompleteMsg').replace('{minutes}', String(durationMinutes)),
            link: '/focus',
          });
          toast.success(t('focus.breakCompleted'), {
            description: t('focus.readyForNext'),
          });
        }
      }
    }
  }, [timeRemaining, isRunning, markCompleted, createSession, taskId, onSessionComplete, createNotification, soundEnabled, t]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleToggle = useCallback(() => {
    if (!isRunning) {
      start();
      toast.info(mode === 'focus' ? t('focus.sessionStarted') : t('focus.breakStarted'));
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
  }, [isRunning, mode, start, pause, sessionStartTime, taskId, createSession, t]);

  const handleReset = useCallback(() => {
    reset();
    toast.info(t('timer.reset'));
  }, [reset, t]);

  const handleSwitchMode = useCallback((newMode: TimerMode) => {
    switchMode(newMode);
  }, [switchMode]);

  // Expose start function for external use
  useEffect(() => {
    (window as any).focusFlow = {
      startSession: (taskTitle: string, duration: number, taskIdParam?: string) => {
        setDurations(duration, breakDuration);
        start(taskIdParam);
        toast.info(t('focus.sessionStarted'), { description: taskTitle });
      },
    };
  }, [breakDuration, setDurations, start, t]);

  const progress = mode === 'focus'
    ? ((focusDuration - timeRemaining) / focusDuration) * 100
    : ((breakDuration - timeRemaining) / breakDuration) * 100;

  const circumference = 2 * Math.PI * 88;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Get today's total focus time from database
  const todayFocusMinutes = todayStats?.focusMinutes || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="soft-card p-8 flex flex-col items-center"
    >
      {/* Mode tabs */}
      <div className="flex gap-2 mb-6 p-1 bg-muted/50 rounded-full">
        <Button
          variant={mode === 'focus' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleSwitchMode('focus')}
          className={cn(
            'gap-2 rounded-full',
            mode === 'focus' && 'bg-surface-dark text-surface-dark-foreground hover:bg-surface-dark/90'
          )}
        >
          <TimerIcon className="h-4 w-4" />
          Focus
        </Button>
        <Button
          variant={mode === 'break' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleSwitchMode('break')}
          className={cn(
            'gap-2 rounded-full',
            mode === 'break' && 'bg-success text-success-foreground hover:bg-success/90'
          )}
        >
          <Coffee className="h-4 w-4" />
          {t('focus.break')}
        </Button>
      </div>

      {/* Timer display */}
      <div className="relative w-48 h-48 mb-6">
        {/* Progress ring */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
          <circle
            cx="96"
            cy="96"
            r="88"
            className="fill-none stroke-muted"
            strokeWidth="8"
          />
          <motion.circle
            cx="96"
            cy="96"
            r="88"
            className={cn(
              'fill-none',
              mode === 'focus' ? 'stroke-primary' : 'stroke-success'
            )}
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
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="text-4xl font-bold font-mono"
            >
              {formatTime(timeRemaining)}
            </motion.span>
          </AnimatePresence>
          <span className="text-sm text-muted-foreground mt-1">
            {mode === 'focus' ? t('timer.workTime') : t('timer.breakTime')}
          </span>
        </div>

        {/* Pulse animation when running */}
        {isRunning && (
          <motion.div
            className={cn(
              'absolute inset-0 rounded-full',
              mode === 'focus' ? 'bg-primary/10' : 'bg-success/10'
            )}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleReset}
          className="h-10 w-10 rounded-full"
        >
          <RotateCcw className="h-5 w-5" />
        </Button>

        <Button
          size="lg"
          onClick={handleToggle}
          className={cn(
            'h-14 w-14 rounded-full transition-transform duration-200 hover:scale-105 active:scale-95',
            isRunning && 'animate-timer-pulse',
            mode === 'focus'
              ? 'bg-primary hover:bg-primary/90'
              : 'bg-success hover:bg-success/90'
          )}
        >
          {isRunning ? (
            <Pause className="h-6 w-6" />
          ) : (
            <Play className="h-6 w-6 ml-0.5" />
          )}
        </Button>

        <div className="w-10" /> {/* Spacer for alignment */}
      </div>

      {/* Today's total */}
      <div className="mt-6 text-center">
        <span className="text-sm text-muted-foreground">{t('timer.todayFocus')} : </span>
        <span className="font-semibold text-primary">
          {formatTotalTime(todayFocusMinutes * 60)}
        </span>
      </div>
    </motion.div>
  );
}
