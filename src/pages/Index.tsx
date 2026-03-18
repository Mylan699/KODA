import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { WelcomeHeader } from '@/components/dashboard/WelcomeHeader';
import { ProfileCard } from '@/components/dashboard/ProfileCard';
import { ProgressWidget } from '@/components/dashboard/ProgressWidget';
import { TimeTrackerWidget } from '@/components/dashboard/TimeTrackerWidget';
import { TaskProgressWidget } from '@/components/dashboard/TaskProgressWidget';
import { EnhancedCalendarWidget } from '@/components/dashboard/EnhancedCalendarWidget';
import { OnboardingTaskWidget } from '@/components/dashboard/OnboardingTaskWidget';
import { QuickStatsWidget } from '@/components/dashboard/QuickStatsWidget';
import { FocusHeatmap } from '@/components/dashboard/FocusHeatmap';
import { OnboardingFlow, useOnboarding } from '@/components/onboarding/OnboardingFlow';
import { useHeatmapStats } from '@/hooks/useAnalyticsData';

const Index = () => {
  const { showOnboarding, isLoading, completeOnboarding } = useOnboarding();
  const { data: heatmapData } = useHeatmapStats();

  if (isLoading) {
    return null;
  }

  return (
    <>
      {/* Onboarding overlay */}
      {showOnboarding && <OnboardingFlow onComplete={completeOnboarding} />}

      <DashboardLayout>
        {/* Welcome Header */}
        <WelcomeHeader />

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Profile & Quick Stats */}
          <div className="lg:col-span-3 space-y-6">
            <ProfileCard />
            <QuickStatsWidget />
          </div>

          {/* Middle Column - Stats, Progress & Calendar */}
          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ProgressWidget />
              <TimeTrackerWidget />
            </div>
            <EnhancedCalendarWidget />
          </div>

          {/* Right Column - Task Progress & Priority List */}
          <div className="lg:col-span-3 space-y-6">
            <TaskProgressWidget />
            <OnboardingTaskWidget />
          </div>

          {/* Focus Heatmap - Aligned with calendar (spans left + middle columns) */}
          {heatmapData && heatmapData.length > 0 && (
            <div className="lg:col-span-9">
              <FocusHeatmap data={heatmapData} />
            </div>
          )}
        </div>
      </DashboardLayout>
    </>
  );
};

export default Index;