import { motion } from 'framer-motion';
import { ChevronRight, FolderKanban, BarChart3, Settings, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useData';
import { useLanguage } from '@/hooks/useLanguage';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export function ProfileWelcomeCard() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { t } = useLanguage();

  const displayName = profile?.display_name || user?.email?.split('@')[0] || t('welcome.user');
  const initials = displayName.slice(0, 2).toUpperCase();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('welcome.morning');
    if (hour < 18) return t('welcome.afternoon');
    return t('welcome.evening');
  };

  const menuItems = [
    { icon: FolderKanban, label: t('nav.tasks'), href: '/tasks', description: t('tasks.subtitle') },
    { icon: Timer, label: t('nav.focus'), href: '/focus', description: t('focus.subtitle') },
    { icon: BarChart3, label: t('nav.analytics'), href: '/analytics', description: t('analytics.subtitle') },
    { icon: Settings, label: t('nav.settings'), href: '/settings', description: t('settings.subtitle') },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="space-y-4"
    >
      {/* Welcome card */}
      <div className="soft-card p-6">
        <div className="flex items-center gap-4 mb-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={profile?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xl font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm text-muted-foreground">{getGreeting()}</p>
            <h2 className="text-xl font-bold tracking-heading">{displayName}</h2>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          {t('profile.readyToFocus')}
        </p>
      </div>

      {/* Navigation accordion */}
      <div className="soft-card p-4">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="quick-nav" className="border-0">
            <AccordionTrigger className="hover:no-underline py-2 px-2 rounded-xl hover:bg-muted/50">
              <span className="text-sm font-medium">{t('profile.quickNav')}</span>
            </AccordionTrigger>
            <AccordionContent className="pt-2 pb-0">
              <div className="space-y-1">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-all duration-200 group hover:translate-x-1"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary/10 group-hover:scale-105 transition-all duration-200">
                        <item.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all duration-200" />
                  </Link>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </motion.div>
  );
}
