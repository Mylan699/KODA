import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Target, Timer, BarChart3, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProfile, useUpdateProfile } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
interface OnboardingStep {
  id: number;
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
}

const steps: OnboardingStep[] = [
  {
    id: 1,
    icon: Sparkles,
    title: 'Bienvenue sur FocusFlow',
    description: 'Votre nouveau compagnon de productivité. Gérez vos tâches, suivez votre temps et atteignez vos objectifs.',
    color: 'from-primary/20 to-warning/20',
  },
  {
    id: 2,
    icon: Target,
    title: 'Gérez vos tâches',
    description: 'Créez, organisez et priorisez vos tâches avec notre Kanban board intuitif. Glissez-déposez pour changer le statut.',
    color: 'from-success/20 to-primary/20',
  },
  {
    id: 3,
    icon: Timer,
    title: 'Technique Pomodoro',
    description: 'Restez concentré avec notre timer Pomodoro intégré. 25 minutes de focus, 5 minutes de pause.',
    color: 'from-warning/20 to-destructive/20',
  },
  {
    id: 4,
    icon: BarChart3,
    title: 'Suivez vos progrès',
    description: 'Visualisez vos statistiques, votre streak de productivité et vos accomplissements au fil du temps.',
    color: 'from-primary/20 to-success/20',
  },
];

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    setIsExiting(true);
    setTimeout(() => {
      onComplete();
    }, 500);
  };

  const step = steps[currentStep];
  const Icon = step.icon;
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <AnimatePresence mode="wait">
      {!isExiting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl"
        >
          {/* Background decorations */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
              animate={{ 
                x: [0, 50, 0], 
                y: [0, 30, 0],
                scale: [1, 1.1, 1] 
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-success/10 blur-3xl"
              animate={{ 
                x: [0, -30, 0], 
                y: [0, -50, 0],
                scale: [1, 1.15, 1] 
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />
          </div>

          {/* Content */}
          <div className="relative z-10 w-full max-w-lg px-6">
            {/* Progress bar */}
            <div className="mb-8">
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-muted-foreground">Étape {currentStep + 1} sur {steps.length}</span>
                <button 
                  onClick={handleSkip}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Passer
                </button>
              </div>
            </div>

            {/* Step content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="text-center"
              >
                {/* Icon */}
                <motion.div
                  className={cn(
                    "w-24 h-24 mx-auto mb-8 rounded-3xl flex items-center justify-center",
                    "bg-gradient-to-br shadow-soft-lg",
                    step.color
                  )}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 200, 
                    damping: 15,
                    delay: 0.1 
                  }}
                >
                  <Icon className="w-12 h-12 text-foreground" />
                </motion.div>

                {/* Title */}
                <motion.h1
                  className="text-3xl font-bold mb-4 tracking-tight"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {step.title}
                </motion.h1>

                {/* Description */}
                <motion.p
                  className="text-lg text-muted-foreground mb-8 leading-relaxed"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {step.description}
                </motion.p>

                {/* Step indicators */}
                <motion.div
                  className="flex justify-center gap-2 mb-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  {steps.map((_, index) => (
                    <motion.div
                      key={index}
                      className={cn(
                        "h-2 rounded-full transition-all duration-300",
                        index === currentStep 
                          ? "w-8 bg-primary" 
                          : index < currentStep 
                            ? "w-2 bg-primary/50" 
                            : "w-2 bg-muted"
                      )}
                      whileHover={{ scale: 1.2 }}
                    />
                  ))}
                </motion.div>

                {/* Action button */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Button
                    onClick={handleNext}
                    size="lg"
                    className="px-8 py-6 text-lg rounded-2xl bg-surface-dark text-surface-dark-foreground hover:bg-surface-dark/90 shadow-soft-lg btn-premium"
                  >
                    {currentStep === steps.length - 1 ? (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Commencer
                      </>
                    ) : (
                      <>
                        Continuer
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Hook to check if onboarding should be shown - uses database for persistence
export function useOnboarding() {
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (!profileLoading && profile) {
      // Check database field - show onboarding only if NOT completed
      const completed = (profile as any).onboarding_completed === true;
      setShowOnboarding(!completed);
    }
  }, [profile, profileLoading]);

  const completeOnboarding = useCallback(async () => {
    setShowOnboarding(false);
    // Save to database
    if (user) {
      await updateProfile.mutateAsync({ onboarding_completed: true } as any);
    }
  }, [user, updateProfile]);

  const resetOnboarding = useCallback(async () => {
    // Reset in database
    if (user) {
      await updateProfile.mutateAsync({ onboarding_completed: false } as any);
    }
    setShowOnboarding(true);
  }, [user, updateProfile]);

  return { 
    showOnboarding, 
    isLoading: profileLoading, 
    completeOnboarding, 
    resetOnboarding 
  };
}
