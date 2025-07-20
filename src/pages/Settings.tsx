import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { PomodoroSettingsComponent } from "@/components/settings/PomodoroSettingsComponent";
import { ThemeSettings } from "@/components/settings/ThemeSettings";
import { PomodoroTimer } from "@/components/pomodoro/PomodoroTimer";
import { DeleteAccount } from "@/components/settings/DeleteAccount";

export function SettingsPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const defaultTab = location.state?.defaultTab || 'pomodoro';

  return (
    <div className="container mx-auto max-w-3xl py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
        <Link to="/" className="text-sm text-primary hover:underline">
          {t('settings.backToApp')}
        </Link>
      </div>
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pomodoro" data-gtm-id="select-settings-tab-pomodoro">{t('settings.pomodoro.title')}</TabsTrigger>
          <TabsTrigger value="appearance" data-gtm-id="select-settings-tab-appearance">{t('settings.appearance.title')}</TabsTrigger>
        </TabsList>
        <TabsContent value="pomodoro" className="mt-4 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.pomodoro.title')}</CardTitle>
              <CardDescription>{t('settings.pomodoro.description')}</CardDescription>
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
              <CardTitle>{t('settings.appearance.title')}</CardTitle>
              <CardDescription>{t('settings.appearance.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ThemeSettings />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-8">
        <DeleteAccount />
      </div>
    </div>
  );
}

export default SettingsPage;