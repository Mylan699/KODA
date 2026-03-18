import { motion } from 'framer-motion';
import { ArrowUpRight, Users, Clock, CheckCircle2 } from 'lucide-react';
import { useProfile, useTodayStats, useTasks } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

export function WelcomeHeader() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: todayStats } = useTodayStats();
  const { data: tasks } = useTasks();

  const displayName = profile?.display_name || user?.email?.split('@')[0] || t('welcome.user');

  const totalTasks = tasks?.filter(t => !t.is_archived).length || 0;
  const completedTasks = tasks?.filter(t => t.status === 'done' && !t.is_archived).length || 0;
  const inProgressTasks = tasks?.filter(t => t.status === 'in-progress' && !t.is_archived).length || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const stats = [
    { label: t('stats.completed'), value: `${completionRate}%`, active: true },
    { label: t('stats.inProgress'), value: `${inProgressTasks}`, active: false },
    { label: t('stats.focusTime'), value: `${Math.round((todayStats?.focusMinutes || 0) / 60 * 10) / 10}h`, active: false },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="mb-8"
    >
      {/* Welcome text */}
      <motion.h1 
        className="text-4xl md:text-5xl font-bold tracking-heading mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
      >
        {t('welcome.morning')}, <span className="text-foreground">{displayName}</span>
      </motion.h1>

      {/* Stats row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Pill stats */}
        <div className="flex items-center gap-2">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 cursor-default stat-badge ${
                stat.active 
                  ? 'bg-surface-dark text-surface-dark-foreground shadow-soft' 
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <span className="opacity-70 mr-1.5">{stat.label}</span>
              <span className="font-bold">{stat.value}</span>
            </motion.div>
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1 hidden lg:block" />

        {/* Large KPIs */}
        <div className="flex items-center gap-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileHover={{ scale: 1.05, y: -3 }}
            className="flex items-center gap-2 cursor-default"
          >
            <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
            <span className="text-3xl font-bold">{completedTasks}</span>
            <span className="text-sm text-muted-foreground">{t('stats.completed')}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileHover={{ scale: 1.05, y: -3 }}
            className="flex items-center gap-2 cursor-default"
          >
            <Clock className="h-5 w-5 text-muted-foreground" />
            <span className="text-3xl font-bold">{Math.round((todayStats?.focusMinutes || 0) / 60 * 10) / 10}h</span>
            <span className="text-sm text-muted-foreground">Focus</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileHover={{ scale: 1.05, y: -3 }}
            className="flex items-center gap-2 cursor-default"
          >
            <Users className="h-5 w-5 text-muted-foreground" />
            <span className="text-3xl font-bold">{totalTasks}</span>
            <span className="text-sm text-muted-foreground">{t('stats.tasks')}</span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
