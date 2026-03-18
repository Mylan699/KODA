import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  Target, 
  Zap, 
  BarChart3,
  FolderKanban,
  Timer,
  Sparkles,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import logoKoda from '@/assets/logo-koda.png';
import { useLanguage } from '@/hooks/useLanguage';
import { useTheme } from 'next-themes';

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1
    }
  }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 }
};

const slideInLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0 }
};

const slideInRight = {
  hidden: { opacity: 0, x: 60 },
  visible: { opacity: 1, x: 0 }
};

// Floating animation component
const FloatingOrb = ({ className, delay = 0 }: { className: string; delay?: number }) => (
  <motion.div
    className={className}
    animate={{
      y: [0, -20, 0],
      scale: [1, 1.1, 1],
      opacity: [0.5, 0.8, 0.5]
    }}
    transition={{
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut",
      delay
    }}
  />
);

const features = [
  {
    icon: Timer,
    titleKey: 'landing.feature1Title',
    descKey: 'landing.feature1Desc',
  },
  {
    icon: FolderKanban,
    titleKey: 'landing.feature2Title',
    descKey: 'landing.feature2Desc',
  },
  {
    icon: BarChart3,
    titleKey: 'landing.feature3Title',
    descKey: 'landing.feature3Desc',
  },
  {
    icon: Target,
    titleKey: 'landing.feature4Title',
    descKey: 'landing.feature4Desc',
  },
];

const benefits = [
  'landing.benefit1',
  'landing.benefit2',
  'landing.benefit3',
  'landing.benefit4',
  'landing.benefit5',
];

const stats = [
  { value: '2x', labelKey: 'landing.stat1' },
  { value: '45min', labelKey: 'landing.stat2' },
  { value: '100%', labelKey: 'landing.stat3' },
];

