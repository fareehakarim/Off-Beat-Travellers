import { motion } from 'framer-motion';
import { useApp } from '../lib/context.js';
import { whatsappLink } from '../config/site.js';
import { WhatsApp } from './Icons.jsx';

export default function WhatsAppButton() {
  const { ready } = useApp();
  return (
    <motion.a
      href={whatsappLink()}
      target="_blank"
      rel="noreferrer"
      className="wa-float"
      aria-label="Chat with Afaq on WhatsApp"
      initial={{ scale: 0 }}
      animate={{ scale: ready ? 1 : 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 1.6 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
    >
      <WhatsApp />
    </motion.a>
  );
}
