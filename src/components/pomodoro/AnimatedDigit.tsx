import { motion, AnimatePresence } from 'framer-motion';

interface AnimatedDigitProps {
  digit: string;
}

export function AnimatedDigit({ digit }: AnimatedDigitProps) {
  return (
    <div className="inline-block h-[1.2em] overflow-hidden align-middle">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={digit}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="inline-block"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}