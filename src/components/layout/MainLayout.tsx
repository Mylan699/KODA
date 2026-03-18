import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ActiveSessionBar } from './ActiveSessionBar';
import { toast } from 'sonner';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentTaskTitle, setCurrentTaskTitle] = useState<string>('');
  const [timeRemaining, setTimeRemaining] = useState(25 * 60);
  const [isPaused, setIsPaused] = useState(false);

  const sidebarWidth = sidebarCollapsed ? 72 : 240;

  // Timer countdown logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSessionActive && !isPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsSessionActive(false);
            toast.success('Focus session completed! 🎉', {
              description: 'Great job! Take a well-deserved break.',
            });
            return 25 * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isSessionActive, isPaused, timeRemaining]);

  const startSession = useCallback((taskTitle?: string, duration = 25 * 60) => {
    setCurrentTaskTitle(taskTitle || '');
    setTimeRemaining(duration);
    setIsSessionActive(true);
    setIsPaused(false);
    toast.success('Focus session started', {
      description: `${Math.floor(duration / 60)} minutes of deep work ahead.`,
    });
  }, []);

  const pauseSession = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resumeSession = useCallback(() => {
    setIsPaused(false);
  }, []);

  const stopSession = useCallback(() => {
    setIsSessionActive(false);
    setIsPaused(false);
    setTimeRemaining(25 * 60);
    toast.info('Focus session ended');
  }, []);

  // Expose session controls globally
  useEffect(() => {
    (window as any).focusFlow = {
      startSession,
      pauseSession,
      resumeSession,
      stopSession,
    };
  }, [startSession, pauseSession, resumeSession, stopSession]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar sidebarWidth={sidebarWidth} />
      <ActiveSessionBar
        isActive={isSessionActive}
        taskTitle={currentTaskTitle}
        timeRemaining={timeRemaining}
        isPaused={isPaused}
        onPause={pauseSession}
        onResume={resumeSession}
        onStop={stopSession}
        sidebarWidth={sidebarWidth}
      />

      <motion.main
        initial={false}
        animate={{ 
          paddingLeft: sidebarWidth,
          paddingTop: isSessionActive ? 112 : 64 
        }}
        transition={{ duration: 0.2 }}
        className="min-h-screen"
      >
        <div className="p-6">
          {children}
        </div>
      </motion.main>
    </div>
  );
}
