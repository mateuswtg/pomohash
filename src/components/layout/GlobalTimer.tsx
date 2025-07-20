import { MiniPomodoro } from '@/components/project/MiniPomodoro';
import { motion } from 'framer-motion';

export function GlobalTimer() {
  return (
    <motion.div
      className="fixed bottom-6 right-6 z-50"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
    >
      <MiniPomodoro />
    </motion.div>
  );
}