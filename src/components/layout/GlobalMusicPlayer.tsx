import { useMusic } from '@/context/MusicContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/button';
import { X } from 'lucide-react';

export function GlobalMusicPlayer() {
  const { isPlayerVisible, setIsPlayerVisible } = useMusic();

  return (
    <AnimatePresence>
      {isPlayerVisible && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsPlayerVisible(false)}
        >
          <motion.div
            className="relative w-[90vw] h-[80vh] max-w-4xl bg-card rounded-lg shadow-2xl overflow-hidden"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-50 bg-background/50 hover:bg-background/80 rounded-full"
              onClick={() => setIsPlayerVisible(false)}
            >
              <X className="h-5 w-5" />
            </Button>
            <iframe
              src="https://www.lofi.cafe/"
              className="w-full h-full border-0"
              title="Lofi Cafe Radio"
              allow="autoplay"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}