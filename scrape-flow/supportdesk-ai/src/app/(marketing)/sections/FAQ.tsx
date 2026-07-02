"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown } from "lucide-react"

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "Is there a free trial?",
    answer: "Yes — our Starter plan is free forever and includes 500 conversations per month, 1 active chatbot, and community support access. No credit card is required to get started."
  },
  {
    question: "Can I use my own AI model / API key?",
    answer: "Our Enterprise tier supports custom LLM selection and Bring-Your-Own-Key (BYOK) configurations. You can connect custom instances of OpenAI, Anthropic, or on-premise models."
  },
  {
    question: "How does the AI learn from my content?",
    answer: "When you add sources to the Knowledge Base (URLs, PDFs, documents, or text files), our platform parses and indexes them. Your AI assistant uses this context to answer customer questions accurately."
  },
  {
    question: "Is my customer data secure?",
    answer: "Yes, we are SOC 2 Type II certified. All customer data and logs are encrypted at rest using AES-256 and in transit using TLS 1.3. We also offer HIPAA compliance configurations on Enterprise plans."
  },
  {
    question: "Can I white-label the widget?",
    answer: "Yes — the Pro and Enterprise plans allow you to remove the 'Powered by SupportLey' branding, upload your custom chatbot avatar, and adjust widget colors to match your business."
  },
  {
    question: "What happens if I exceed my conversation limit?",
    answer: "We will notify you at 80% and 95% of your usage. If you exceed the conversation limit, you can choose to auto-upgrade to the next tier or purchase add-on conversation packages."
  },
  {
    question: "Do you offer refunds?",
    answer: "Yes, we offer a 100% money-back guarantee within 14 days of your initial billing cycle. Simply contact our billing department to process your refund request."
  },
  {
    question: "Is there an API available?",
    answer: "Yes — a comprehensive REST API and webhooks are available on our Pro and Enterprise plans, allowing you to sync transcripts and configure widget settings programmatically."
  }
]

function FAQCard({ item }: { item: FAQItem }) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className="border-b border-white/[0.06] py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left py-2 gap-4 cursor-pointer group"
      >
        <span className="text-[14px] md:text-[15px] font-semibold text-white/90 group-hover:text-white transition-colors">
          {item.question}
        </span>
        <ChevronDown 
          size={16} 
          className={`text-white/40 group-hover:text-white transition-transform duration-250 shrink-0 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-[13px] md:text-sm text-white/55 leading-relaxed pt-2 pb-3 font-normal">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  const midIndex = Math.ceil(faqs.length / 2)
  const leftCol = faqs.slice(0, midIndex)
  const rightCol = faqs.slice(midIndex)

  return (
    <section id="faq" className="bg-[#050508] py-28 px-6 relative z-10 border-t border-white/[0.03]">
      <div className="max-w-5xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Frequently asked questions.
          </h2>
        </div>

        {/* 2-Column Accordion Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 items-start">
          <div className="flex flex-col">
            {leftCol.map((item, idx) => (
              <FAQCard key={idx} item={item} />
            ))}
          </div>
          <div className="flex flex-col">
            {rightCol.map((item, idx) => (
              <FAQCard key={idx} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
