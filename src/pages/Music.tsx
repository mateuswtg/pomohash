import { MusicPlayer } from "@/components/layout/MusicPlayer";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function MusicPage() {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      <div className="w-full max-w-md">
        <div className="flex justify-end mb-4">
          <Link to="/" className="text-sm text-primary hover:underline">
            {t('music.backToApp', 'Voltar ao app')}
          </Link>
        </div>
        <MusicPlayer />
      </div>
    </div>
  );
}

export default MusicPage;