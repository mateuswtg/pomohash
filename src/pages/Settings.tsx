import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { PomodoroSettingsComponent } from "@/components/settings/PomodoroSettingsComponent";
import { ThemeSettings } from "@/components/settings/ThemeSettings";
import { PomodoroTimer } from "@/components/pomodoro/PomodoroTimer";

export function SettingsPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const defaultTab = location.state?.defaultTab || 'pomodoro';

  return (
    <div className="container mx-auto max-w-3xl py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('settings.title', 'Configurações')}</h1>
        <Link to="/" className="text-sm text-primary hover:underline">
          {t('settings.backToApp', 'Voltar ao app')}
        </Link>
      </div>
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pomodoro">{t('settings.pomodoro.title', 'Pomodoro')}</TabsTrigger>
          <TabsTrigger value="appearance">{t('settings.appearance.title', 'Aparência')}</TabsTrigger>
        </TabsList>
        <TabsContent value="pomodoro" className="mt-4 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.pomodoro.title', 'Pomodoro')}</CardTitle>
              <CardDescription>{t('settings.pomodoro.description', 'Ajuste os tempos de foco e pausa.')}</CardDescription>
            </CardHeader>
            <CardContent>
              <PomodoroSettingsComponent />
            </CardContent>
          </Card>
          <div className="w-full max-w-2xl mx-auto">
            <PomodoroTimer />
          </div>
        </TabsContent>
        <TabsContent value="appearance" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.appearance.title', 'Aparência')}</CardTitle>
              <CardDescription>{t('settings.appearance.description', 'Personalize as cores e o tema do aplicativo.')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ThemeSettings />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default SettingsPage;