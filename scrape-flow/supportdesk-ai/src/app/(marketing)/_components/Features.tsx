'use client';
import MagicBento from '@/app/MagicBento';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

export function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="features" ref={ref} className="py-16 md:py-24 px-4 md:px-6 bg-white w-full">
      <div className="max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.12em]
                           text-indigo-500 mb-4">
            Platform
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900 tracking-tight mb-3 sm:mb-4"
              style={{ fontFamily: "'Sora', sans-serif" }}>
            Everything your support team needs.
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-gray-400 max-w-xl mx-auto px-4">
            One platform. Zero complexity. Stop juggling five tools.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex justify-center"
        >
          <MagicBento
            textAutoHide={true}
            enableStars={true}
            enableSpotlight={true}
            enableBorderGlow={true}
            enableTilt={false}
            enableMagnetism={false}
            clickEffect={true}
            spotlightRadius={400}
            particleCount={12}
            glowColor="132, 0, 255"
            disableAnimations={false}
          />
        </motion.div>
      </div>
    </section>
  );
}
