import { motion } from 'framer-motion';
import { HeatmapData } from '@/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useLanguage } from '@/hooks/useLanguage';

interface FocusHeatmapProps {
  data: HeatmapData[];
}

const getIntensityClass = (value: number) => {
  switch (value) {
    case 0: return 'heatmap-0';
    case 1: return 'heatmap-1';
    case 2: return 'heatmap-2';
    case 3: return 'heatmap-3';
    case 4: return 'heatmap-4';
    default: return 'heatmap-0';
  }
};

export function FocusHeatmap({ data }: FocusHeatmapProps) {
  const { t, language } = useLanguage();

  const months: Record<string, string[]> = {
    fr: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  };

  const days: Record<string, string[]> = {
    fr: ['Lun', 'Mer', 'Ven'],
    en: ['Mon', 'Wed', 'Fri'],
    es: ['Lun', 'Mié', 'Vie'],
  };

  const intensityLabels: Record<string, string[]> = {
    fr: ['Aucune activité', 'Focus léger', 'Focus modéré', 'Bon focus', 'Focus profond'],
    en: ['No activity', 'Light focus', 'Moderate focus', 'Good focus', 'Deep focus'],
    es: ['Sin actividad', 'Enfoque ligero', 'Enfoque moderado', 'Buen enfoque', 'Enfoque profundo'],
  };

  const getIntensityLabel = (value: number) => {
    return intensityLabels[language]?.[value] || intensityLabels['en'][value] || 'No activity';
  };

  const currentMonths = months[language] || months['en'];
  const currentDays = days[language] || days['en'];

  // Group data by weeks
  const weeks: HeatmapData[][] = [];
  let currentWeek: HeatmapData[] = [];
  
  data.forEach((day, index) => {
    const date = new Date(day.date);
    const dayOfWeek = date.getDay();
    
    if (dayOfWeek === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(day);
    
    if (index === data.length - 1) {
      weeks.push(currentWeek);
    }
  });

  // Get months that appear in the data
  const monthLabels: { month: string; weekIndex: number }[] = [];
  let lastMonth = -1;
  
  weeks.forEach((week, weekIndex) => {
    if (week.length > 0) {
      const date = new Date(week[0].date);
      const month = date.getMonth();
      if (month !== lastMonth) {
        monthLabels.push({ month: currentMonths[month], weekIndex });
        lastMonth = month;
      }
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="kpi-card"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">{t('heatmap.title')}</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{t('heatmap.less')}</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={cn('w-3 h-3 rounded-sm', getIntensityClass(level))}
            />
          ))}
          <span>{t('heatmap.more')}</span>
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-hide">
        <div className="min-w-[700px]">
          {/* Month labels */}
          <div className="flex mb-2 pl-8">
            {monthLabels.map(({ month, weekIndex }, index) => (
              <span
                key={index}
                className="text-xs text-muted-foreground"
                style={{
                  marginLeft: index === 0 ? weekIndex * 14 : (weekIndex - monthLabels[index - 1].weekIndex) * 14 - 20,
                }}
              >
                {month}
              </span>
            ))}
          </div>

          {/* Heatmap grid */}
          <div className="flex">
            {/* Day labels */}
            <div className="flex flex-col gap-[2px] mr-2 pt-0">
              {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => (
                <div
                  key={dayIndex}
                  className="h-[10px] text-[10px] text-muted-foreground flex items-center"
                >
                  {dayIndex % 2 === 1 ? currentDays[Math.floor(dayIndex / 2)] : ''}
                </div>
              ))}
            </div>

            {/* Weeks */}
            <div className="flex gap-[2px]">
              <TooltipProvider delayDuration={100}>
                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-[2px]">
                    {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
                      const dayData = week.find((d) => {
                        const date = new Date(d.date);
                        return date.getDay() === dayIndex;
                      });

                      if (!dayData) {
                        return (
                          <div
                            key={dayIndex}
                            className="w-[10px] h-[10px] rounded-sm bg-transparent"
                          />
                        );
                      }

                      return (
                        <Tooltip key={dayIndex}>
                          <TooltipTrigger asChild>
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: weekIndex * 0.002, duration: 0.1 }}
                              className={cn(
                                'w-[10px] h-[10px] rounded-sm cursor-pointer',
                                'transition-transform hover:scale-125',
                                getIntensityClass(dayData.value)
                              )}
                            />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">
                            <p className="font-medium">{dayData.date}</p>
                            <p className="text-muted-foreground">{getIntensityLabel(dayData.value)}</p>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                ))}
              </TooltipProvider>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
