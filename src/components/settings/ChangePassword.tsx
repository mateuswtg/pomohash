import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { showSuccess, showError } from '@/utils/toast';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function ChangePassword() {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);

  const changePasswordSchema = z.object({
    password: z.string().min(6, t('updatePassword.passwordMinChars')),
    confirmPassword: z.string().min(6, t('updatePassword.passwordMinChars')),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t('updatePassword.passwordsDoNotMatch'),
    path: ["confirmPassword"],
  });

  type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setSaving(false);

    if (error) {
      showError(error.message);
    } else {
      showSuccess(t('profile.passwordUpdateSuccess', 'Senha atualizada com sucesso!'));
      reset();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('profile.changePasswordTitle', 'Alterar Senha')}</CardTitle>
        <CardDescription>{t('profile.changePasswordDescription', 'Defina uma nova senha para sua conta.')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new_password">{t('profile.newPasswordLabel', 'Nova Senha')}</Label>
            <Input id="new_password" type="password" {...register('password')} />
            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm_password">{t('profile.confirmPasswordLabel', 'Confirmar Nova Senha')}</Label>
            <Input id="confirm_password" type="password" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>}
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? t('profile.savingButton', 'Salvando...') : t('profile.savePasswordButton', 'Salvar Nova Senha')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}