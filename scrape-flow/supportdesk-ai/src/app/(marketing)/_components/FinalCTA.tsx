'use client';
import { motion } from 'framer-motion';

export function FinalCTA() {
  return (
    <section className="py-16 md:py-24 px-4 md:px-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-2xl md:rounded-3xl p-5 sm:p-10 md:p-16 text-center border border-indigo-100"
          style={{
            background: 'linear-gradient(135deg, #eef2ff 0%, #ffffff 50%, #f5f3ff 100%)',
          }}
        >
          {/* Dot pattern overlay */}
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, #6366f130 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative z-10">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-semibold text-gray-900 mb-3 sm:mb-4 tracking-tight"
                style={{ fontFamily: "'Sora', sans-serif" }}>
              Ready to transform your support?
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-500 mb-6 sm:mb-10 max-w-xl mx-auto leading-relaxed">
              Join 2,400+ companies delivering exceptional customer experiences with SupportLey.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="/signup"
                 className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl bg-indigo-600 text-white font-medium text-sm sm:text-[15px]
                            hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20
                            hover:-translate-y-0.5 text-center">
                Start Free — No credit card
              </a>
              <a href="/demo"
                 className="w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-xl bg-white border border-gray-200 text-gray-700
                            font-medium text-sm sm:text-[15px] hover:border-gray-300 transition-all shadow-sm
                            hover:-translate-y-0.5 text-center">
                Book a demo
              </a>
            </div>
            <p className="mt-6 text-sm text-gray-400 px-2 leading-relaxed">
              Setup in 5 minutes · Cancel anytime · SOC 2 certified
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
