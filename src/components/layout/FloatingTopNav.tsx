import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Monitor, Globe } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useData';
import { cn } from '@/lib/utils';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import { useLanguage, Language, languageNames, languageFlags } from '@/hooks/useLanguage';
import kodaLogo from '@/assets/logo-koda.png';

export function FloatingTopNav() {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile } = useProfile();

  const navItems = [
    { label: t('nav.dashboard'), href: '/dashboard' },
    { label: t('nav.tasks'), href: '/tasks' },
    { label: t('nav.analytics'), href: '/analytics' },
    { label: t('nav.settings'), href: '/settings' },
  ];

  const displayName = profile?.display_name || user?.email?.split('@')[0] || t('welcome.user');
  const initials = displayName.slice(0, 2).toUpperCase();

  const getThemeIcon = () => {
    if (theme === 'dark') return <Moon className="h-4 w-4" />;
    if (theme === 'light') return <Sun className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed top-0 left-0 right-0 z-50 p-4"
    >
      <div className="max-w-7xl mx-auto">
        <div className="floating-nav flex items-center justify-between">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 px-3">
            <img 
              src={kodaLogo}
              alt="KODA"
              className="h-9 w-9 rounded-xl object-contain transition-transform duration-200 hover:scale-105"
            />
            {/* Brand name with premium typography */}
            <span 
              className="font-bold text-lg tracking-[0.2em] uppercase hidden sm:block"
              style={{ fontFamily: "'Satoshi', 'Inter', sans-serif" }}
            >
              KODA
            </span>
          </Link>

          {/* Center Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1 bg-muted/50 rounded-full p-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href || (item.href === '/dashboard' && location.pathname === '/dashboard');
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    isActive ? 'nav-pill-active' : 'nav-pill-inactive'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <motion.div
                    key={theme}
                    initial={{ scale: 0.5, opacity: 0, rotate: -180 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {getThemeIcon()}
                  </motion.div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl bg-popover">
                <DropdownMenuItem onClick={() => setTheme('light')} className="rounded-lg">
                  <Sun className="mr-2 h-4 w-4" />
                  {t('nav.theme.light')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('dark')} className="rounded-lg">
                  <Moon className="mr-2 h-4 w-4" />
                  {t('nav.theme.dark')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('system')} className="rounded-lg">
                  <Monitor className="mr-2 h-4 w-4" />
                  {t('nav.theme.system')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Language selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <Globe className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-xl bg-popover min-w-[140px]">
                {(['fr', 'en', 'es'] as Language[]).map((lang) => (
                  <DropdownMenuItem 
                    key={lang}
                    onClick={() => setLanguage(lang)} 
                    className={cn(
                      "rounded-lg",
                      language === lang && "bg-primary/10 text-primary"
                    )}
                  >
                    <span className="mr-2">{languageFlags[lang]}</span>
                    {languageNames[lang]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Notifications */}
            <NotificationCenter />

            {/* User avatar */}
            <Button 
              variant="ghost" 
              className="h-9 w-9 rounded-full p-0"
              onClick={() => navigate('/settings')}
            >
              <Avatar className="h-9 w-9">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
