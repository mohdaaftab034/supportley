"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Bot, Sparkles, MessageSquare, ArrowRight, User } from "lucide-react"

interface MockMessage {
  sender: 'user' | 'bot';
  text: string;
}

const mockResponses: Record<string, string> = {
  "How do I reset my password?": "To reset your password, click 'Forgot Password' on the sign-in page. We will send an email link to verify your identity and configure a new password.",
  "Track my order": "Sure! Please provide your order number (e.g., #2045) or the email associated with your purchase, and I will retrieve the delivery status immediately.",
  "What's included in Pro plan?": "The Pro plan ($49/mo) includes 10,000 conversations, 5 chatbots, 10 team seats, advanced analytics, custom domain mapping, integrations, and email/chat support.",
  "Talk to a human": "No problem! I am transferring you to a live support representative. They will review our chat history and connect in approximately 1 minute."
}

export default function WidgetDemo() {
  const [messages, setMessages] = React.useState<MockMessage[]>([
    { sender: 'bot', text: "Hi! I'm Aria, your SupportLey assistant. How can I help you today?" }
  ])
  const [inputText, setInputText] = React.useState("")
  const [isTyping, setIsTyping] = React.useState(false)
  const chatEndRef = React.useRef<HTMLDivElement>(null)
  const isFirstRender = React.useRef(true)

  const handlePromptClick = (prompt: string) => {
    if (isTyping) return
    
    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: prompt }])
    setIsTyping(true)

    // Simulate bot reply delay
    setTimeout(() => {
      const reply = mockResponses[prompt] || "Thank you for your inquiry. An advisor will review this request."
      setMessages(prev => [...prev, { sender: 'bot', text: reply }])
      setIsTyping(false)
    }, 1500)
  }

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, isTyping])

  return (
    <section className="bg-white/[0.01] border-t border-b border-white/[0.03] py-28 px-6 relative z-10 flex flex-col items-center">
      <div className="max-w-4xl w-full text-center">
        {/* Header */}
        <div className="max-w-2xl mx-auto mb-12">
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Try it yourself. Right now.
          </h2>
          <p className="text-white/55 text-xs md:text-sm">
            Click one of the suggested prompts below to see how Aria resolves it instantly.
          </p>
        </div>

        {/* Suggested Prompts Grid */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10 max-w-2xl mx-auto">
          {Object.keys(mockResponses).map((prompt, idx) => (
            <button
              key={idx}
              disabled={isTyping}
              onClick={() => handlePromptClick(prompt)}
              className="px-4 py-2.5 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-indigo-500/40 text-white/80 hover:text-white text-xs font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Browser Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-3xl mx-auto rounded-xl border border-white/[0.08] bg-[#0d0d14]/80 shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col aspect-[16/10]"
        >
          {/* Browser Header */}
          <div className="bg-[#050508] border-b border-white/5 h-10 px-4 flex items-center gap-3 shrink-0">
            <div className="flex gap-1.5 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
            </div>
            <div className="flex-1 max-w-md bg-white/5 border border-white/5 rounded px-3 py-0.5 text-[10px] text-white/40 text-center font-mono mx-auto truncate select-none">
              fake-website.com
            </div>
          </div>

          {/* Browser Body split */}
          <div className="flex-1 flex overflow-hidden relative">
            {/* Mock website background content */}
            <div className="flex-1 p-8 text-left flex flex-col justify-center gap-4 relative z-0 opacity-20 select-none pointer-events-none">
              <div className="h-6 w-32 bg-white/10 rounded" />
              <div className="h-3 w-48 bg-white/5 rounded" />
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="h-24 bg-white/5 border border-white/5 rounded-lg" />
                <div className="h-24 bg-white/5 border border-white/5 rounded-lg" />
              </div>
            </div>

            {/* Float-in Simulated Widget Panel */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: [0, -6, 0] }}
              viewport={{ once: true }}
              transition={{ 
                opacity: { duration: 0.5, delay: 0.2 },
                y: {
                  delay: 0.2, // Start after 0.2s
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }
              }}
              className="absolute right-4 bottom-4 w-[320px] h-[340px] bg-[#0d0d14] border border-white/10 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden z-10"
            >
              {/* Widget Header */}
              <div className="bg-indigo-500 text-white p-3.5 flex items-center gap-2 shrink-0">
                <div className="h-7 w-7 rounded-lg bg-white/10 text-white flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="text-left">
                  <div className="text-xs font-semibold">Aria Assistant</div>
                  <div className="text-[9px] text-indigo-200">Deflected 73% of queries today</div>
                </div>
              </div>

              {/* Chat Log */}
              <div className="flex-1 p-3 overflow-y-auto flex flex-col gap-2.5 bg-[#050508]/90">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className="flex items-start gap-1.5 max-w-[85%]">
                      {msg.sender === 'bot' && (
                        <div className="h-5 w-5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center text-[9px] shrink-0 mt-0.5">
                          <Bot size={10} />
                        </div>
                      )}
                      <div className={`text-[11px] rounded-lg p-2.5 leading-normal ${
                        msg.sender === 'user' 
                          ? 'bg-indigo-500 text-white' 
                          : 'bg-white/5 border border-white/5 text-white/90'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-start gap-1.5 max-w-[85%]">
                      <div className="h-5 w-5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center text-[9px] shrink-0 mt-0.5">
                        <Bot size={10} />
                      </div>
                      <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex gap-1 items-center">
                        <span className="w-1 h-1 rounded-full bg-white/40 animate-bounce" />
                        <span className="w-1 h-1 rounded-full bg-white/40 animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1 h-1 rounded-full bg-white/40 animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Field */}
              <div className="p-2 border-t border-white/5 bg-[#0a0a0f] flex items-center gap-1 shrink-0">
                <input 
                  type="text" 
                  disabled
                  placeholder="Ask a question..." 
                  className="flex-1 bg-transparent border-none text-[11px] text-white/60 focus:outline-none px-2 h-7 disabled:cursor-not-allowed"
                />
                <button className="h-6 w-6 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 cursor-not-allowed">
                  <Send size={10} />
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
