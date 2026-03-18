import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Settings, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useCreateFocusSession, useProfile } from '@/hooks/useData';
import { useTimerStore, useTimeRemaining } from '@/hooks/useTimerStore';
import { Link } from 'react-router-dom';
import { useNotifications } from '@/hooks/useNotifications';
import { useLanguage } from '@/hooks/useLanguage';

export function TimeTrackerWidget() {
  const { t } = useLanguage();
  const { data: profile } = useProfile();
  const createSession = useCreateFocusSession();
  const { createNotification } = useNotifications();
  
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
    skipBreak,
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

        const durationMinutes = Math.round(result.duration / 60);

        if (result.mode === 'focus') {
          createNotification({
            type: 'session_complete',
            title: t('timer.focusComplete'),
            message: `${durationMinutes} min`,
            link: '/focus',
          });
          toast.success(t('timer.focusComplete'));
        } else {
          createNotification({
            type: 'session_complete',
            title: t('timer.breakComplete'),
            message: `${durationMinutes} min`,
            link: '/focus',
          });
          toast.success(t('timer.breakComplete'));
        }
      }
    }
  }, [timeRemaining, isRunning, markCompleted, createSession, taskId, createNotification, t]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggle = useCallback(() => {
    if (!isRunning) {
      start();
      toast.info(`Session ${mode === 'focus' ? 'focus' : 'pause'} démarrée`);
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
    toast.info('Timer réinitialisé');
  }, [reset]);

  const handleSkipBreak = useCallback(() => {
    skipBreak();
    toast.info('Pause ignorée - Prêt pour le focus !');
  }, [skipBreak]);

  // Expose start function for external use
  useEffect(() => {
    (window as any).focusFlow = {
      startSession: (taskTitle: string, duration: number, taskIdParam?: string) => {
        setDurations(duration, breakDuration);
        start(taskIdParam);
        toast.info('Session focus démarrée', { description: taskTitle });
      },
    };
  }, [breakDuration, setDurations, start]);

  const totalDuration = mode === 'focus' ? focusDuration : breakDuration;
  const progress = ((totalDuration - timeRemaining) / totalDuration) * 100;
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6, scale: 1.01 }}
      className="soft-card p-6 h-full flex flex-col widget-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-semibold tracking-heading">{t('timer.title')}</h3>
        <Link 
          to="/settings" 
          className="p-2 rounded-xl hover:bg-muted transition-colors group"
        >
          <Settings className="h-4 w-4 transition-transform duration-300 ease-out group-hover:rotate-90" />
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Circular timer */}
        <motion.div 
          className="relative w-40 h-40 mb-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 180 180">
            {/* Background circle */}
            <circle
              cx="90"
              cy="90"
              r="80"
              fill="none"
              className="stroke-muted"
              strokeWidth="10"
            />
            {/* Progress circle */}
            <motion.circle
              cx="90"
              cy="90"
              r="80"
              fill="none"
              className="stroke-primary"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </svg>

          {/* Time display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.span
                key={timeRemaining}
                initial={{ opacity: 0, scale: 0.8, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.1, y: -5 }}
                transition={{ duration: 0.2 }}
                className="text-3xl font-bold font-mono"
              >
                {formatTime(timeRemaining)}
              </motion.span>
            </AnimatePresence>
            <motion.span 
              className="text-xs text-muted-foreground mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {mode === 'focus' ? t('timer.workTime') : t('timer.breakTime')}
            </motion.span>
          </div>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Reset button */}
          <Button
            size="icon"
            variant="ghost"
            onClick={handleReset}
            className="h-12 w-12 rounded-full transition-transform duration-200 hover:scale-110 active:scale-95"
            disabled={timeRemaining === totalDuration && !isRunning && mode === 'focus'}
          >
            <RotateCcw className="h-5 w-5" />
          </Button>

          {/* Play/Pause button */}
          <Button
            size="icon"
            onClick={handleToggle}
            className={cn(
              'h-12 w-12 rounded-full btn-premium transition-transform duration-200 hover:scale-110 active:scale-95',
              isRunning 
                ? 'bg-muted hover:bg-muted/80 text-foreground' 
                : 'bg-surface-dark hover:bg-surface-dark/90 text-surface-dark-foreground'
            )}
          >
            <AnimatePresence mode="wait">
              {isRunning ? (
                <motion.div
                  key="pause"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ duration: 0.2 }}
                >
                  <Pause className="h-5 w-5" />
                </motion.div>
              ) : (
                <motion.div
                  key="play"
                  initial={{ scale: 0, rotate: 180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: -180 }}
                  transition={{ duration: 0.2 }}
                >
                  <Play className="h-5 w-5 ml-0.5" />
                </motion.div>
              )}
            </AnimatePresence>
          </Button>

          {/* Skip Break button - only visible during break mode */}
          {mode === 'break' && (
            <Button
              size="icon"
              variant="ghost"
              onClick={handleSkipBreak}
              className="h-12 w-12 rounded-full transition-transform duration-200 hover:scale-110 active:scale-95"
              title="Passer la pause"
            >
              <SkipForward className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
