'use client';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ChatWidget } from '@/components/widget/ChatWidget';

const showcaseConfig = {
  botName: 'SupportBot',
  botAvatar: '⚡',
  primaryColor: '#6366f1',
  accentColor: '#4f46e5',
  userBubbleColor: '#6366f1',
  botBubbleColor: '#f3f4f6',
  welcomeMessage: "Hi there! 👋 I'm your AI assistant. Ask me anything about our product!",
  suggestedPrompts: [
    'How do I get started?',
    'What features are available?',
    'Talk to a human agent',
  ],
  shape: 'rounded' as const,
  launcherSize: 52,
  messageRadius: 12,
  theme: 'modern' as const,
  showBranding: true,
  pulseAnimation: true,
  position: 'bottom-right' as const,
};

export function ChatbotShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1, 0.92]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['20%', '-20%']);

  return (
    <section ref={sectionRef} className="relative py-28 md:py-36 overflow-hidden bg-white">
      <motion.div
        style={{ y: bgY, backgroundImage: 'radial-gradient(circle at 25% 50%, #6366f1 0%, transparent 50%), radial-gradient(circle at 75% 50%, #06b6d4 0%, transparent 50%)' }}
        className="absolute inset-0 opacity-[0.03]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.12em] text-indigo-500 mb-4">
            Live Preview
          </span>
          <h2
            className="text-4xl md:text-5xl font-semibold text-gray-900 tracking-tight mb-4"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Seamless on any website
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            The floating widget blends into your brand instantly — matching your colors, fonts, and style.
          </p>
        </motion.div>

        <motion.div style={{ scale }} className="w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="absolute -inset-5 bg-gradient-to-br from-indigo-300/30 via-purple-300/20 to-sky-300/30 rounded-[2.5rem] blur-2xl" />
            <div className="relative rounded-[2rem] border border-gray-200 bg-white shadow-2xl overflow-hidden">
              <div className="border-b border-gray-100 bg-gray-50/80 px-5 py-3.5 flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400 ml-1">
                  supportley.ai / widget
                </span>
              </div>

              <div className="relative bg-white min-h-[420px] md:min-h-[520px] overflow-hidden">
                <div className="p-6 md:p-8 pb-20">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M2 1a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V1Zm2 2v2h8V3H4Zm0 4v2h8V7H4Zm0 4v2h5v-2H4Z" />
                        </svg>
                      </div>
                      <span className="text-sm font-bold text-gray-800" style={{ fontFamily: "'Sora', sans-serif" }}>Acme Corp</span>
                    </div>
                    <div className="hidden sm:flex items-center gap-6 text-sm text-gray-400">
                      <span className="text-gray-800 font-medium">Home</span>
                      <span>Features</span>
                      <span>Pricing</span>
                      <span>Contact</span>
                    </div>
                    <div className="w-12 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                      Menu
                    </div>
                  </div>

                  <div className="max-w-lg mx-auto text-center mb-8">
                    <div className="h-3 w-20 bg-gray-200 rounded-full mx-auto mb-3" />
                    <div className="h-7 w-64 bg-gray-200 rounded-lg mx-auto mb-2" />
                    <div className="h-7 w-48 bg-gray-200 rounded-lg mx-auto mb-4" />
                    <div className="h-3 w-72 bg-gray-100 rounded-full mx-auto" />
                  </div>

                  <div className="flex justify-center gap-3 mb-10">
                    <div className="h-10 w-28 bg-indigo-600 rounded-xl" />
                    <div className="h-10 w-28 bg-gray-100 rounded-xl" />
                  </div>

                  <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="rounded-xl bg-gray-50 border border-gray-100 p-4">
                        <div className="h-6 w-6 bg-indigo-100 rounded-lg mb-2" />
                        <div className="h-3 w-full bg-gray-200 rounded-full mb-1.5" />
                        <div className="h-3 w-2/3 bg-gray-100 rounded-full" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4 z-20">
                  <ChatWidget config={showcaseConfig} isPreview />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-6 mt-14 text-sm text-gray-400"
        >
          {['Custom branding', 'Smart positioning', 'Responsive design', 'Zero lag'].map((feat) => (
            <div key={feat} className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-500" viewBox="0 0 16 16" fill="currentColor">
                <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
              </svg>
              {feat}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
