import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Login = () => {
  const { session } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (session) {
      navigate('/');
    }
  }, [session, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md bg-muted/50 border-border/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold text-foreground">Acesse sua Conta</CardTitle>
        </CardHeader>
        <CardContent>
          <Auth
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: 'hsl(325, 100%, 45%)',
                    brandAccent: 'hsl(325, 100%, 55%)',
                    defaultButtonBackground: 'hsl(240, 3.7%, 15.9%)',
                    defaultButtonBackgroundHover: 'hsl(240, 3.7%, 20%)',
                    inputBackground: 'hsl(240, 3.7%, 10%)',
                    inputBorder: 'hsl(240, 3.7%, 25%)',
                  },
                  radii: {
                    inputBorderRadius: '8px',
                    buttonBorderRadius: '8px',
                  }
                },
              },
            }}
            providers={['google']}
            theme="dark"
            localization={{
                variables: {
                    sign_in: {
                        email_label: 'Endereço de e-mail',
                        password_label: 'Sua senha',
                        button_label: 'Entrar',
                        social_provider_text: 'Entrar com {{provider}}',
                        link_text: 'Já tem uma conta? Entre'
                    },
                    sign_up: {
                        email_label: 'Endereço de e-mail',
                        password_label: 'Crie uma senha',
                        button_label: 'Registrar',
                        social_provider_text: 'Registrar com {{provider}}',
                        link_text: 'Não tem uma conta? Registre-se'
                    },
                    forgotten_password: {
                        email_label: 'Endereço de e-mail',
                        button_label: 'Enviar instruções',
                        link_text: 'Esqueceu sua senha?'
                    }
                }
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;