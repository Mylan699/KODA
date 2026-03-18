import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, NotebookPen, CheckSquare, Moon, Bell, Clock, Save, Loader2, LogOut, RotateCcw, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { useProfile, useUpdateProfile } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useOnboarding } from '@/components/onboarding/OnboardingFlow';
import { ProfileEditor } from '@/components/settings/ProfileEditor';
import { useLanguage } from '@/hooks/useLanguage';

const Settings = () => {
  const { t } = useLanguage();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { resetOnboarding } = useOnboarding();
  
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [dailyGoal, setDailyGoal] = useState(4);
  const [workStart, setWorkStart] = useState('09:00');
  const [notificationDelay, setNotificationDelay] = useState('24');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const integrations = [
    {
      id: 'google-calendar',
      name: 'Google Calendar',
      description: t('settings.syncSessions'),
      icon: Calendar,
      connected: false,
      color: '#4285f4',
    },
    {
      id: 'notion',
      name: 'Notion',
      description: t('settings.importTasks'),
      icon: NotebookPen,
      connected: false,
      color: '#000000',
    },
    {
      id: 'todoist',
      name: 'Todoist',
      description: t('settings.syncTodoist'),
      icon: CheckSquare,
      connected: false,
      color: '#e44332',
    },
  ];

  const notificationDelayOptions = [
    { value: '12', label: t('settings.12hours') },
    { value: '24', label: t('settings.24hours') },
    { value: '48', label: t('settings.48hours') },
  ];

  useEffect(() => {
    if (profile) {
      setFocusDuration(profile.pomodoro_length || 25);
      setBreakDuration(profile.break_length || 5);
      setDailyGoal((profile.daily_focus_goal || 240) / 60);
      setWorkStart(profile.work_hours_start || '09:00');
      setNotificationDelay(String((profile as any).notification_delay_hours || 24));
      setSoundEnabled((profile as any).notification_sound_enabled ?? true);
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate({
      pomodoro_length: focusDuration,
      break_length: breakDuration,
      daily_focus_goal: dailyGoal * 60,
      work_hours_start: workStart,
      notification_delay_hours: parseInt(notificationDelay),
      notification_sound_enabled: soundEnabled,
    } as any);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const handleConnect = (name: string) => {
    toast.info(`Connect ${name}`, {
      description: t('settings.comingSoon'),
    });
  };

  const handleResetOnboarding = () => {
    resetOnboarding();
    navigate('/');
    toast.success(t('settings.onboardingReset'));
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-heading">{t('settings.title')}</h1>
            <p className="text-muted-foreground mt-1">
              {t('settings.subtitle')}
            </p>
          </div>
          <Button onClick={handleSave} disabled={updateProfile.isPending} className="rounded-full">
            {updateProfile.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {t('settings.save')}
          </Button>
        </motion.div>

        {/* Profile Editor */}
        <ProfileEditor />

        {/* Focus Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="soft-card p-6"
        >
          <h3 className="text-lg font-semibold tracking-heading mb-6">{t('settings.focusSettings')}</h3>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="focus-duration">{t('settings.focusDuration')}</Label>
                <Input
                  id="focus-duration"
                  type="number"
                  value={focusDuration}
                  onChange={(e) => setFocusDuration(Number(e.target.value))}
                  className="bg-muted/50 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="break-duration">{t('settings.breakDuration')}</Label>
                <Input
                  id="break-duration"
                  type="number"
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(Number(e.target.value))}
                  className="bg-muted/50 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="daily-goal">{t('settings.dailyGoal')}</Label>
                <Input
                  id="daily-goal"
                  type="number"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value))}
                  className="bg-muted/50 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="work-start">{t('settings.workStart')}</Label>
                <Input
                  id="work-start"
                  type="time"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                  className="bg-muted/50 rounded-xl"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Notification Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="soft-card p-6"
        >
          <h3 className="text-lg font-semibold tracking-heading mb-6">{t('settings.notifications')}</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                  <Volume2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <Label>{t('settings.soundEnabled')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.soundEnabledDesc')}
                  </p>
                </div>
              </div>
              <Switch 
                checked={soundEnabled} 
                onCheckedChange={setSoundEnabled}
              />
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <Label>{t('settings.reminderDelay')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.reminderDelayDesc')}
                  </p>
                </div>
              </div>
              <Select value={notificationDelay} onValueChange={setNotificationDelay}>
                <SelectTrigger className="w-[180px] bg-muted/50 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {notificationDelayOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="soft-card p-6"
        >
          <h3 className="text-lg font-semibold tracking-heading mb-6">{t('settings.preferences')}</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                  <Moon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <Label>{t('settings.darkMode')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.darkModeDesc')}
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <Label>{t('settings.autoBreaks')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.autoBreaksDesc')}
                  </p>
                </div>
              </div>
              <Switch />
            </div>
          </div>
        </motion.div>

        {/* Integrations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="soft-card p-6"
        >
          <h3 className="text-lg font-semibold tracking-heading mb-6">{t('settings.integrations')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {integrations.map((integration) => (
              <div
                key={integration.id}
                className="p-4 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="p-2.5 rounded-xl"
                    style={{ backgroundColor: `${integration.color}15` }}
                  >
                    <integration.icon
                      className="h-5 w-5"
                      style={{ color: integration.color }}
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{integration.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {integration.description}
                    </p>
                  </div>
                </div>
                <Button
                  variant={integration.connected ? 'secondary' : 'outline'}
                  size="sm"
                  className="w-full rounded-xl"
                  onClick={() => handleConnect(integration.name)}
                >
                  {integration.connected ? t('settings.connected') : t('settings.connect')}
                </Button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap gap-3"
        >
          <Button 
            variant="outline" 
            onClick={handleResetOnboarding}
            className="rounded-full"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            {t('settings.reviewTutorial')}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleSignOut}
            className="rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {t('settings.signOut')}
          </Button>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
