import { motion } from 'framer-motion';
import { Target, Flame, TrendingUp, Zap } from 'lucide-react';
import { useStreakStats, useWeeklyStats } from '@/hooks/useAnalyticsData';
import { useTodayStats } from '@/hooks/useData';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/useLanguage';

interface StatItemProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  suffix?: string;
  color: string;
  delay: number;
}

function StatItem({ icon: Icon, label, value, suffix, color, delay }: StatItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ x: 5, scale: 1.02 }}
      className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-all duration-300 group cursor-default"
    >
      <div className={cn(
        "h-12 w-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
        color
      )}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold tracking-tight">
          {value}
          {suffix && <span className="text-sm font-normal text-muted-foreground ml-1">{suffix}</span>}
        </p>
      </div>
    </motion.div>
  );
}

export function QuickStatsWidget() {
  const { t } = useLanguage();
  const { data: streakStats } = useStreakStats();
  const { data: todayStats } = useTodayStats();
  const { data: weeklyStats } = useWeeklyStats();

  // Calculate weekly focus average from weeklyStats
  const weeklyAverage = weeklyStats?.length 
    ? Math.round(weeklyStats.reduce((sum, d) => sum + d.focusHours * 60, 0) / 7)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="soft-card p-5"
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <TrendingUp className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold tracking-heading">{t('quickStats.title')}</h3>
          <p className="text-xs text-muted-foreground">{t('quickStats.subtitle')}</p>
        </div>
      </div>

      <div className="space-y-3">
        <StatItem
          icon={Flame}
          label={t('quickStats.streak')}
          value={streakStats?.currentStreak || 0}
          suffix={t('quickStats.days')}
          color="bg-gradient-to-br from-orange-500 to-red-500"
          delay={0.3}
        />
        
        <StatItem
          icon={Zap}
          label={t('quickStats.focusToday')}
          value={todayStats?.focusMinutes || 0}
          suffix={t('quickStats.min')}
          color="bg-gradient-to-br from-primary to-primary/70"
          delay={0.4}
        />
        
        <StatItem
          icon={Target}
          label={t('quickStats.weeklyAvg')}
          value={weeklyAverage}
          suffix={t('quickStats.minPerDay')}
          color="bg-gradient-to-br from-emerald-500 to-green-500"
          delay={0.5}
        />
      </div>

      {/* Motivational message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-5 p-4 rounded-xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/10"
      >
        <p className="text-sm text-muted-foreground">
          {streakStats?.currentStreak && streakStats.currentStreak >= 7 
            ? t('quickStats.amazing')
            : streakStats?.currentStreak && streakStats.currentStreak >= 3
            ? t('quickStats.good')
            : t('quickStats.start')}
        </p>
      </motion.div>
    </motion.div>
  );
}