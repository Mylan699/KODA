import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, User, Mail, Phone, Calendar, Loader2, Briefcase } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useUpdateProfile } from '@/hooks/useData';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function ProfileEditor() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [firstName, setFirstName] = useState(profile?.first_name || '');
  const [lastName, setLastName] = useState(profile?.last_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [profession, setProfession] = useState((profile as any)?.profession || '');
  const [isUploading, setIsUploading] = useState(false);

  // Sync state when profile loads
  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setFirstName(profile.first_name || '');
      setLastName(profile.last_name || '');
      setPhone(profile.phone || '');
      setProfession((profile as any)?.profession || '');
    }
  }, [profile]);

  const initials = (displayName || firstName || user?.email?.split('@')[0] || 'U').slice(0, 2).toUpperCase();

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error(t('profileEditor.selectImage'));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('profileEditor.imageTooLarge'));
      return;
    }

    setIsUploading(true);

    try {
      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with new avatar URL
      updateProfile.mutate({ avatar_url: publicUrl });
      toast.success(t('profileEditor.photoUpdated'));
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error(t('profileEditor.uploadError'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveProfile = () => {
    updateProfile.mutate({
      display_name: displayName || null,
      first_name: firstName || null,
      last_name: lastName || null,
      phone: phone || null,
      profession: profession || null,
    }, {
      onSuccess: () => {
        toast.success(t('profileEditor.saved'));
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="soft-card p-6"
    >
      <h3 className="text-lg font-semibold tracking-heading mb-6">{t('profileEditor.title')}</h3>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Avatar Section */}
        <div className="flex flex-col items-center gap-4">
          <motion.div 
            className="relative group cursor-pointer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAvatarClick}
          >
            <Avatar className="h-28 w-28 ring-4 ring-muted">
              <AvatarImage src={profile?.avatar_url || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            
            {/* Overlay */}
            <motion.div 
              className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              initial={false}
            >
              {isUploading ? (
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              ) : (
                <Camera className="h-6 w-6 text-white" />
              )}
            </motion.div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </motion.div>
          
          <p className="text-xs text-muted-foreground text-center">
            {t('profileEditor.changePhoto')}<br />{t('profileEditor.profilePhoto')}
          </p>
        </div>

        {/* Form Section */}
        <div className="flex-1 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="display-name" className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                {t('profileEditor.displayName')}
              </Label>
              <Input
                id="display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t('profileEditor.displayNamePlaceholder')}
                className="bg-muted/50 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {t('profileEditor.email')}
              </Label>
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="bg-muted/30 rounded-xl text-muted-foreground"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="first-name" className="flex items-center gap-2">
                {t('profileEditor.firstName')}
              </Label>
              <Input
                id="first-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={t('profileEditor.firstNamePlaceholder')}
                className="bg-muted/50 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="last-name" className="flex items-center gap-2">
                {t('profileEditor.lastName')}
              </Label>
              <Input
                id="last-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={t('profileEditor.lastNamePlaceholder')}
                className="bg-muted/50 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                {t('profileEditor.phone')}
              </Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('profileEditor.phonePlaceholder')}
                className="bg-muted/50 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="profession" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                {t('profileEditor.profession')}
              </Label>
              <Input
                id="profession"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder={t('profileEditor.professionPlaceholder')}
                className="bg-muted/50 rounded-xl"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dob" className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                {t('profileEditor.dob')}
              </Label>
              <Input
                id="dob"
                value={profile?.date_of_birth || ''}
                disabled
                className="bg-muted/30 rounded-xl text-muted-foreground"
              />
            </div>
          </div>
          
          <div className="pt-2">
            <Button 
              onClick={handleSaveProfile}
              disabled={updateProfile.isPending}
              className="rounded-full"
            >
              {updateProfile.isPending && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              {t('profileEditor.save')}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
