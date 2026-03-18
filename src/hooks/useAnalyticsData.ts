import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { startOfWeek, endOfWeek, subDays, format, eachDayOfInterval, isAfter, isSameDay, subWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';

export interface WeeklyData {
  day: string;
  focusHours: number;
  distractionHours: number;
}

export interface HeatmapData {
  date: string;
  value: number; // 0-4 intensity
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
}

export interface AnalyticsStats {
  weeklyFocusMinutes: number;
  weeklyGoalPercent: number;
  bestDay: { day: string; hours: number } | null;
  weeklyTrend: number; // percentage change vs last week
}

// Get intensity level (0-4) based on focus minutes
function getIntensityLevel(minutes: number): number {
  if (minutes === 0) return 0;
  if (minutes <= 30) return 1;
  if (minutes <= 90) return 2;
  if (minutes <= 180) return 3;
  return 4;
}

// Calculate streak from array of dates with focus sessions
function calculateStreak(dates: Date[]): StreakStats {
  if (dates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  // Sort dates descending
  const sortedDates = [...dates].sort((a, b) => b.getTime() - a.getTime());
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = subDays(today, 1);
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let lastDate: Date | null = null;

  // Check if today or yesterday has a session to start counting
  const firstDate = sortedDates[0];
  firstDate.setHours(0, 0, 0, 0);
  
  const hasSessionToday = isSameDay(firstDate, today);
  const hasSessionYesterday = isSameDay(firstDate, yesterday);
  
  if (!hasSessionToday && !hasSessionYesterday) {
    // Streak is broken, but still calculate longest
    currentStreak = 0;
  }

  for (const date of sortedDates) {
    date.setHours(0, 0, 0, 0);
    
    if (lastDate === null) {
      tempStreak = 1;
      lastDate = date;
    } else {
      const dayDiff = Math.round((lastDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 1) {
        tempStreak++;
      } else if (dayDiff > 1) {
        // Streak broken
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        tempStreak = 1;
      }
      // If dayDiff === 0, same day, skip
      
      if (dayDiff >= 1) {
        lastDate = date;
      }
    }
  }

  // Final check
  if (tempStreak > longestStreak) {
    longestStreak = tempStreak;
  }

  // Calculate current streak
  if (hasSessionToday || hasSessionYesterday) {
    let checkDate = hasSessionToday ? today : yesterday;
    currentStreak = 0;
    
    for (const date of sortedDates) {
      date.setHours(0, 0, 0, 0);
      
      if (isSameDay(date, checkDate)) {
        currentStreak++;
        checkDate = subDays(checkDate, 1);
      } else if (isAfter(checkDate, date)) {
        // Missed a day, streak ends
        break;
      }
    }
  }

  return { currentStreak, longestStreak };
}

// Hook: Weekly stats for the chart
export function useWeeklyStats() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['weekly-stats', user?.id],
    queryFn: async (): Promise<WeeklyData[]> => {
      if (!user) return [];
      
      const now = new Date();
      const weekStart = startOfWeek(now, { weekStartsOn: 1 }); // Monday
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
      
      const { data: sessions, error } = await supabase
        .from('focus_sessions')
        .select('start_at, duration_seconds, type')
        .eq('type', 'focus')
        .gte('start_at', weekStart.toISOString())
        .lte('start_at', weekEnd.toISOString());
      
      if (error) throw error;
      
      // Create map for each day of the week
      const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });
      const dayMap = new Map<string, number>();
      
      daysOfWeek.forEach(day => {
        dayMap.set(format(day, 'yyyy-MM-dd'), 0);
      });
      
      // Aggregate sessions by day
      sessions?.forEach(session => {
        const dayKey = format(new Date(session.start_at), 'yyyy-MM-dd');
        const currentMinutes = dayMap.get(dayKey) || 0;
        dayMap.set(dayKey, currentMinutes + (session.duration_seconds || 0) / 60);
      });
      
      // Convert to WeeklyData format
      return daysOfWeek.map(day => ({
        day: format(day, 'EEE', { locale: fr }),
        focusHours: Math.round((dayMap.get(format(day, 'yyyy-MM-dd')) || 0) / 60 * 10) / 10,
        distractionHours: 0, // Not tracked currently
      }));
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook: Heatmap data for the past year
export function useHeatmapStats() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['heatmap-stats', user?.id],
    queryFn: async (): Promise<HeatmapData[]> => {
      if (!user) return [];
      
      const today = new Date();
      const yearAgo = subDays(today, 365);
      
      const { data: sessions, error } = await supabase
        .from('focus_sessions')
        .select('start_at, duration_seconds')
        .eq('type', 'focus')
        .gte('start_at', yearAgo.toISOString())
        .lte('start_at', today.toISOString());
      
      if (error) throw error;
      
      // Create map for each day
      const allDays = eachDayOfInterval({ start: yearAgo, end: today });
      const dayMap = new Map<string, number>();
      
      allDays.forEach(day => {
        dayMap.set(format(day, 'yyyy-MM-dd'), 0);
      });
      
      // Aggregate sessions by day
      sessions?.forEach(session => {
        const dayKey = format(new Date(session.start_at), 'yyyy-MM-dd');
        const currentMinutes = dayMap.get(dayKey) || 0;
        dayMap.set(dayKey, currentMinutes + (session.duration_seconds || 0) / 60);
      });
      
      // Convert to HeatmapData format with intensity levels
      return allDays.map(day => ({
        date: format(day, 'yyyy-MM-dd'),
        value: getIntensityLevel(dayMap.get(format(day, 'yyyy-MM-dd')) || 0),
      }));
    },
    enabled: !!user,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Hook: Streak calculation
export function useStreakStats() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['streak-stats', user?.id],
    queryFn: async (): Promise<StreakStats> => {
      if (!user) return { currentStreak: 0, longestStreak: 0 };
      
      // Get all unique dates with focus sessions
      const { data: sessions, error } = await supabase
        .from('focus_sessions')
        .select('start_at')
        .eq('type', 'focus')
        .order('start_at', { ascending: false });
      
      if (error) throw error;
      
      if (!sessions || sessions.length === 0) {
        return { currentStreak: 0, longestStreak: 0 };
      }
      
      // Extract unique dates
      const uniqueDates = new Set<string>();
      sessions.forEach(session => {
        uniqueDates.add(format(new Date(session.start_at), 'yyyy-MM-dd'));
      });
      
      const dates = Array.from(uniqueDates).map(d => new Date(d));
      
      return calculateStreak(dates);
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook: Analytics KPIs
export function useAnalyticsStats() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['analytics-stats', user?.id],
    queryFn: async (): Promise<AnalyticsStats> => {
      if (!user) {
        return {
          weeklyFocusMinutes: 0,
          weeklyGoalPercent: 0,
          bestDay: null,
          weeklyTrend: 0,
        };
      }
      
      const now = new Date();
      const thisWeekStart = startOfWeek(now, { weekStartsOn: 1 });
      const thisWeekEnd = endOfWeek(now, { weekStartsOn: 1 });
      const lastWeekStart = subWeeks(thisWeekStart, 1);
      const lastWeekEnd = subDays(thisWeekStart, 1);
      
      // Get this week's sessions
      const { data: thisWeekSessions, error: error1 } = await supabase
        .from('focus_sessions')
        .select('start_at, duration_seconds')
        .eq('type', 'focus')
        .gte('start_at', thisWeekStart.toISOString())
        .lte('start_at', thisWeekEnd.toISOString());
      
      if (error1) throw error1;
      
      // Get last week's sessions
      const { data: lastWeekSessions, error: error2 } = await supabase
        .from('focus_sessions')
        .select('duration_seconds')
        .eq('type', 'focus')
        .gte('start_at', lastWeekStart.toISOString())
        .lte('start_at', lastWeekEnd.toISOString());
      
      if (error2) throw error2;
      
      // Get user profile for daily goal
      const { data: profile } = await supabase
        .from('profiles')
        .select('daily_focus_goal')
        .eq('user_id', user.id)
        .maybeSingle();
      
      const dailyGoal = profile?.daily_focus_goal || 240; // default 4h
      const weeklyGoal = dailyGoal * 7;
      
      // Calculate this week's total
      const thisWeekMinutes = (thisWeekSessions || []).reduce(
        (acc, s) => acc + (s.duration_seconds || 0) / 60,
        0
      );
      
      // Calculate last week's total
      const lastWeekMinutes = (lastWeekSessions || []).reduce(
        (acc, s) => acc + (s.duration_seconds || 0) / 60,
        0
      );
      
      // Calculate best day this week
      const dayTotals = new Map<string, { day: string; minutes: number }>();
      const daysOfWeek = eachDayOfInterval({ start: thisWeekStart, end: thisWeekEnd });
      
      daysOfWeek.forEach(day => {
        dayTotals.set(format(day, 'yyyy-MM-dd'), {
          day: format(day, 'EEE', { locale: fr }),
          minutes: 0,
        });
      });
      
      thisWeekSessions?.forEach(session => {
        const dayKey = format(new Date(session.start_at), 'yyyy-MM-dd');
        const current = dayTotals.get(dayKey);
        if (current) {
          current.minutes += (session.duration_seconds || 0) / 60;
        }
      });
      
      let bestDay: { day: string; hours: number } | null = null;
      let maxMinutes = 0;
      
      dayTotals.forEach(({ day, minutes }) => {
        if (minutes > maxMinutes) {
          maxMinutes = minutes;
          bestDay = { day, hours: Math.round(minutes / 60 * 10) / 10 };
        }
      });
      
      // Calculate trend
      let weeklyTrend = 0;
      if (lastWeekMinutes > 0) {
        weeklyTrend = Math.round(((thisWeekMinutes - lastWeekMinutes) / lastWeekMinutes) * 100);
      } else if (thisWeekMinutes > 0) {
        weeklyTrend = 100; // If no data last week but data this week, 100% increase
      }
      
      return {
        weeklyFocusMinutes: Math.round(thisWeekMinutes),
        weeklyGoalPercent: Math.min(100, Math.round((thisWeekMinutes / weeklyGoal) * 100)),
        bestDay,
        weeklyTrend,
      };
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
