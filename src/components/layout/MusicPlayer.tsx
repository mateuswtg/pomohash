import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Music, SkipForward } from 'lucide-react';
import { musicLibrary, MusicTrack } from '@/lib/music';
import { useTranslation } from 'react-i18next';

export function MusicPlayer() {
  const { t } = useTranslation();
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [activeCategory, setActiveCategory] = useState(musicLibrary[0].name);

  const playRandomTrack = (categoryName: string) => {
    const category = musicLibrary.find(c => c.name === categoryName);
    if (category && category.tracks.length > 0) {
      const randomIndex = Math.floor(Math.random() * category.tracks.length);
      setCurrentTrack(category.tracks[randomIndex]);
    }
  };

  const handleCategoryChange = (categoryName: string) => {
    setActiveCategory(categoryName);
    playRandomTrack(categoryName);
  };

  return (
    <Popover onOpenChange={(open) => !open && setCurrentTrack(null)}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <Music className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('musicPlayer.title')}</h4>
            <p className="text-sm text-muted-foreground">
              {t('musicPlayer.description')}
            </p>
          </div>
          <Tabs value={activeCategory} onValueChange={handleCategoryChange} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="Lofi Brasileiro" className="text-xs px-1">{t('musicPlayer.categoryLofi')}</TabsTrigger>
              <TabsTrigger value="Músicas Calmas" className="text-xs px-1">{t('musicPlayer.categoryCalm')}</TabsTrigger>
              <TabsTrigger value="Sons da Natureza" className="text-xs px-1">{t('musicPlayer.categoryNature')}</TabsTrigger>
              <TabsTrigger value="Ruído Branco" className="text-xs px-1">{t('musicPlayer.categoryWhiteNoise')}</TabsTrigger>
            </TabsList>
            <div className="pt-4">
              {currentTrack ? (
                <div className="space-y-2">
                  <div className="aspect-video">
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${currentTrack.videoId}?autoplay=1`}
                      title={currentTrack.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-medium truncate">{currentTrack.title}</p>
                    <Button size="sm" variant="ghost" onClick={() => playRandomTrack(activeCategory)}>
                      <SkipForward className="h-4 w-4 mr-2" /> {t('musicPlayer.nextButton')}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center text-sm text-muted-foreground py-8">
                  <Button onClick={() => playRandomTrack(activeCategory)}>
                    {t('musicPlayer.startButton')}
                  </Button>
                </div>
              )}
            </div>
          </Tabs>
        </div>
      </PopoverContent>
    </Popover>
  );
}