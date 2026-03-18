import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FocusTimer } from '@/components/timer/FocusTimer';
import { motion } from 'framer-motion';
import { useFocusSessions, useTasks } from '@/hooks/useData';
import { Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

const Focus = () => {
  const { t, language } = useLanguage();
  const { data: sessions = [], isLoading } = useFocusSessions(5);
  const { data: tasks = [] } = useTasks();

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins}m`;
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const locale = language === 'fr' ? 'fr-FR' : language === 'es' ? 'es-ES' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: language === 'en',
    }).format(date);
  };

  const getTaskTitle = (taskId: string | null) => {
    if (!taskId) return t('focus.focusSession');
    const task = tasks.find((t) => t.id === taskId);
    return task?.title || t('focus.focusSession');
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold tracking-heading">{t('focus.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('focus.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Timer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex justify-center"
          >
            <FocusTimer />
          </motion.div>

          {/* Recent Sessions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="soft-card p-6"
          >
            <h3 className="text-lg font-semibold tracking-heading mb-4">{t('focus.recentSessions')}</h3>
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <Clock className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">{t('focus.noSessions')}</p>
                <p className="text-xs">{t('focus.startFirst')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-primary/10">
                        {session.type === 'focus' ? (
                          <Clock className="h-4 w-4 text-primary" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {getTaskTitle(session.task_id)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatTime(session.start_at)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                      {formatDuration(session.duration_seconds)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Focus;
