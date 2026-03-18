import { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { NotificationToast } from './NotificationToast';
import { useNotifications, Notification } from '@/hooks/useNotifications';
import { useProfile } from '@/hooks/useData';
import { playNotificationSound } from '@/lib/sounds';

interface NotificationContextType {
  showNotification: (notification: Omit<Notification, 'id' | 'user_id' | 'is_read' | 'created_at'> & { id?: string }, playSound?: boolean) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function useNotificationToast() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationToast must be used within NotificationProvider');
  }
  return context;
}

interface NotificationProviderProps {
  children: ReactNode;
}

interface ToastNotification {
  id: string;
  type: 'task_due' | 'session_complete' | 'reminder' | 'info';
  title: string;
  message?: string | null;
  created_at: string;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const { notifications, markAsRead } = useNotifications();
  const { data: profile } = useProfile();
  const previousNotificationsRef = useRef<string[]>([]);

  const soundEnabled = (profile as any)?.notification_sound_enabled ?? true;

  // Watch for new notifications and show them as toasts
  useEffect(() => {
    const currentIds = notifications.map(n => n.id);
    const previousIds = previousNotificationsRef.current;
    
    // Find new notifications (ones that weren't in the previous list)
    const newNotifications = notifications.filter(
      n => !previousIds.includes(n.id) && !n.is_read
    );

    // Show toasts for new unread notifications
    newNotifications.forEach(notification => {
      setToasts(prev => {
        // Don't add if already showing
        if (prev.some(t => t.id === notification.id)) return prev;
        
        // Play sound for new notifications
        if (soundEnabled) {
          const soundType = notification.type === 'task_due' ? 'warning' 
            : notification.type === 'session_complete' ? 'success' 
            : 'info';
          playNotificationSound(soundType);
        }
        
        return [...prev, {
          id: notification.id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          created_at: notification.created_at,
        }];
      });
    });

    previousNotificationsRef.current = currentIds;
  }, [notifications, soundEnabled]);

  const showNotification = useCallback((notification: Omit<Notification, 'id' | 'user_id' | 'is_read' | 'created_at'> & { id?: string }, playSound = true) => {
    const id = notification.id || crypto.randomUUID();
    const toast: ToastNotification = {
      id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      created_at: new Date().toISOString(),
    };
    
    if (playSound && soundEnabled) {
      const soundType = notification.type === 'task_due' ? 'warning' 
        : notification.type === 'session_complete' ? 'success' 
        : 'info';
      playNotificationSound(soundType);
    }
    
    setToasts(prev => [...prev, toast]);
  }, [soundEnabled]);

  const handleDismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    // Dismiss should NOT delete the notification from the center;
    // we simply mark it as read.
    markAsRead(id);
  }, [markAsRead]);

  const handleRead = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    markAsRead(id);
  }, [markAsRead]);

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      
      {/* Toast container - bottom right */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map(toast => (
            <div key={toast.id} className="pointer-events-auto">
              <NotificationToast
                notification={toast}
                onDismiss={handleDismiss}
                onRead={handleRead}
                duration={6000}
              />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
}
