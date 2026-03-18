import { motion } from 'framer-motion';
import { Flame, Clock } from 'lucide-react';
import { CircularTimer } from './CircularTimer';
import { PriorityTaskList } from './PriorityTaskList';
import { useStreakStats } from '@/hooks/useAnalyticsData';
import { useTodayStats } from '@/hooks/useData';
import { Skeleton } from '@/components/ui/skeleton';

const formatFocusTime = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

export function FocusHub() {
  const { data: streakStats, isLoading: streakLoading } = useStreakStats();
  const { data: todayStats } = useTodayStats();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="space-y-4"
    >
      {/* Large KPIs */}
      <div className="grid grid-cols-2 gap-4">
        {streakLoading ? (
          <>
            <Skeleton className="h-28 rounded-[2rem]" />
            <Skeleton className="h-28 rounded-[2rem]" />
          </>
        ) : (
          <>
            <div className="soft-card p-5 flex flex-col">
              <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center mb-3">
                <Flame className="h-5 w-5 text-warning" />
              </div>
              <span className="text-3xl font-bold tracking-heading">
                {streakStats?.currentStreak || 0}
              </span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider">
                Day Streak
              </span>
            </div>

            <div className="soft-card p-5 flex flex-col">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <span className="text-3xl font-bold tracking-heading">
                {formatFocusTime(todayStats?.focusMinutes || 0)}
              </span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider">
                Today
              </span>
            </div>
          </>
        )}
      </div>

      {/* Timer widget */}
      <div className="dark-widget p-6">
        <h3 className="text-sm font-medium text-surface-dark-muted mb-4 uppercase tracking-wider">
          Focus Timer
        </h3>
        <CircularTimer />
      </div>

      {/* Priority tasks */}
      <PriorityTaskList />
    </motion.div>
  );
}
