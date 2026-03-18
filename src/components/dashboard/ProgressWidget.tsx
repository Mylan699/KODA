import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useWeeklyStats } from '@/hooks/useAnalyticsData';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';

export function ProgressWidget() {
  const { t } = useLanguage();
  const { data: weeklyData, isLoading } = useWeeklyStats();

  if (isLoading) {
    return <Skeleton className="h-72 rounded-[2rem]" />;
  }

  const totalHours = weeklyData?.reduce((acc, d) => acc + d.focusHours, 0) || 0;
  const maxHours = Math.max(...(weeklyData?.map(d => d.focusHours) || [1]), 1);
  
  // Find the best day
  const bestDay = weeklyData?.reduce((best, current) => 
    current.focusHours > (best?.focusHours || 0) ? current : best
  , weeklyData[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6, scale: 1.01 }}
      className="soft-card p-6 h-full widget-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-semibold tracking-heading">{t('progress.title')}</h3>
        <Link 
          to="/analytics" 
          className="p-2 rounded-xl hover:bg-muted transition-all duration-200 group"
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div className="mb-6">
        <div className="flex items-baseline gap-2">
          <motion.span 
            className="text-4xl font-bold"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            {totalHours.toFixed(1)}h
          </motion.span>
          <span className="text-sm text-muted-foreground">{t('progress.workTime')}</span>
        </div>
      </div>

      {/* Bar chart */}
      <div className="flex items-end justify-between gap-2 h-32">
        {weeklyData?.map((day, index) => {
          const height = maxHours > 0 ? (day.focusHours / maxHours) * 100 : 0;
          const isBestDay = day.day === bestDay?.day && day.focusHours > 0;
          
          return (
            <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
              {/* Tooltip for best day */}
              {isBestDay && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-2 py-1 rounded-lg bg-surface-dark text-surface-dark-foreground text-xs font-medium whitespace-nowrap"
                >
                  {day.focusHours.toFixed(1)}h
                </motion.div>
              )}
              
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: `${Math.max(height, 4)}%`, opacity: 1 }}
                transition={{ 
                  duration: 0.6, 
                  delay: index * 0.08,
                  ease: [0.25, 0.46, 0.45, 0.94]
                }}
                whileHover={{ scale: 1.1, y: -2 }}
                className={`w-full rounded-lg cursor-pointer relative group transition-colors duration-300 ${
                  isBestDay 
                    ? 'bg-surface-dark' 
                    : 'bg-muted hover:bg-primary/30'
                }`}
              >
                {/* Hover tooltip */}
                {!isBestDay && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-lg bg-surface-dark text-surface-dark-foreground text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none"
                  >
                    {day.focusHours.toFixed(1)}h
                  </motion.div>
                )}
              </motion.div>
              
              <span className="text-xs text-muted-foreground font-medium">
                {day.day.slice(0, 1)}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
