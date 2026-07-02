'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Starter', monthly: 0, annual: 0,
    desc: 'Perfect for trying out SupportLey',
    features: ['500 conversations/mo','1 chatbot','1 team member','Basic analytics','Community support'],
    cta: 'Get Started Free', highlighted: false,
  },
  {
    name: 'Pro', monthly: 49, annual: 39,
    desc: 'For growing teams that need more power',
    features: [
      '10,000 conversations/mo','5 chatbots','10 team members',
      'Advanced analytics','Priority support','All integrations',
      'API access','Custom domain','Remove branding',
    ],
    cta: 'Start Free Trial', highlighted: true, badge: 'Most Popular',
  },
  {
    name: 'Enterprise', monthly: null, annual: null,
    desc: 'For large teams with custom needs',
    features: [
      'Unlimited conversations','Unlimited chatbots','Unlimited members',
      'Custom AI models','Dedicated CSM','SLA guarantee',
      'SSO/SAML/SCIM','Custom contract',
    ],
    cta: 'Contact Sales', highlighted: false,
  },
];

export function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="py-16 md:py-24 px-4 md:px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900 tracking-tight mb-4 sm:mb-6" style={{ fontFamily: "'Sora', sans-serif" }}>
            Simple, transparent pricing
          </h2>
          
          <div className="flex items-center justify-center gap-3">
            <span className={`text-sm font-medium ${!annual ? 'text-gray-900' : 'text-gray-500'}`}>Monthly</span>
            <button 
              onClick={() => setAnnual(!annual)}
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600 transition-colors focus:outline-none"
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${annual ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className={`text-sm font-medium flex items-center gap-1.5 ${annual ? 'text-gray-900' : 'text-gray-500'}`}>
              Annual <span className="text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Save 20%</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div 
              key={plan.name} 
              className={`relative bg-white rounded-3xl p-6 md:p-8 flex flex-col ${
                plan.highlighted 
                  ? 'border-2 border-indigo-500 md:scale-[1.02] shadow-xl shadow-indigo-100 z-10' 
                  : 'border border-gray-100 shadow-sm'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-semibold px-4 py-1 rounded-full shadow-sm">
                  {plan.badge}
                </div>
              )}
              
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-sm text-gray-500">{plan.desc}</p>
              </div>
              
              <div className="mb-8 min-h-[80px]">
                {plan.monthly !== null ? (
                  <div className="flex items-end gap-1">
                    <span className="text-3xl md:text-4xl font-bold text-gray-900">
                      $
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={annual ? plan.annual : plan.monthly}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.2 }}
                          className="inline-block"
                        >
                          {annual ? plan.annual : plan.monthly}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <span className="text-gray-500 mb-1">/mo</span>
                  </div>
                ) : (
                  <div className="text-4xl font-bold text-gray-900">Custom</div>
                )}
              </div>
              
              <button 
                className={`w-full py-3 rounded-xl font-medium text-sm transition-all mb-8 ${
                  plan.highlighted
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-0.5'
                    : 'bg-gray-50 text-gray-900 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {plan.cta}
              </button>
              
              <div className="flex flex-col gap-3 flex-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-gray-900 mb-2">What's included</div>
                {plan.features.map(f => (
                  <div key={f} className="flex items-start gap-3">
                    <Check size={15} className="text-indigo-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-600">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
