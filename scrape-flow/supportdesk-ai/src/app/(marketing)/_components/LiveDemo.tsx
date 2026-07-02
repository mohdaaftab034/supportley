'use client';
import Image from 'next/image';
import { motion } from 'framer-motion';

export function LiveDemo() {
  return (
    <section className="py-24 px-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-4xl mx-auto text-center">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl font-semibold text-gray-900 mb-6" 
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Try it out yourself.
        </motion.h2>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="bg-white border border-gray-200 rounded-[2rem] shadow-xl overflow-hidden p-2 sm:p-4 flex items-center justify-center"
        >
          <motion.div 
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-full rounded-[1.4rem] overflow-hidden border border-slate-100 bg-slate-50"
          >
            <Image 
              src="/conversation.png" 
              alt="Interactive Widget Preview Mockup" 
              width={1200}
              height={800}
              className="w-full h-auto object-contain"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
