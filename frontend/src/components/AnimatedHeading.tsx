import React from 'react';
import { motion } from 'framer-motion';

interface HeroAnimatedHeadingProps {
  ready?: boolean;
}

export const HeroAnimatedHeading: React.FC<HeroAnimatedHeadingProps> = ({ ready = true }) => {
  const firstPart = 'Your Village,'.split(' ');
  const secondPart = 'Your Voice'.split(' ');

  return (
    <div className="space-y-2">
      <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] flex flex-wrap gap-x-3 gap-y-1">
        {firstPart.map((word, idx) => (
          <motion.span
            key={`${word}-${idx}`}
            initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
            animate={ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 26 }}
            transition={{
              duration: 0.55,
              delay: idx * 0.14,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block text-white drop-shadow-sm"
          >
            {word}
          </motion.span>
        ))}

        <span className="inline-flex flex-wrap gap-x-3">
          {secondPart.map((word, idx) => (
            <motion.span
              key={`${word}-${idx}`}
              initial={{ opacity: 0, y: 28, scale: 0.92, filter: 'blur(6px)' }}
              animate={
                ready
                  ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                  : { opacity: 0, y: 28, scale: 0.92 }
              }
              transition={{
                duration: 0.6,
                delay: (firstPart.length + idx) * 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block heading-gradient-animate drop-shadow-sm"
            >
              {word}
            </motion.span>
          ))}
        </span>
      </h1>

      {/* Animated tricolor accent bar under hero heading */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={ready ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.75, delay: 0.45, ease: 'easeOut' }}
        style={{ originX: 0 }}
        className="h-1 w-40 rounded-full bg-gradient-to-r from-orange-400 via-white to-emerald-400"
      />
    </div>
  );
};

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  align?: 'center' | 'left';
}

export const AnimatedSectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  align = 'center',
}) => {
  const isCenter = align === 'center';
  return (
    <div className={isCenter ? 'text-center max-w-2xl mx-auto' : 'space-y-1'}>
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="inline-block text-xs font-bold uppercase tracking-widest text-gov-green"
      >
        {eyebrow}
      </motion.span>

      <motion.h2
        initial={{ opacity: 0, y: 18, letterSpacing: '0.02em' }}
        whileInView={{ opacity: 1, y: 0, letterSpacing: '-0.02em' }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="mt-2 font-display text-3xl font-extrabold section-heading-gradient"
      >
        {title}
      </motion.h2>

      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, delay: 0.2 }}
        className={`mt-3 h-1 w-20 rounded-full bg-gradient-to-r from-gov-navy via-gov-blue to-gov-green ${
          isCenter ? 'mx-auto' : ''
        }`}
      />
    </div>
  );
};
