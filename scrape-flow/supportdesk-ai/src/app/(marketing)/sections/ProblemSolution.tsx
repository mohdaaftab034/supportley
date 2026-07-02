"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { useScrollReveal } from "@/lib/animations"

export default function ProblemSolution() {
  const { ref, isInView } = useScrollReveal()

  const container = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.12 }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: "easeOut" as const } 
    }
  }

  return (
    <section className="bg-[#050508] py-28 px-6 relative z-10 flex flex-col items-center">
      <motion.div
        ref={ref}
        variants={container}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="max-w-2xl text-center flex flex-col items-center"
      >
        <motion.h2 
          variants={item}
          className="font-heading text-3xl md:text-4xl font-semibold text-white tracking-tight leading-snug"
        >
          Your support team is drowning.
        </motion.h2>
        
        <motion.p 
          variants={item}
          className="text-white/55 text-[15px] md:text-[17px] leading-relaxed mt-6 font-sans"
        >
          Customers expect instant answers. Your agents handle repetitive questions all day. Tickets pile up. Response times slip. Customer satisfaction drops.
        </motion.p>

        <motion.hr 
          variants={item}
          className="w-12 border-t border-white/10 my-10"
        />

        <motion.h3 
          variants={item}
          className="font-heading text-2xl md:text-3xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500 tracking-tight"
        >
          SupportLey changes that.
        </motion.h3>

        <motion.p 
          variants={item}
          className="text-white/55 text-[15px] md:text-[17px] leading-relaxed mt-6 font-sans"
        >
          Train it on your docs in minutes. Deploy it on your site in one line of code. Watch it resolve 73% of conversations automatically — 24/7, in any language.
        </motion.p>
      </motion.div>
    </section>
  )
}
