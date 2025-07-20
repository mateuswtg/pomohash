import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { showError, showSuccess } from '@/utils/toast';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pushToDataLayer } from '@/lib/gtm';
import { GridBackground } from '@/components/layout/GridBackground';
import { motion } from 'framer-motion';

const loginFormSchema = z.object({
  identifier: z.string(),
  password: z.string(),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const refinedLoginSchema = loginFormSchema.superRefine((data, ctx) => {
    if (data.identifier.length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['identifier'],
        message: t('login.identifierRequired'),
      });
    }
    if (data.password.length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: t('login.passwordRequired'),
      });
    }
  });

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(refinedLoginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    let emailToLogin = values.identifier;

    const isEmail = z.string().email().safeParse(values.identifier).success;

    if (!isEmail) {
      const { data, error: rpcError } = await supabase
        .rpc('get_email_by_username', { p_username: values.identifier });

      if (rpcError || !data) {
        setLoading(false);
        showError(t('login.invalidCredentialsError'));
        return;
      }
      emailToLogin = data;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailToLogin,
      password: values.password,
    });
    setLoading(false);

    if (error) {
      showError(t('login.invalidCredentialsError'));
    } else {
      pushToDataLayer({
        event_name: 'login',
        method: 'email',
        user_id: data.user?.id,
      });
      showSuccess(t('login.successMessage'));
      navigate('/');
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
            <CardTitle className="text-center text-2xl font-bold text-foreground">{t('login.title')}</CardTitle>
            <CardDescription className="text-center">
              {t('login.description')}{' '}
              <Link to="/signup" className="text-primary hover:underline" data-gtm-id="navigate-signup-from-login">
                {t('login.signupLink')}
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">{t('login.identifierLabel')}</Label>
                <Input id="identifier" type="text" placeholder={t('login.identifierPlaceholder')} {...register('identifier')} />
                {errors.identifier && <p className="text-sm text-red-500">{errors.identifier.message}</p>}
              </div>
              <div className="space-y-2">
                  <div className="flex items-center justify-between">
                      <Label htmlFor="password">{t('login.passwordLabel')}</Label>
                      <Link to="/forgot-password" className="text-sm text-primary hover:underline" data-gtm-id="navigate-forgot-password">
                          {t('login.forgotPasswordLink')}
                      </Link>
                  </div>
                <Input id="password" type="password" {...register('password')} />
                {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={loading} data-gtm-id="submit-login">
                {loading ? t('login.submitButtonLoading') : t('login.submitButton')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </GridBackground>
  );
};

export default Login;