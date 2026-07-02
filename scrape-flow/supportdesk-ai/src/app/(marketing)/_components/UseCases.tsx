'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const tabs = ['E-commerce', 'SaaS', 'Healthcare', 'Finance', 'Agencies', 'Education'];

const useCaseData: Record<string, any> = {
  'E-commerce': {
    headline: 'Turn support into retention.',
    bullets: [
      'Auto-resolve order tracking queries',
      'Handle returns and refund requests 24/7',
      'Proactively notify on shipping delays',
    ],
    metric: '61% fewer support tickets',
  },
  'SaaS': {
    headline: 'Onboard faster. Churn less.',
    bullets: [
      'Guide users through setup automatically',
      'Answer billing questions instantly',
      'Escalate technical issues to engineers',
    ],
    metric: '68% reduction in support volume',
  },
  'Healthcare': {
    headline: 'Patient care, redefined.',
    bullets: [
      'Secure appointment scheduling',
      'FAQ resolution for medical procedures',
      'HIPAA compliant messaging',
    ],
    metric: '45% faster patient response',
  },
  'Finance': {
    headline: 'Secure. Compliant. Fast.',
    bullets: [
      'Automated balance inquiries',
      'Fraud alert verification',
      '24/7 card blocking',
    ],
    metric: '82% self-service resolution',
  },
  'Agencies': {
    headline: 'Scale client support.',
    bullets: [
      'White-labeled client portals',
      'Multi-brand support management',
      'Automated status updates',
    ],
    metric: '3x more clients managed',
  },
  'Education': {
    headline: 'Support student success.',
    bullets: [
      'Enrollment FAQ automation',
      'Financial aid guidance',
      'Course scheduling assistance',
    ],
    metric: '50% less admin overhead',
  }
};

export function UseCases() {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const data = useCaseData[activeTab];

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-semibold text-center text-gray-900 tracking-tight mb-12" 
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Built for your industry
        </motion.h2>
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex gap-2 overflow-x-auto scrollbar-hide mb-12 justify-center pb-4"
        >
          {tabs.map(tab => (
            <motion.button
              key={tab}
              onClick={() => setActiveTab(tab)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-200 font-medium' 
                  : 'bg-transparent text-gray-500 border border-transparent hover:text-gray-700'
              }`}
            >
              {tab}
            </motion.button>
          ))}
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-gray-50 rounded-3xl p-8 md:p-12 border border-gray-100 min-h-[400px]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
            >
              <div>
                <h3 className="text-3xl font-bold text-gray-900 mb-6">{data.headline}</h3>
                <ul className="space-y-4 mb-8">
                  {data.bullets.map((bullet: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-gray-600">
                      <svg className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {bullet}
                    </li>
                  ))}
                </ul>
                <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm font-semibold text-gray-800">{data.metric}</span>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 h-64 flex items-center justify-center text-gray-400">
                Mockup for {activeTab}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
