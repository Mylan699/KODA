import { useState, useEffect } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type TimerMode = 'focus' | 'break';

interface TimerState {
  mode: TimerMode;
  isRunning: boolean;
  sessionStartTime: number | null; // Unix timestamp when session started
  pausedTimeRemaining: number | null; // Time remaining when paused (in seconds)
  taskId: string | null;
  focusDuration: number; // in seconds
  breakDuration: number; // in seconds
  
  // Actions
  setDurations: (focus: number, breakTime: number) => void;
  start: (taskId?: string) => void;
  pause: () => void;
  reset: () => void;
  switchMode: (mode: TimerMode) => void;
  skipBreak: () => void;
  getTimeRemaining: () => number;
  markCompleted: () => { mode: TimerMode; duration: number; sessionStartTime: number } | null;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      mode: 'focus',
      isRunning: false,
      sessionStartTime: null,
      pausedTimeRemaining: null,
      taskId: null,
      focusDuration: 25 * 60,
      breakDuration: 5 * 60,

      setDurations: (focus, breakTime) => {
        const state = get();
        set({
          focusDuration: focus,
          breakDuration: breakTime,
          // Reset pausedTimeRemaining if not running to use new duration
          ...((!state.isRunning && !state.sessionStartTime) ? {
            pausedTimeRemaining: null
          } : {})
        });
      },

      start: (taskId) => {
        const state = get();
        const currentDuration = state.mode === 'focus' ? state.focusDuration : state.breakDuration;
        
        // If we have paused time, calculate new start time to maintain that remaining time
        // Otherwise start fresh
        const remainingTime = state.pausedTimeRemaining ?? currentDuration;
        const newStartTime = Date.now() - ((currentDuration - remainingTime) * 1000);
        
        set({
          isRunning: true,
          sessionStartTime: newStartTime,
          pausedTimeRemaining: null,
          taskId: taskId ?? state.taskId,
        });
      },

      pause: () => {
        const state = get();
        const timeRemaining = state.getTimeRemaining();
        set({
          isRunning: false,
          pausedTimeRemaining: timeRemaining,
          sessionStartTime: null,
        });
      },

      reset: () => {
        set({
          mode: 'focus',
          isRunning: false,
          sessionStartTime: null,
          pausedTimeRemaining: null,
          taskId: null,
        });
      },

      skipBreak: () => {
        const state = get();
        if (state.mode === 'break') {
          set({
            mode: 'focus',
            isRunning: false,
            sessionStartTime: null,
            pausedTimeRemaining: null,
            taskId: null,
          });
        }
      },

      switchMode: (mode) => {
        set({
          mode,
          isRunning: false,
          sessionStartTime: null,
          pausedTimeRemaining: null,
          taskId: null,
        });
      },

      getTimeRemaining: () => {
        const state = get();
        const totalDuration = state.mode === 'focus' ? state.focusDuration : state.breakDuration;
        
        if (state.pausedTimeRemaining !== null) {
          return Math.max(0, state.pausedTimeRemaining);
        }
        
        if (!state.isRunning || !state.sessionStartTime) {
          return totalDuration;
        }
        
        const elapsed = Math.floor((Date.now() - state.sessionStartTime) / 1000);
        return Math.max(0, totalDuration - elapsed);
      },

      markCompleted: () => {
        const state = get();
        const timeRemaining = state.getTimeRemaining();
        
        if (timeRemaining <= 0 && state.isRunning) {
          const completedMode = state.mode;
          const duration = state.mode === 'focus' ? state.focusDuration : state.breakDuration;
          const startTime = state.sessionStartTime!;
          const nextMode: TimerMode = state.mode === 'focus' ? 'break' : 'focus';
          
          set({
            mode: nextMode,
            isRunning: false,
            sessionStartTime: null,
            pausedTimeRemaining: null,
            taskId: null,
          });
          
          return { mode: completedMode, duration, sessionStartTime: startTime };
        }
        return null;
      },
    }),
    {
      name: 'focusflow-timer',
    }
  )
);

// Hook to get live time remaining (updates every second when running)
export function useTimeRemaining() {
  const store = useTimerStore();
  const { 
    isRunning, 
    getTimeRemaining, 
    pausedTimeRemaining,
    sessionStartTime,
    focusDuration,
    breakDuration,
    mode
  } = store;
  
  const [timeRemaining, setTimeRemaining] = useState(() => getTimeRemaining());

  // Update when any relevant state changes (including reset)
  useEffect(() => {
    setTimeRemaining(getTimeRemaining());
  }, [isRunning, pausedTimeRemaining, sessionStartTime, focusDuration, breakDuration, mode]);

  // Tick every second when running
  useEffect(() => {
    if (!isRunning) return;
    
    const interval = setInterval(() => {
      const remaining = getTimeRemaining();
      setTimeRemaining(remaining);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isRunning, getTimeRemaining]);

  return timeRemaining;
}
