import { motion } from 'framer-motion';
import { Settings, BarChart3, Timer, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useData';
import { useStreakStats } from '@/hooks/useAnalyticsData';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';

interface QuickLinkProps {
  to: string;
  icon: React.ElementType;
  label: string;
  description: string;
}

function QuickLink({ to, icon: Icon, label, description }: QuickLinkProps) {
  const navigate = useNavigate();
  
  return (
    <div
      onClick={() => navigate(to)}
      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:bg-muted/50 hover:translate-x-1 group active:scale-[0.98]"
    >
      <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center group-hover:bg-primary/10 group-hover:scale-105 transition-all duration-200">
        <Icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground truncate">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200" />
    </div>
  );
}

export function ProfileCard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: streakStats } = useStreakStats();
  const navigate = useNavigate();

  const displayName = profile?.display_name || user?.email?.split('@')[0] || t('welcome.user');
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] as const }}
      className="space-y-4"
    >
      {/* Profile image card - Full cover photo with gradient overlay */}
      <div 
        className="soft-card overflow-hidden widget-hover cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 active:scale-[0.98]"
        onClick={() => navigate('/settings')}
      >
        <div className="relative h-64">
          {/* Full cover avatar/photo */}
          {profile?.avatar_url ? (
            <img 
              src={profile.avatar_url} 
              alt={displayName}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-primary/40 via-primary/20 to-primary/10 flex items-center justify-center">
              <span className="text-6xl font-bold text-primary-foreground/80">{initials}</span>
            </div>
          )}

          {/* Gradient overlay at the bottom */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />

          {/* Name overlay at bottom */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <div className="flex items-end justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">{displayName}</h3>
                <p className="text-sm text-white/70">{(profile as any)?.profession || t('profile.clickToEdit')}</p>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold stat-badge transition-transform duration-200 hover:scale-105 active:scale-95">
                🔥 {streakStats?.currentStreak || 0} {t('quickStats.days')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick links - All clickable */}
      <motion.div 
        className="soft-card p-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <QuickLink
          to="/focus"
          icon={Timer}
          label={t('profile.focusTimer')}
          description={`${profile?.pomodoro_length || 25}min focus • ${profile?.break_length || 5}min ${t('focus.break').toLowerCase()}`}
        />
        
        <QuickLink
          to="/analytics"
          icon={BarChart3}
          label={t('nav.analytics')}
          description={t('profile.viewProgress')}
        />
        
        <QuickLink
          to="/settings"
          icon={Settings}
          label={t('nav.settings')}
          description={t('profile.customize')}
        />
      </motion.div>
    </motion.div>
  );
}
