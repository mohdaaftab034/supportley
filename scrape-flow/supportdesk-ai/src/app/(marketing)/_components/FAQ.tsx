'use client';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const faqs = [
  { q: 'Is there a free trial?',
    a: 'Yes — Starter plan is free forever with 500 conversations/month. No credit card required.' },
  { q: 'Can I use my own AI model?',
    a: 'Enterprise plan supports custom OpenAI API keys and Claude integration.' },
  { q: 'How does the AI learn my content?',
    a: 'Upload docs, URLs, or PDFs to the Knowledge Base. Indexed and ready in minutes.' },
  { q: 'Is my data secure?',
    a: 'SOC 2 Type II certified. All data encrypted at rest and in transit. GDPR compliant.' },
  { q: 'Can I white-label the widget?',
    a: 'Yes — Pro and Enterprise plans support custom branding and custom domains.' },
  { q: 'What if I exceed my conversation limit?',
    a: 'We notify you at 80% and 95%. Upgrade anytime or enable auto-upgrade in settings.' },
  { q: 'Do you offer refunds?',
    a: 'Full refund within 14 days of purchase — no questions asked, no conditions.' },
  { q: 'Is there an API?',
    a: 'Full REST API and webhooks available on Pro and Enterprise plans.' },
];

export function FAQ() {
  const leftFaqs = faqs.slice(0, 4);
  const rightFaqs = faqs.slice(4);

  return (
    <section className="py-16 md:py-24 px-4 md:px-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-center text-gray-900 tracking-tight mb-10 md:mb-16" style={{ fontFamily: "'Sora', sans-serif" }}>
          Frequently asked questions
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 items-start">
          <div>
            <Accordion multiple className="w-full">
              {leftFaqs.map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border-b border-gray-200">
                  <AccordionTrigger className="text-left font-medium text-gray-900 text-[15px] hover:text-indigo-600 transition-colors py-5">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-gray-500 leading-relaxed pb-5">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          <div>
            <Accordion multiple className="w-full">
              {rightFaqs.map((faq, i) => (
                <AccordionItem key={i+4} value={`item-${i+4}`} className="border-b border-gray-200">
                  <AccordionTrigger className="text-left font-medium text-gray-900 text-[15px] hover:text-indigo-600 transition-colors py-5">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-gray-500 leading-relaxed pb-5">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
