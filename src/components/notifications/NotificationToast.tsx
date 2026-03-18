import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Calendar, Target, Clock, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NotificationToastProps {
  notification: {
    id: string;
    type: 'task_due' | 'session_complete' | 'reminder' | 'info';
    title: string;
    message?: string | null;
    created_at: string;
  };
  onDismiss: (id: string) => void;
  onRead: (id: string) => void;
  duration?: number;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'task_due':
      return <Calendar className="h-5 w-5 text-warning" />;
    case 'session_complete':
      return <Target className="h-5 w-5 text-success" />;
    case 'reminder':
      return <Clock className="h-5 w-5 text-primary" />;
    default:
      return <Info className="h-5 w-5 text-muted-foreground" />;
  }
};

const getNotificationBorder = (type: string) => {
  switch (type) {
    case 'task_due':
      return 'border-l-warning';
    case 'session_complete':
      return 'border-l-success';
    case 'reminder':
      return 'border-l-primary';
    default:
      return 'border-l-muted-foreground';
  }
};

export function NotificationToast({ notification, onDismiss, onRead, duration = 5000 }: NotificationToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onRead(notification.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [notification.id, duration, onRead]);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss(notification.id);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 100, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 100, scale: 0.9 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className={cn(
            'relative w-80 bg-popover border border-border rounded-xl shadow-lg overflow-hidden',
            'border-l-4',
            getNotificationBorder(notification.type)
          )}
        >
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {notification.title}
                </p>
                {notification.message && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {notification.message}
                  </p>
                )}
                <p className="text-[10px] text-muted-foreground mt-2">
                  {formatDistanceToNow(new Date(notification.created_at), {
                    addSuffix: true,
                    locale: fr,
                  })}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 -mr-1 -mt-1 text-muted-foreground hover:text-foreground"
                onClick={handleDismiss}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {/* Progress bar */}
          <motion.div
            className="absolute bottom-0 left-0 h-1 bg-primary/30"
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
