import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, Loader2, User, Phone, Calendar, Eye, EyeOff, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { z } from 'zod';
import kodaLogo from '@/assets/logo-koda.png';
import { useLanguage } from '@/hooks/useLanguage';

const Auth = () => {
  const { t } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const passwordRequirements = [
    { label: t('auth.passwordMin'), test: (p: string) => p.length >= 8 },
    { label: t('auth.passwordUpper'), test: (p: string) => /[A-Z]/.test(p) },
    { label: t('auth.passwordLower'), test: (p: string) => /[a-z]/.test(p) },
    { label: t('auth.passwordNumber'), test: (p: string) => /[0-9]/.test(p) },
    { label: t('auth.passwordSpecial'), test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setErrors({ email: !loginEmail ? t('auth.invalidEmail') : '', password: !loginPassword ? t('auth.passwordRequired') : '' });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const { error } = await signIn(loginEmail, loginPassword);
      if (error) {
        toast.error(error.message.includes('Invalid login credentials') ? t('auth.invalidCredentials') : error.message);
      } else {
        toast.success(t('auth.welcomeBack'));
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!firstName) newErrors.firstName = t('auth.firstNameRequired');
    if (!lastName) newErrors.lastName = t('auth.lastNameRequired');
    if (!dateOfBirth) newErrors.dateOfBirth = t('auth.dobRequired');
    if (!email && !phone) newErrors.email = t('auth.emailOrPhoneRequired');
    if (password !== confirmPassword) newErrors.confirmPassword = t('auth.passwordMismatch');
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }
    setErrors({});
    setLoading(true);
    try {
      const signupEmail = email || `${phone}@phone.focusflow.app`;
      const { error } = await signUp(signupEmail, password, { first_name: firstName, last_name: lastName, date_of_birth: dateOfBirth, phone: phone || null });
      if (error) {
        toast.error(error.message.includes('already registered') ? t('auth.emailTaken') : error.message);
      } else {
        toast.success(t('auth.accountCreated'));
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForms = () => {
    setErrors({});
    setLoginEmail(''); setLoginPassword(''); setFirstName(''); setLastName('');
    setDateOfBirth(''); setEmail(''); setPhone(''); setPassword(''); setConfirmPassword('');
  };

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-muted via-muted/80 to-muted/60 dark:from-muted/30 dark:via-muted/20 dark:to-muted/10" />
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-success/10 blur-3xl" />
        <div className="relative z-10 p-12 flex flex-col justify-between w-full">
          <div className="flex items-center gap-3">
            <img src={kodaLogo} alt="KODA" className="h-11 w-11 rounded-xl object-contain" />
            <span className="font-bold text-xl tracking-[0.2em] uppercase text-foreground">KODA</span>
          </div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-6">
            <h1 className="text-5xl font-bold leading-tight tracking-tight text-foreground">
              {t('auth.tagline')}<br /><span className="text-primary">{t('auth.taglineAction')}</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md leading-relaxed">{t('auth.taglineDesc')}</p>
          </motion.div>
          <div className="text-sm text-muted-foreground">{t('auth.copyright')}</div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <img src={kodaLogo} alt="KODA" className="h-11 w-11 rounded-xl object-contain" />
            <span className="font-bold text-xl tracking-[0.2em] uppercase">KODA</span>
          </div>

          <div className="soft-card p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold tracking-tight">{isLogin ? t('auth.welcome') : t('auth.welcomeSignup')}</h2>
              <p className="text-muted-foreground mt-2 text-sm">{isLogin ? t('auth.subtitle') : t('auth.subtitleSignup')}</p>
            </div>

            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.form key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleLogin} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">{t('auth.email')}</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input id="login-email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="pl-11 h-12 rounded-xl bg-muted/50 border-0" disabled={loading} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">{t('auth.password')}</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input id="login-password" type={showPassword ? 'text' : 'password'} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="pl-11 pr-11 h-12 rounded-xl bg-muted/50 border-0" disabled={loading} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-12 rounded-xl" disabled={loading}>{loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>{t('auth.login')}<ArrowRight className="ml-2 h-4 w-4" /></>}</Button>
                </motion.form>
              ) : (
                <motion.form key="signup" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={handleSignup} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2"><Label>{t('auth.firstName')} *</Label><div className="relative"><User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="pl-11 h-11 rounded-xl bg-muted/50 border-0" disabled={loading} /></div>{errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}</div>
                    <div className="space-y-2"><Label>{t('auth.lastName')} *</Label><Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="h-11 rounded-xl bg-muted/50 border-0" disabled={loading} />{errors.lastName && <p className="text-xs text-destructive">{errors.lastName}</p>}</div>
                  </div>
                  <div className="space-y-2"><Label>{t('auth.dateOfBirth')} *</Label><div className="relative"><Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="pl-11 h-11 rounded-xl bg-muted/50 border-0" disabled={loading} max={new Date().toISOString().split('T')[0]} /></div>{errors.dateOfBirth && <p className="text-xs text-destructive">{errors.dateOfBirth}</p>}</div>
                  <div className="space-y-2"><Label>{t('auth.email')} {!phone && '*'}</Label><div className="relative"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-11 h-11 rounded-xl bg-muted/50 border-0" disabled={loading} /></div>{errors.email && <p className="text-xs text-destructive">{errors.email}</p>}</div>
                  <div className="space-y-2"><Label>{t('auth.phone')} {!email && '*'}</Label><div className="relative"><Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="pl-11 h-11 rounded-xl bg-muted/50 border-0" disabled={loading} /></div><p className="text-xs text-muted-foreground">{t('auth.phoneOptional')}</p></div>
                  <div className="space-y-2"><Label>{t('auth.password')} *</Label><div className="relative"><Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="pl-11 pr-11 h-11 rounded-xl bg-muted/50 border-0" disabled={loading} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>{password && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-1 mt-2 p-3 rounded-xl bg-muted/30">{passwordRequirements.map((req) => { const isValid = req.test(password); return <div key={req.label} className="flex items-center gap-1.5 text-xs">{isValid ? <Check className="h-3 w-3 text-success" /> : <X className="h-3 w-3 text-muted-foreground" />}<span className={isValid ? 'text-success' : 'text-muted-foreground'}>{req.label}</span></div>; })}</motion.div>}</div>
                  <div className="space-y-2"><Label>{t('auth.confirmPassword')} *</Label><div className="relative"><Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-11 pr-11 h-11 rounded-xl bg-muted/50 border-0" disabled={loading} /><button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>{errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}</div>
                  <Button type="submit" className="w-full h-12 rounded-xl mt-2" disabled={loading}>{loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>{t('auth.signup')}<ArrowRight className="ml-2 h-4 w-4" /></>}</Button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                {isLogin ? t('auth.noAccount') : t('auth.hasAccount')}
                <button type="button" onClick={() => { setIsLogin(!isLogin); resetForms(); }} className="ml-1 text-primary font-medium hover:underline" disabled={loading}>{isLogin ? t('auth.signup') : t('auth.login')}</button>
              </p>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-muted-foreground">{t('auth.terms')} • {t('auth.privacy')}</p>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
