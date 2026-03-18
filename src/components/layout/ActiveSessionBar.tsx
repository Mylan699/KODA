import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Pause, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ActiveSessionBarProps {
  isActive: boolean;
  taskTitle?: string;
  timeRemaining: number;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  sidebarWidth: number;
}

export function ActiveSessionBar({
  isActive,
  taskTitle,
  timeRemaining,
  isPaused,
  onPause,
  onResume,
  onStop,
  sidebarWidth,
}: ActiveSessionBarProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{ paddingLeft: sidebarWidth }}
          className="fixed top-16 left-0 right-0 z-20 h-12 active-session-gradient"
        >
          <div className="flex h-full items-center justify-between px-6 text-primary-foreground">
            <div className="flex items-center gap-3">
              <motion.div
                animate={isPaused ? {} : { scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <Timer className="h-5 w-5" />
              </motion.div>
              <span className="font-medium">{taskTitle || 'Focus Session'}</span>
            </div>

            <div className="flex items-center gap-4">
              <motion.span
                key={timeRemaining}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="font-mono text-lg font-semibold"
              >
                {formatTime(timeRemaining)}
              </motion.span>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={isPaused ? onResume : onPause}
                  className="text-primary-foreground hover:bg-primary-foreground/20"
                >
                  {isPaused ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onStop}
                  className="text-primary-foreground hover:bg-primary-foreground/20"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
