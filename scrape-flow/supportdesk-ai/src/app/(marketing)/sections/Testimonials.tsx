"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { useScrollReveal } from "@/lib/animations"
import { Star } from "lucide-react"
import Image from "next/image"

interface Testimonial {
  stars: number;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  featured?: boolean;
}

const testimonials: Testimonial[] = [
  {
    stars: 5,
    quote: "Best decision we made for customer support in 2024. Our CSAT went from 78% to 94% within three weeks. We train it on new releases in literally 2 minutes.",
    author: "Sarah Chen",
    role: "CEO",
    company: "GrowthSaaS",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
    featured: true
  },
  {
    stars: 5,
    quote: "Reduced our ticket volume by 68% in the first month. Our agents now focus only on complex billing edge cases.",
    author: "Priya Sharma",
    role: "Head of CS",
    company: "TechCorp",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
  },
  {
    stars: 5,
    quote: "Setup took us literally 4 minutes. The AI is shockingly accurate — even with complex, nested technical references in our API guides.",
    author: "Vikram Nair",
    role: "CTO",
    company: "StartupX",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"
  },
  {
    stars: 5,
    quote: "Our support operations scaled 4x without hiring a single additional rep. Aria deflection is practically magic.",
    author: "Michael K.",
    role: "Director of Ops",
    company: "RetailFlow",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80"
  },
  {
    stars: 5,
    quote: "Finally, an AI assistant that behaves. The guardrails feature ensures it never makes up replies or hallucinates pricing details.",
    author: "David L.",
    role: "Head of Support",
    company: "DevKit",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=80&q=80"
  }
]

export default function Testimonials() {
  const { ref, isInView } = useScrollReveal()

  const container = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.1 }
    }
  }

  const renderCard = (t: Testimonial, idx: number) => {
    // Deterministic pseudo-random rotation between -2.5 and 2.5 degrees
    const initialRotate = (idx % 2 === 0 ? 1 : -1) * (1.5 + (idx % 3) * 0.5)

    const cardVariants = {
      hidden: { opacity: 0, y: 30, rotate: initialRotate },
      visible: { 
        opacity: 1, 
        y: 0, 
        rotate: 0,
        transition: { duration: 0.6, ease: "easeOut" } 
      }
    }

    return (
      <motion.div
        key={idx}
        variants={cardVariants}
        className={`p-6 bg-white/[0.02] border rounded-2xl flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:border-white/20 hover:-translate-y-1 ${
          t.featured 
            ? "md:col-span-2 border-indigo-500/40 bg-indigo-500/[0.04] shadow-[0_0_40px_rgba(99,102,241,0.1)]" 
            : "border-white/[0.06]"
        }`}
      >
        <div>
          <div className="flex text-indigo-400 mb-4">
            {[...Array(t.stars)].map((_, i) => (
              <Star key={i} size={14} className="fill-current" />
            ))}
          </div>
          <p className={`text-white/80 leading-relaxed mb-6 font-sans ${t.featured ? 'text-sm md:text-base lg:text-lg font-medium' : 'text-xs'}`}>
            &ldquo;{t.quote}&rdquo;
          </p>
        </div>

        <div className="flex items-center gap-3 border-t border-white/5 pt-4">
          <Image 
            src={t.avatar} 
            alt={t.author} 
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover border border-white/10" 
            unoptimized
          />
          <div className="text-left">
            <div className="text-xs font-semibold text-white">{t.author}</div>
            <div className="text-[10px] text-white/40">{t.role}, {t.company}</div>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <section id="testimonials" className="bg-[#050508] py-28 px-6 relative z-10 border-t border-white/[0.03]">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
            className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4"
          >
            Loved by support teams worldwide.
          </motion.h2>
        </div>

        {/* Asymmetrical Grid */}
        <motion.div
          ref={ref}
          variants={container}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
        >
          {testimonials.map((t, idx) => renderCard(t, idx))}
        </motion.div>
      </div>
    </section>
  )
}
