import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { showSuccess, showError } from '@/utils/toast';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GridBackground } from '@/components/layout/GridBackground';
import { motion } from 'framer-motion';

const UpdatePassword = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const updatePasswordSchema = z.object({
    password: z.string().min(6, t('updatePassword.passwordMinChars')),
    confirmPassword: z.string().min(6, t('updatePassword.passwordMinChars')),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t('updatePassword.passwordsDoNotMatch'),
    path: ["confirmPassword"],
  });

  type UpdatePasswordFormValues = z.infer<typeof updatePasswordSchema>;

  const { register, handleSubmit, formState: { errors } } = useForm<UpdatePasswordFormValues>({
    resolver: zodResolver(updatePasswordSchema),
  });

  const onSubmit = async (values: UpdatePasswordFormValues) => {
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setLoading(false);

    if (error) {
      showError(error.message);
    } else {
      showSuccess(t('updatePassword.successMessage'));
      navigate('/login');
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
            <CardTitle className="text-center text-2xl font-bold text-foreground">{t('updatePassword.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{t('updatePassword.passwordLabel')}</Label>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('updatePassword.confirmPasswordLabel')}</Label>
                <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
                {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t('updatePassword.submitButtonLoading') : t('updatePassword.submitButton')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </GridBackground>
  );
};

export default UpdatePassword;