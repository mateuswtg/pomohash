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

const loginSchema = z.object({
  identifier: z.string().min(1, 'E-mail ou usuário é obrigatório.'),
  password: z.string().min(1, 'Senha é obrigatória.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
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
        showError('Credenciais inválidas.');
        return;
      }
      emailToLogin = data;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: emailToLogin,
      password: values.password,
    });
    setLoading(false);

    if (error) {
      showError('Credenciais inválidas.');
    } else {
      showSuccess('Login realizado com sucesso!');
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md bg-muted/50 border-border/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold text-foreground">Acesse sua Conta</CardTitle>
          <CardDescription className="text-center">
            Não tem uma conta?{' '}
            <Link to="/signup" className="text-primary hover:underline">
              Cadastre-se
            </Link>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="identifier">E-mail ou Usuário</Label>
              <Input id="identifier" type="text" placeholder="seu@email.com ou seu_usuario" {...register('identifier')} />
              {errors.identifier && <p className="text-sm text-red-500">{errors.identifier.message}</p>}
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label htmlFor="password">Senha</Label>
                    <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                        Esqueceu a senha?
                    </Link>
                </div>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;