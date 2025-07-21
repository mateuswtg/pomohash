import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showError, showSuccess } from '@/utils/toast';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pushToDataLayer } from '@/lib/gtm';
import { GridBackground } from '@/components/layout/GridBackground';
import { motion } from 'framer-motion';

const SignUp = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const signUpSchema = z.object({
    fullName: z.string().min(3, t('signup.fullNameMinChars')),
    username: z.string().min(3, t('signup.usernameMinChars')),
    email: z.string().email(t('signup.invalidEmail')),
    password: z.string().min(6, t('signup.passwordMinChars')),
    dateOfBirth: z.string().refine((val) => !isNaN(Date.parse(val)), { message: t('signup.invalidDob') }),
    referralSource: z.string().min(1, { message: t('signup.referralRequired') }),
  });

  type SignUpFormValues = z.infer<typeof signUpSchema>;

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (values: SignUpFormValues) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: 'https://pomohash.com',
        data: {
          full_name: values.fullName,
          username: values.username,
          date_of_birth: values.dateOfBirth,
          referral_source: values.referralSource,
        },
      },
    });
    setLoading(false);

    if (error) {
      showError(error.message);
    } else {
      pushToDataLayer({
        event_name: 'sign_up',
        method: 'email',
        user_id: data.user?.id,
        referral_source: values.referralSource,
      });
      showSuccess(t('signup.successMessage'));
      navigate('/confirm-email', { state: { email: values.email } });
    }
  };

  return (
    <GridBackground>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="bg-card/80 border-border/50 backdrop-blur-lg shadow-2xl">
          <CardHeader>
            <div className="text-center mb-4">
              <Link to="/" className="text-3xl font-bold text-primary uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
                Pomo#
              </Link>
            </div>
            <CardTitle className="text-center text-2xl font-bold text-foreground">{t('signup.title')}</CardTitle>
            <CardDescription className="text-center">
              {t('signup.description')}{' '}
              <Link to="/login" className="text-primary hover:underline" data-gtm-id="navigate-login-from-signup">
                {t('signup.loginLink')}
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">{t('signup.fullNameLabel')}</Label>
                  <Input id="fullName" {...register('fullName')} />
                  {errors.fullName && <p className="text-sm text-red-500">{errors.fullName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">{t('signup.usernameLabel')}</Label>
                  <Input id="username" {...register('username')} />
                  {errors.username && <p className="text-sm text-red-500">{errors.username.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t('signup.emailLabel')}</Label>
                <Input id="email" type="email" {...register('email')} />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t('signup.passwordLabel')}</Label>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">{t('signup.dobLabel')}</Label>
                  <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
                  {errors.dateOfBirth && <p className="text-sm text-red-500">{errors.dateOfBirth.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>{t('signup.referralLabel')}</Label>
                  <Select onValueChange={(value) => setValue('referralSource', value)} {...register('referralSource')}>
                    <SelectTrigger data-gtm-id="open-referral-source">
                      <SelectValue placeholder={t('signup.referralPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="social_media">{t('signup.referralOptions.social_media')}</SelectItem>
                      <SelectItem value="friends">{t('signup.referralOptions.friends')}</SelectItem>
                      <SelectItem value="google">{t('signup.referralOptions.google')}</SelectItem>
                      <SelectItem value="other">{t('signup.referralOptions.other')}</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.referralSource && <p className="text-sm text-red-500">{errors.referralSource.message}</p>}
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading} data-gtm-id="submit-signup">
                {loading ? t('signup.submitButtonLoading') : t('signup.submitButton')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </GridBackground>
  );
};

export default SignUp;