export default function Landing() {
  const { t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll();
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  // Parallax transforms
  const heroY = useTransform(heroScrollProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(heroScrollProgress, [0, 0.8], [1, 0]);
  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, 300]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <FloatingOrb 
          className="absolute top-20 left-[10%] w-72 h-72 rounded-full bg-primary/10 blur-3xl" 
          delay={0} 
        />
        <FloatingOrb 
          className="absolute top-40 right-[15%] w-96 h-96 rounded-full bg-primary/5 blur-3xl" 
          delay={2} 
        />
        <FloatingOrb 
          className="absolute bottom-40 left-[20%] w-64 h-64 rounded-full bg-success/10 blur-3xl" 
          delay={4} 
        />
        <motion.div 
          className="absolute top-1/2 right-[5%] w-48 h-48 rounded-full bg-warning/10 blur-2xl"
          style={{ y: backgroundY }}
        />
      </div>

      {/* Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-2xl border-b border-border/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div 
              className="flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <img src={logoKoda} alt="KODA" className="h-8 w-auto" />
            </motion.div>
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <motion.button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Toggle theme"
              >
                <motion.div
                  key={theme}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {theme === 'dark' ? (
                    <Sun className="h-5 w-5 text-primary" />
                  ) : (
                    <Moon className="h-5 w-5 text-muted-foreground" />
                  )}
                </motion.div>
              </motion.button>

              <Link to="/auth">
                <Button variant="ghost" className="hidden sm:inline-flex hover:bg-primary/5">
                  {t('landing.login')}
                </Button>
              </Link>
              <Link to="/auth">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                  <Button className="rounded-full gap-2 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-shadow">
                    {t('landing.getStarted')}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section with Parallax */}
      <section ref={heroRef} className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <motion.div 
          className="max-w-7xl mx-auto"
          style={{ y: heroY, opacity: heroOpacity }}
        >
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 backdrop-blur-sm border border-primary/20"
            >
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.div>
              <span className="text-sm font-medium">{t('landing.badge')}</span>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6"
            >
              {t('landing.heroTitle1')}{' '}
              <motion.span 
                className="text-primary inline-block"
                animate={{ 
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
                }}
                transition={{ duration: 5, repeat: Infinity }}
                style={{
                  backgroundImage: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary)/0.7), hsl(var(--primary)))",
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                }}
              >
                {t('landing.heroTitle2')}
              </motion.span>
              <br />
              {t('landing.heroTitle3')}
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              {t('landing.heroDesc')}
            </motion.p>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <motion.div variants={fadeInUp}>
                <Link to="/auth">
                  <motion.div 
                    whileHover={{ scale: 1.05, y: -2 }} 
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <Button size="lg" className="rounded-full gap-2 text-lg px-8 shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 transition-all">
                      {t('landing.startFree')}
                      <motion.div
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <ArrowRight className="h-5 w-5" />
                      </motion.div>
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
              <motion.div 
                variants={fadeInUp}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Shield className="h-4 w-4" />
                {t('landing.noCard')}
              </motion.div>
            </motion.div>
          </div>

          {/* Hero Visual with enhanced animations */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
            className="mt-16 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 pointer-events-none" />
            <motion.div 
              className="relative mx-auto max-w-5xl"
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="bg-card/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-border/50 overflow-hidden">
                <div className="bg-muted/50 px-4 py-3 border-b border-border/50 flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <motion.div 
                      className="w-3 h-3 rounded-full bg-destructive/60"
                      whileHover={{ scale: 1.2 }}
                    />
                    <motion.div 
                      className="w-3 h-3 rounded-full bg-warning/60"
                      whileHover={{ scale: 1.2 }}
                    />
                    <motion.div 
                      className="w-3 h-3 rounded-full bg-success/60"
                      whileHover={{ scale: 1.2 }}
                    />
                  </div>
                  <div className="flex-1 text-center text-xs text-muted-foreground">KODA Dashboard</div>
                </div>
                <div className="p-8 bg-gradient-to-br from-muted/30 to-muted/10">
                  <motion.div 
                    className="grid grid-cols-3 gap-4"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    {/* Mock Dashboard Cards with stagger */}
                    <motion.div 
                      variants={scaleIn}
                      className="col-span-2 bg-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-4 w-32 bg-foreground/10 rounded-full" />
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                          <Timer className="h-5 w-5 text-primary" />
                        </motion.div>
                      </div>
                      <motion.div 
                        className="text-4xl font-bold text-primary mb-2"
                        animate={{ opacity: [1, 0.7, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        25:00
                      </motion.div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-primary rounded-full"
                          initial={{ width: 0 }}
                          whileInView={{ width: "75%" }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                      </div>
                    </motion.div>
                    <motion.div variants={scaleIn} className="bg-card rounded-2xl p-6 shadow-lg">
                      <div className="h-4 w-20 bg-foreground/10 rounded-full mb-4" />
                      <div className="space-y-2">
                        {[100, 75, 50].map((w, i) => (
                          <motion.div
                            key={i}
                            className={`h-3 rounded-full ${i === 0 ? 'bg-success/20' : i === 1 ? 'bg-warning/20' : 'bg-muted'}`}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${w}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: i * 0.2 }}
                          />
                        ))}
                      </div>
                    </motion.div>
                    <motion.div variants={scaleIn} className="bg-card rounded-2xl p-6 shadow-lg">
                      <div className="h-4 w-24 bg-foreground/10 rounded-full mb-4" />
                      <div className="flex items-end gap-1 h-16">
                        {[40, 60, 35, 80, 55, 70, 45].map((h, i) => (
                          <motion.div 
                            key={i} 
                            className="flex-1 bg-primary/20 rounded-t-sm" 
                            initial={{ height: 0 }}
                            whileInView={{ height: `${h}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.1 }}
                          />
                        ))}
                      </div>
                    </motion.div>
                    <motion.div variants={scaleIn} className="col-span-2 bg-card rounded-2xl p-6 shadow-lg">
                      <div className="flex items-center gap-3 mb-4">
                        <FolderKanban className="h-5 w-5 text-primary" />
                        <div className="h-4 w-28 bg-foreground/10 rounded-full" />
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {['À faire', 'En cours', 'Terminé'].map((col, i) => (
                          <motion.div 
                            key={col} 
                            className="space-y-2"
                            variants={fadeInUp}
                          >
                            <div className="text-xs text-muted-foreground">{col}</div>
                            {[1, 2].slice(0, i === 2 ? 1 : 2).map((_, j) => (
                              <motion.div 
                                key={j} 
                                className="bg-muted/50 rounded-lg p-3"
                                whileHover={{ scale: 1.02, y: -2 }}
                                transition={{ type: "spring", stiffness: 300 }}
                              >
                                <div className="h-2 w-full bg-foreground/10 rounded-full mb-2" />
                                <div className="h-2 w-2/3 bg-foreground/5 rounded-full" />
                              </motion.div>
                            ))}
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
            {/* Decorative elements */}
            <motion.div 
              className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/5 blur-3xl rounded-full"
              animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.7, 0.5] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                variants={scaleIn}
                className="text-center"
              >
                <motion.div 
                  className="text-4xl sm:text-5xl font-bold text-primary mb-2"
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-muted-foreground">{t(stat.labelKey)}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="py-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t('landing.featuresTitle')}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('landing.featuresDesc')}
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {features.map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="group bg-card/80 backdrop-blur-sm rounded-2xl p-8 border border-border/50 hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300"
              >
                <motion.div 
                  className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors"
                  whileHover={{ rotate: 5, scale: 1.1 }}
                >
                  <feature.icon className="h-6 w-6 text-primary" />
                </motion.div>
                <h3 className="text-xl font-semibold mb-3">{t(feature.titleKey)}</h3>
                <p className="text-muted-foreground">{t(feature.descKey)}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30 relative overflow-hidden">
        <FloatingOrb className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-primary/5 blur-3xl" delay={1} />
        
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              variants={slideInLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">{t('landing.benefitsTitle')}</h2>
              <p className="text-lg text-muted-foreground mb-8">
                {t('landing.benefitsDesc')}
              </p>
              <motion.ul 
                className="space-y-4"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {benefits.map((benefit, i) => (
                  <motion.li
                    key={i}
                    variants={fadeInUp}
                    className="flex items-center gap-3"
                  >
                    <motion.div 
                      className="h-6 w-6 rounded-full bg-success/10 flex items-center justify-center"
                      whileHover={{ scale: 1.2, rotate: 360 }}
                      transition={{ duration: 0.4 }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    </motion.div>
                    <span>{t(benefit)}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>

            <motion.div
              variants={slideInRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <motion.div 
                className="bg-card/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-border/50"
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <motion.div 
                    className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Zap className="h-7 w-7 text-primary" />
                  </motion.div>
                  <div>
                    <div className="font-semibold text-lg">{t('landing.focusMode')}</div>
                    <div className="text-sm text-muted-foreground">{t('landing.focusModeDesc')}</div>
                  </div>
                </div>
                <motion.div 
                  className="text-6xl font-bold text-center py-8 text-primary"
                  animate={{ opacity: [1, 0.7, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  25:00
                </motion.div>
                <div className="h-3 bg-muted rounded-full overflow-hidden mb-6">
                  <motion.div 
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    whileInView={{ width: '60%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                  />
                </div>
                <div className="flex justify-center gap-3">
                  <motion.div 
                    className="px-4 py-2 rounded-full bg-success/10 text-success text-sm font-medium"
                    whileHover={{ scale: 1.05 }}
                  >
                    +45min {t('landing.today')}
                  </motion.div>
                  <motion.div 
                    className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
                    whileHover={{ scale: 1.05 }}
                  >
                    🔥 5 {t('landing.dayStreak')}
                  </motion.div>
                </div>
              </motion.div>
              <motion.div 
                className="absolute -z-10 inset-0 bg-primary/20 blur-3xl rounded-full"
                animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 6, repeat: Infinity }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">{t('landing.ctaTitle')}</h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
              {t('landing.ctaDesc')}
            </p>
            <Link to="/auth">
              <motion.div
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Button size="lg" className="rounded-full gap-2 text-lg px-10 shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 transition-all">
                  {t('landing.getStarted')}
                  <motion.div
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ArrowRight className="h-5 w-5" />
                  </motion.div>
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border/50 bg-background/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="flex flex-col sm:flex-row items-center justify-between gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-2">
              <img src={logoKoda} alt="KODA" className="h-6 w-auto" />
              <span className="text-sm text-muted-foreground">© 2024 KODA. {t('landing.allRights')}</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">{t('auth.privacy')}</a>
              <a href="#" className="hover:text-foreground transition-colors">{t('auth.terms')}</a>
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  );
}
