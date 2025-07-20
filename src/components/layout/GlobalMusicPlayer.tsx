import { useMusic } from '@/context/MusicContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/button';
import { X, ArrowLeft } from 'lucide-react';
import { musicLibrary } from '@/lib/music';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SkipForward } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

function MusicPlayerContent() {
  const { t } = useTranslation();
  const { currentTrack, setCurrentTrack, enablePip } = useMusic();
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
    <div className="p-4 rounded-lg bg-card/80 border border-border/50 backdrop-blur-lg shadow-2xl w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <div className="space-y-1">
          <h4 className="font-medium leading-none">{t('musicPlayer.title')}</h4>
          <p className="text-sm text-muted-foreground">{t('musicPlayer.description')}</p>
        </div>
        <Button variant="ghost" onClick={enablePip}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('music.backToApp', 'Voltar ao app')}
        </Button>
      </div>
      <Tabs value={activeCategory} onValueChange={handleCategoryChange} className="w-full flex-grow flex flex-col">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="Lofi Brasileiro" className="text-xs px-1">{t('musicPlayer.categoryLofi')}</TabsTrigger>
          <TabsTrigger value="Músicas Calmas" className="text-xs px-1">{t('musicPlayer.categoryCalm')}</TabsTrigger>
          <TabsTrigger value="Sons da Natureza" className="text-xs px-1">{t('musicPlayer.categoryNature')}</TabsTrigger>
          <TabsTrigger value="Ruído Branco" className="text-xs px-1">{t('musicPlayer.categoryWhiteNoise')}</TabsTrigger>
        </TabsList>
        <div className="pt-4 flex-grow flex flex-col">
          {currentTrack ? (
            <div className="space-y-2 flex-grow flex flex-col">
              <div className="aspect-video rounded-md overflow-hidden flex-grow">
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
            <div className="text-center text-sm text-muted-foreground flex-grow flex items-center justify-center">
              <Button onClick={() => playRandomTrack(activeCategory)}>
                {t('musicPlayer.startButton')}
              </Button>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}

export function GlobalMusicPlayer() {
  const { isPlayerOpen, closePlayer, isPipVisible, disablePip, currentTrack } = useMusic();

  return (
    <AnimatePresence>
      {isPlayerOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative w-full h-full max-w-2xl max-h-[600px]"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-50 bg-background/50 hover:bg-background/80 rounded-full"
              onClick={() => { closePlayer(); disablePip(); }}
            >
              <X className="h-5 w-5" />
            </Button>
            <MusicPlayerContent />
          </motion.div>
        </motion.div>
      )}
      {isPipVisible && !isPlayerOpen && currentTrack && (
        <motion.div
          className="fixed bottom-4 right-4 z-50 w-64 h-36 bg-card rounded-lg shadow-2xl overflow-hidden cursor-grab"
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.1}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
        >
          <div className="w-full h-full relative">
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${currentTrack.videoId}?autoplay=1`}
              title={currentTrack.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            ></iframe>
             <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-0 z-10 h-6 w-6 bg-black/30 hover:bg-black/60 rounded-full"
              onClick={disablePip}
            >
              <X className="h-4 w-4 text-white" />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}