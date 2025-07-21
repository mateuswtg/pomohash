import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { showSuccess, showError } from '@/utils/toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { DeleteAccount } from '@/components/settings/DeleteAccount';
import { ChangePassword } from '@/components/settings/ChangePassword';

const Profile = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const profileSchema = z.object({
    username: z.string().min(3, t('profile.usernameMinChars')),
    full_name: z.string().min(3, t('profile.fullNameMinChars')),
  });

  type ProfileFormValues = z.infer<typeof profileSchema>;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('username, full_name')
        .eq('id', user.id)
        .single();
      
      if (error) {
        showError(t('profile.loadError'));
      } else if (data) {
        reset(data);
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user, reset, t]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ username: values.username, full_name: values.full_name, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    setSaving(false);

    if (error) {
      showError(error.message);
    } else {
      showSuccess(t('profile.updateSuccess'));
    }
  };

  return (
    <div className="flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="bg-card/80 border-border/50 backdrop-blur-lg shadow-2xl">
          <CardHeader>
            <CardTitle className="text-center text-2xl font-bold text-foreground">{t('profile.title')}</CardTitle>
            <CardDescription className="text-center">
              {t('profile.description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t('profile.emailLabel')}</Label>
                  <Input id="email" type="email" value={user?.email || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">{t('profile.usernameLabel')}</Label>
                  <Input id="username" {...register('username')} />
                  {errors.username && <p className="text-sm text-red-500">{errors.username.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="full_name">{t('profile.fullNameLabel')}</Label>
                  <Input id="full_name" {...register('full_name')} />
                  {errors.full_name && <p className="text-sm text-red-500">{errors.full_name.message}</p>}
                </div>
                <Button type="submit" className="w-full" disabled={saving} data-gtm-id="submit-save-profile">
                  {saving ? t('profile.submitButtonLoading') : t('profile.submitButton')}
                </Button>
              </form>
            )}
            <div className="mt-4 text-center text-sm">
              <Link to="/" className="underline text-primary">
                {t('profile.backToPomodoro')}
              </Link>
            </div>
          </CardContent>
        </Card>
        <div className="mt-8">
          <ChangePassword />
        </div>
        <div className="mt-8">
          <DeleteAccount />
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;