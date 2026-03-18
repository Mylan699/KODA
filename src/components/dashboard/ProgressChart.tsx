import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useWeeklyStats } from '@/hooks/useAnalyticsData';
import { Skeleton } from '@/components/ui/skeleton';

export function ProgressChart() {
  const { data: weeklyData, isLoading } = useWeeklyStats();

  if (isLoading) {
    return <Skeleton className="h-64 rounded-[2rem]" />;
  }

  const chartData = weeklyData?.map(d => ({
    day: d.day.slice(0, 3),
    hours: d.focusHours,
  })) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="soft-card p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold tracking-heading">Weekly Progress</h3>
          <p className="text-sm text-muted-foreground">Focus hours per day</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-primary" />
          <span className="text-sm text-muted-foreground">Focus hours</span>
        </div>
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="30%">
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
              width={30}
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
  );
}
