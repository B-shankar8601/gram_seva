import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import emblemLogo from '../assets/images/gram-panchayat-logo.jpg';

interface SplashScreenProps {
  visible: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ visible }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="gps-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-gov-navy via-gov-blue to-[#0f3d2e] px-6 text-white select-none overflow-hidden"
        >
          {/* Top tricolor accent */}
          <div className="gov-tricolor-bar fixed top-0 left-0 right-0 h-1.5" />

          {/* Ambient glow circles */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.22, 0.35, 0.22] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none"
          />

          <div className="relative flex flex-col items-center text-center">
            {/* Animated outer rotating loading ring + emblem */}
            <div className="relative flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-3 rounded-full border-4 border-transparent border-t-orange-400 border-r-white/80 border-b-emerald-400"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-5 rounded-full border-2 border-dashed border-emerald-300/40"
              />

              <motion.div
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 180, damping: 16 }}
                className="relative h-52 w-52 sm:h-64 sm:w-64 rounded-full bg-white p-1.5 shadow-2xl ring-4 ring-white/25 overflow-hidden"
              >
                <img
                  src={emblemLogo}
                  alt="Gram Panchayat Seva Official Logo"
                  className="h-full w-full rounded-full object-cover"
                />
              </motion.div>
            </div>

            {/* Title & Tagline */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.45 }}
              className="mt-8 space-y-1.5"
            >
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-white">
                GRAM PANCHAYAT <span className="text-emerald-300">SEVA</span>
              </h1>
              <p className="text-xs sm:text-sm font-medium tracking-widest uppercase text-slate-200/90">
                Your Village, Your Voice
              </p>
            </motion.div>

            {/* Loading Symbol + Progress Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-6 flex flex-col items-center gap-3 w-64"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-md">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />
                <span>Loading Smart Village Portal...</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.9, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 via-white to-emerald-400"
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
