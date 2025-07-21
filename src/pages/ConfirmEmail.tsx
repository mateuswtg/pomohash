import { Link, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GridBackground } from '@/components/layout/GridBackground';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { MailCheck } from 'lucide-react';

const ConfirmEmail = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const email = location.state?.email;

  return (
    <GridBackground>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="bg-card/80 border-border/50 backdrop-blur-lg shadow-2xl">
          <CardHeader className="items-center text-center">
            <div className="p-3 bg-primary/10 rounded-full mb-4">
              <MailCheck className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">{t('confirmEmail.title', 'Confirme seu e-mail')}</CardTitle>
            <CardDescription>
              {email 
                ? t('confirmEmail.descriptionWithEmail', `Enviamos um link de confirmação para {{email}}. Por favor, verifique sua caixa de entrada para continuar.`, { email })
                : t('confirmEmail.description', 'Enviamos um link de confirmação para o seu e-mail. Por favor, verifique sua caixa de entrada para continuar.')
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground mb-6">
              {t('confirmEmail.spamWarning', 'Não se esqueça de verificar sua pasta de spam.')}
            </p>
            <Button asChild>
              <Link to="/">{t('confirmEmail.backButton', 'Voltar para o aplicativo')}</Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </GridBackground>
  );
};

export default ConfirmEmail;