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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">Bem-vindo de volta!</CardTitle>
        </CardHeader>
        <CardContent>
          <Auth
            supabaseClient={supabase}
            appearance={{ theme: ThemeSupa }}
            providers={['google']}
            theme="light"
            localization={{
                variables: {
                    sign_in: {
                        email_label: 'Endereço de e-mail',
                        password_label: 'Sua senha',
                        email_input_placeholder: 'Seu endereço de e-mail',
                        password_input_placeholder: 'Sua senha',
                        button_label: 'Entrar',
                        social_provider_text: 'Entrar com {{provider}}',
                        link_text: 'Já tem uma conta? Entre'
                    },
                    sign_up: {
                        email_label: 'Endereço de e-mail',
                        password_label: 'Crie uma senha',
                        email_input_placeholder: 'Seu endereço de e-mail',
                        password_input_placeholder: 'Crie uma senha',
                        button_label: 'Registrar',
                        social_provider_text: 'Registrar com {{provider}}',
                        link_text: 'Não tem uma conta? Registre-se'
                    },
                    forgotten_password: {
                        email_label: 'Endereço de e-mail',
                        password_label: 'Sua senha',
                        email_input_placeholder: 'Seu endereço de e-mail',
                        button_label: 'Enviar instruções de recuperação',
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