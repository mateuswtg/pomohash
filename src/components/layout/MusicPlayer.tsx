import { useMusic } from '@/context/MusicContext';
import { musicLibrary } from '@/lib/music';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { SkipForward, X, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef } from 'react';
import YouTube from 'react-youtube';
import type { YouTubePlayer } from 'react-youtube';

export function MusicPlayer() {
  const { t } = useTranslation();
  const { currentTrack, setCurrentTrack, isPlayerVisible, setIsPlayerVisible, volume, setVolume } = useMusic();
  const [activeCategory, setActiveCategory] = useState(musicLibrary[0].name);
  const playerRef = useRef<YouTubePlayer | null>(null);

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

  const onPlayerReady = (event: { target: YouTubePlayer }) => {
    playerRef.current = event.target;
    event.target.setVolume(volume);
  };

  const handleVolumeChange = (newVolume: number[]) => {
    const vol = newVolume[0];
    setVolume(vol);
    if (playerRef.current) {
      playerRef.current.setVolume(vol);
    }
  };

  const VolumeIcon = () => {
    if (volume === 0) return <VolumeX className="h-4 w-4" />;
    if (volume < 50) return <Volume1 className="h-4 w-4" />;
    return <Volume2 className="h-4 w-4" />;
  };

  return (
    <AnimatePresence>
      {isPlayerVisible && (
        <motion.div
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          transition={{ duration: 0.3 }}
          className="w-80 flex-shrink-0"
        >
          <div className="p-4 rounded-lg bg-card/80 border border-border/50 backdrop-blur-lg shadow-2xl">
            <div className="grid gap-4">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <h4 className="font-medium leading-none">{t('musicPlayer.title')}</h4>
                  <p className="text-sm text-muted-foreground">{t('musicPlayer.description')}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsPlayerVisible(false)}>
                  <X className="h-4 w-4" />
                </Button>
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
                      <div className="aspect-video rounded-md overflow-hidden bg-muted">
                        <YouTube
                          videoId={currentTrack.videoId}
                          opts={{
                            height: '100%',
                            width: '100%',
                            playerVars: { autoplay: 1, controls: 0 },
                          }}
                          onReady={onPlayerReady}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <p className="text-sm font-medium truncate pr-2">{currentTrack.title}</p>
                          <Button size="sm" variant="ghost" onClick={() => playRandomTrack(activeCategory)}>
                            <SkipForward className="h-4 w-4 mr-2" /> {t('musicPlayer.nextButton')}
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <VolumeIcon />
                          <Slider
                            defaultValue={[volume]}
                            max={100}
                            step={1}
                            onValueChange={handleVolumeChange}
                          />
                        </div>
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
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}