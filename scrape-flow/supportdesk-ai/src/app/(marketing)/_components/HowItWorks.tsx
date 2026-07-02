'use client';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useRef } from 'react';

function TiltCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouse = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(px * 12);
    y.set(py * -12);
  };

  const handleLeave = () => { x.set(0); y.set(0); };

  const spring = { damping: 20, stiffness: 200 };
  const rotX = useSpring(useTransform(y, [-6, 6], [6, -6]), spring);
  const rotY = useSpring(useTransform(x, [-6, 6], [-6, 6]), spring);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
      className="relative"
    >
      {children}
    </motion.div>
  );
}

const steps = [
  {
    number: '01',
    title: 'Install in 5 minutes',
    description: 'Add one line of code to any website. Works with React, Next.js, HTML, WordPress, Shopify, and Webflow.',
    image: '/Installation.png',
    alt: 'Installation page showing the SupportLey setup wizard',
    imageSide: 'right' as const,
  },
  {
    number: '02',
    title: 'Train your AI',
    description: 'Upload your docs, paste your website URL, or write articles. The AI indexes everything in minutes, building a knowledge base tailored to your business.',
    image: null,
    alt: '',
    imageSide: 'left' as const,
  },
  {
    number: '03',
    title: 'Watch it work',
    description: 'Your AI resolves 73% of conversations automatically — 24/7, in any language, escalating only when needed. Your support team focuses on what matters.',
    image: '/Preview_chatbot.png',
    alt: 'Chatbot preview showing an active conversation with the AI',
    imageSide: 'right' as const,
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 px-6 overflow-hidden" style={{ backgroundColor: '#F4F5F7' }}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.12em] text-indigo-500 mb-4">
            Workflow
          </span>
          <h2
            className="text-4xl md:text-5xl font-semibold text-gray-900 tracking-tight mb-4"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            How it works
          </h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Get your AI support agent live in three simple steps.
          </p>
        </motion.div>

        <div className="relative mt-20 space-y-28 md:space-y-36">
          <svg className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px z-0" style={{ filter: 'blur(1px)' }}>
            <line x1="0" y1="0" x2="0" y2="100%" stroke="#cbd5e1" strokeDasharray="6 8" strokeWidth="1.5" />
          </svg>

          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-100px' }}
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { staggerChildren: 0.25, delayChildren: 0.1 } },
              }}
            >
              <div className={`relative z-10 flex flex-col ${step.image ? 'md:flex-row' : 'md:flex-row md:justify-center'} items-center gap-10 md:gap-16 ${i % 2 === 0 ? '' : 'md:flex-row-reverse'}`}>
                {/* Text Content */}
                <motion.div
                  variants={{
                    hidden: { opacity: 0, x: i % 2 === 0 ? -40 : 40, y: 20 },
                    show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
                  }}
                  className="flex-1 max-w-lg"
                >
                  <div className="flex items-center gap-4 mb-5">
                    <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-bold shadow-lg shadow-indigo-200">
                      {i + 1}
                    </span>
                    <span className="text-5xl font-bold bg-gradient-to-br from-indigo-500/10 to-purple-500/10 bg-clip-text text-transparent select-none">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Sora', sans-serif" }}>
                    {step.title}
                  </h3>
                  <p className="text-gray-500 leading-relaxed text-base">
                    {step.description}
                  </p>

                  {step.number === '02' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5, duration: 0.5 }}
                      className="mt-6 flex flex-wrap gap-3"
                    >
                      {['PDF', 'Website', 'Knowledge Base', 'Q&A'].map((tag) => (
                        <span key={tag} className="px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                          {tag}
                        </span>
                      ))}
                    </motion.div>
                  )}


                </motion.div>

                {/* Image */}
                {step.image && (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, x: i % 2 === 0 ? 40 : -40, y: 30, scale: 0.95 },
                      show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 } },
                    }}
                    className="flex-1 w-full"
                  >
                    <TiltCard>
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                        className="relative"
                      >
                        <div className="absolute -inset-3 bg-gradient-to-br from-indigo-400/20 via-purple-400/10 to-sky-400/20 rounded-[2rem] blur-xl" />
                        <div className="relative rounded-[1.5rem] border border-gray-200 bg-white shadow-xl overflow-hidden group">
                          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />
                          <Image
                            src={step.image}
                            alt={step.alt}
                            width={1200}
                            height={800}
                            className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-[1.02]"
                          />
                        </div>
                      </motion.div>
                    </TiltCard>
                  </motion.div>
                )}

                {/* Step 2 visual placeholder */}
                {step.number === '02' && (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, x: 40, y: 30, scale: 0.95 },
                      show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 } },
                    }}
                    className="flex-1 w-full"
                  >
                    <TiltCard>
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
                        className="relative"
                      >
                        <div className="absolute -inset-3 bg-gradient-to-br from-emerald-400/20 via-teal-400/10 to-cyan-400/20 rounded-[2rem] blur-xl" />
                        <div className="relative rounded-[1.5rem] border border-gray-200 bg-white shadow-xl overflow-hidden p-8 md:p-12">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[
                              { label: 'Source Docs', files: ['API_Guide.pdf', 'FAQ.md', 'Pricing.html'], color: 'indigo' },
                              { label: 'Indexed Content', files: ['Knowledge Base', 'Product Specs', 'Tutorials'], color: 'emerald' },
                            ].map((group) => (
                              <div key={group.label} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{group.label}</p>
                                <div className="space-y-2">
                                  {group.files.map((file) => (
                                    <div key={file} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm bg-white border border-gray-100 text-gray-600`}>
                                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: group.color === 'indigo' ? '#818cf8' : '#34d399' }} />
                                      {file}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-5 flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                            <span className="text-sm font-medium text-indigo-700">AI Training Progress</span>
                            <div className="flex items-center gap-3">
                              <div className="w-32 h-2 bg-indigo-200 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: '0%' }}
                                  whileInView={{ width: '100%' }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 2, delay: 0.8, ease: 'easeOut' }}
                                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                                />
                              </div>
                              <span className="text-xs font-bold text-indigo-600">100%</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </TiltCard>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
