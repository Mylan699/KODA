import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Calendar, Award } from 'lucide-react';
import { useWeeklyStats, useHeatmapStats, useStreakStats, useAnalyticsStats } from '@/hooks/useAnalyticsData';
import { Skeleton } from '@/components/ui/skeleton';
import { FocusHeatmap } from '@/components/dashboard/FocusHeatmap';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useLanguage } from '@/hooks/useLanguage';

const formatFocusTime = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours > 0) {
    return `${hours}h${mins > 0 ? ` ${mins}m` : ''}`;
  }
  return `${mins}m`;
};

const Analytics = () => {
  const { t, language } = useLanguage();
  const { data: weeklyData, isLoading: weeklyLoading } = useWeeklyStats();
  const { data: heatmapData, isLoading: heatmapLoading } = useHeatmapStats();
  const { data: streakStats, isLoading: streakLoading } = useStreakStats();
  const { data: analyticsStats, isLoading: analyticsLoading } = useAnalyticsStats();

  const isLoading = weeklyLoading || heatmapLoading || streakLoading || analyticsLoading;

  const dayTranslations: Record<string, string> = {
    'Monday': t('days.mon'),
    'Tuesday': t('days.tue'),
    'Wednesday': t('days.wed'),
    'Thursday': t('days.thu'),
    'Friday': t('days.fri'),
    'Saturday': t('days.sat'),
    'Sunday': t('days.sun'),
    'Lundi': t('days.mon'),
    'Mardi': t('days.tue'),
    'Mercredi': t('days.wed'),
    'Jeudi': t('days.thu'),
    'Vendredi': t('days.fri'),
    'Samedi': t('days.sat'),
    'Dimanche': t('days.sun'),
  };

  const chartData = weeklyData?.map(d => ({
    day: dayTranslations[d.day] || d.day.slice(0, 3),
    hours: d.focusHours,
  })) || [];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold tracking-heading">{t('analytics.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('analytics.subtitle')}
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            <>
              <Skeleton className="h-32 rounded-[2rem]" />
              <Skeleton className="h-32 rounded-[2rem]" />
              <Skeleton className="h-32 rounded-[2rem]" />
              <Skeleton className="h-32 rounded-[2rem]" />
            </>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0 }}
                className="soft-card p-6"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <span className="text-3xl font-bold tracking-heading">
                  {formatFocusTime(analyticsStats?.weeklyFocusMinutes || 0)}
                </span>
                <p className="text-sm text-muted-foreground mt-1">{t('analytics.thisWeek')}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="soft-card p-6"
              >
                <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center mb-3">
                  <Target className="h-5 w-5 text-success" />
                </div>
                <span className="text-3xl font-bold tracking-heading">
                  {analyticsStats?.weeklyGoalPercent || 0}%
                </span>
                <p className="text-sm text-muted-foreground mt-1">{t('analytics.goalAchieved')}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="soft-card p-6"
              >
                <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center mb-3">
                  <Calendar className="h-5 w-5 text-warning" />
                </div>
                <span className="text-3xl font-bold tracking-heading">
                  {analyticsStats?.bestDay?.day || '-'}
                </span>
                <p className="text-sm text-muted-foreground mt-1">
                  {analyticsStats?.bestDay ? `${analyticsStats.bestDay.hours}h ${t('stats.focusHours')}` : t('analytics.bestDay')}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="soft-card p-6"
              >
                <div className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center mb-3">
                  <Award className="h-5 w-5 text-accent-foreground" />
                </div>
                <span className="text-3xl font-bold tracking-heading">
                  {streakStats?.longestStreak || 0}
                </span>
                <p className="text-sm text-muted-foreground mt-1">{t('analytics.recordStreak')}</p>
              </motion.div>
            </>
          )}
        </div>

        {/* Weekly Chart */}
        {weeklyLoading ? (
          <Skeleton className="h-80 rounded-[2rem]" />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="soft-card p-6"
          >
            <h3 className="text-lg font-semibold tracking-heading mb-6">{t('analytics.weeklyTrend')}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barCategoryGap="20%">
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    width={40}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted) / 0.5)', radius: 8 }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: 'none',
                      borderRadius: '1rem',
                      boxShadow: 'var(--soft-shadow)',
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)}h`, 'Focus']}
                  />
                  <Bar 
                    dataKey="hours" 
                    fill="hsl(var(--primary))" 
                    radius={[8, 8, 8, 8]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Focus Heatmap - GitHub style */}
        {heatmapLoading ? (
          <Skeleton className="h-48 rounded-[2rem]" />
        ) : heatmapData && heatmapData.length > 0 ? (
          <FocusHeatmap data={heatmapData} />
        ) : null}
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
