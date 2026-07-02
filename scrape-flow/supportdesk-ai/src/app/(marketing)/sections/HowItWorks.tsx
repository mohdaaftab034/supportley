"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Code, CloudUpload, Eye, Check } from "lucide-react"

export default function HowItWorks() {
  const [uploadPercent, setUploadPercent] = React.useState(0)
  const [uploadComplete, setUploadComplete] = React.useState(false)

  // Simulation loop for upload progress card
  React.useEffect(() => {
    const timer = setInterval(() => {
      setUploadPercent(prev => {
        if (prev >= 100) {
          setUploadComplete(true)
          setTimeout(() => {
            setUploadPercent(0)
            setUploadComplete(false)
          }, 3000)
          return 100
        }
        return prev + 10
      })
    }, 300)

    return () => clearInterval(timer)
  }, [])

  const textVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { duration: 0.6, ease: "easeOut" } 
    }
  }

  const mockupVariants = {
    hidden: { opacity: 0, x: 30 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { duration: 0.6, ease: "easeOut" } 
    }
  }

  return (
    <section id="how-it-works" className="bg-[#050508] py-28 px-6 relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Up and running in under 5 minutes.
          </h2>
          <p className="text-white/55 text-sm md:text-[16px] leading-relaxed">
            No engineers needed. Seriously.
          </p>
        </div>

        {/* Steps container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative">
          {/* Animated Connecting Line for Desktop */}
          <div className="hidden md:block absolute top-[130px] left-[10%] right-[10%] h-[1px] pointer-events-none z-0">
            <svg width="100%" height="10" className="overflow-visible">
              <line 
                x1="0" 
                y1="5" 
                x2="100%" 
                y2="5" 
                stroke="rgba(99, 102, 241, 0.2)" 
                strokeWidth="2" 
                strokeDasharray="8 6" 
              />
              <motion.line 
                x1="0" 
                y1="5" 
                x2="100%" 
                y2="5" 
                stroke="url(#indigo-violet-grad)" 
                strokeWidth="2" 
                strokeDasharray="8 6"
                animate={{ strokeDashoffset: [-50, 0] }}
                transition={{ repeat: Infinity, ease: "linear", duration: 4 }}
              />
              <defs>
                <linearGradient id="indigo-violet-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Step 1 */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col items-center text-center relative z-10 group"
          >
            <motion.div variants={textVariants} className="flex flex-col items-center w-full">
              {/* Step Number Backing */}
              <div className="absolute -top-10 font-heading text-[80px] font-black bg-clip-text text-transparent bg-gradient-to-b from-white/10 to-transparent opacity-10 select-none">
                01
              </div>

              {/* Icon Circle */}
              <div className="h-14 w-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(99,102,241,0.1)] group-hover:border-indigo-400 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.25)] transition-all duration-300">
                <Code size={24} />
              </div>

              <h3 className="font-heading text-lg font-bold text-white mb-2">Install the widget</h3>
              <p className="text-white/50 text-xs md:text-sm max-w-xs mb-6">
                Paste one line of HTML code — or use our standard no-code integrations for React, Next.js, WordPress, Shopify, and Webflow.
              </p>
            </motion.div>

            {/* Code Snippet Card */}
            <motion.div variants={mockupVariants} className="w-full max-w-[280px] bg-[#0d0d14] border border-white/5 rounded-xl p-3.5 text-left font-mono text-[10px] text-white/70 overflow-hidden relative shadow-lg">
              <div className="text-indigo-400">&lt;script <span className="text-purple-400">src</span>=&quot;https://cdn.supportdesk.ai/widget.js&quot;</div>
              <div className="text-indigo-400 pl-4"><span className="text-purple-400">data-id</span>=&quot;YOUR_ID&quot; <span className="text-purple-400">defer</span>&gt;&lt;/script&gt;</div>
              <motion.div 
                animate={{ opacity: [1, 0, 1] }} 
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="inline-block w-1.5 h-3 bg-indigo-400 ml-1 translate-y-0.5" 
              />
            </motion.div>
          </motion.div>

          {/* Step 2 */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col items-center text-center relative z-10 group"
          >
            <motion.div variants={textVariants} className="flex flex-col items-center w-full">
              <div className="absolute -top-10 font-heading text-[80px] font-black bg-clip-text text-transparent bg-gradient-to-b from-white/10 to-transparent opacity-10 select-none">
                02
              </div>

              <div className="h-14 w-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(99,102,241,0.1)] group-hover:border-indigo-400 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.25)] transition-all duration-300">
                <CloudUpload size={24} />
              </div>

              <h3 className="font-heading text-lg font-bold text-white mb-2">Train your AI</h3>
              <p className="text-white/50 text-xs md:text-sm max-w-xs mb-6">
                Upload your documents, URLs, and FAQs. Setup is done in minutes on your schedule.
              </p>
            </motion.div>

            {/* File Upload UI */}
            <motion.div variants={mockupVariants} className="w-full max-w-[280px] bg-[#0d0d14] border border-white/5 rounded-xl p-4 flex flex-col gap-2 relative shadow-lg">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-white/60">Training knowledge...</span>
                <span className="text-indigo-400 font-bold">{uploadPercent}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300"
                  style={{ width: `${uploadPercent}%` }}
                />
              </div>
              <div className="text-[9px] text-white/30 text-center mt-1">
                {uploadComplete ? "✓ Syncing completed" : "Processing FAQs & API guides..."}
              </div>
            </motion.div>
          </motion.div>

          {/* Step 3 */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="flex flex-col items-center text-center relative z-10 group"
          >
            <motion.div variants={textVariants} className="flex flex-col items-center w-full">
              <div className="absolute -top-10 font-heading text-[80px] font-black bg-clip-text text-transparent bg-gradient-to-b from-white/10 to-transparent opacity-10 select-none">
                03
              </div>

              <div className="h-14 w-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(99,102,241,0.1)] group-hover:border-indigo-400 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.25)] transition-all duration-300">
                <Eye size={24} />
              </div>

              <h3 className="font-heading text-lg font-bold text-white mb-2">Watch it work</h3>
              <p className="text-white/50 text-xs md:text-sm max-w-xs mb-6">
                Your multilingual AI customer support chatbot answers queries instantly across all channels, seamlessly handling 73% of requests.
              </p>
            </motion.div>

            {/* Chat Animation */}
            <motion.div variants={mockupVariants} className="w-full max-w-[280px] bg-[#0d0d14] border border-white/5 rounded-xl p-3 flex flex-col gap-2 relative shadow-lg text-left">
              <div className="flex items-center gap-1.5 border-b border-white/5 pb-1.5 mb-0.5">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-[9px] text-white/50">Aria Assistant</span>
              </div>
              <div className="bg-white/5 rounded-lg p-2 text-[10px] text-white/80 border border-white/5">
                Hi! Order #4012 is out for delivery today.
              </div>
              <div className="flex justify-end">
                <div className="bg-indigo-500 rounded-lg p-2 text-[10px] text-white">
                  Thanks, life saver!
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
