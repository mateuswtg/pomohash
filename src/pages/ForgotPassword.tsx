import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { showSuccess, showError } from '@/utils/toast';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GridBackground } from '@/components/layout/GridBackground';
import { motion } from 'framer-motion';

const ForgotPassword = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const forgotPasswordSchema = z.object({
    email: z.string().email(t('forgotPassword.invalidEmail')),
  });

  type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/update-password`,
    });
    setLoading(false);

    if (error) {
      showError(error.message);
    } else {
      showSuccess(t('forgotPassword.successMessage'));
    }
  };

  return (
    <GridBackground>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="bg-card/80 border-border/50 backdrop-blur-lg shadow-2xl">
          <CardHeader>
            <div className="text-center mb-4">
              <Link to="/" className="text-3xl font-bold text-primary uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
                Pomo#
              </Link>
            </div>
            <CardTitle className="text-center text-2xl font-bold text-foreground">{t('forgotPassword.title')}</CardTitle>
            <CardDescription className="text-center">
              {t('forgotPassword.description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t('forgotPassword.emailLabel')}</Label>
                <Input id="email" type="email" placeholder={t('forgotPassword.emailPlaceholder')} {...register('email')} />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('forgotPassword.submitButtonLoading') : t('forgotPassword.submitButton')}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              {t('forgotPassword.backToLogin')}{' '}
              <Link to="/login" className="underline text-primary">
                {t('forgotPassword.loginLink')}
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </GridBackground>
  );
};

export default ForgotPassword;