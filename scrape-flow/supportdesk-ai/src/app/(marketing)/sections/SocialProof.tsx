"use client"

import * as React from "react"
import { motion, useInView, animate } from "framer-motion"

interface StatItemProps {
  target: number;
  suffix: string;
  label: string;
  isDecimal?: boolean;
}

function StatItem({ target, suffix, label, isDecimal = false }: StatItemProps) {
  const ref = React.useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [value, setValue] = React.useState(0)

  React.useEffect(() => {
    if (!isInView) return

    const controls = animate(0, target, {
      duration: 1.5,
      ease: "easeOut",
      onUpdate(v) {
        setValue(v)
      }
    })

    return () => controls.stop()
  }, [isInView, target])

  const displayValue = isDecimal 
    ? value.toFixed(1) 
    : Math.floor(value).toLocaleString();

  return (
    <div ref={ref} className="flex flex-col items-center justify-center p-6 md:p-8 text-center flex-1">
      <div className="font-heading text-4xl md:text-5xl font-semibold text-white tracking-tight">
        {displayValue}{suffix}
      </div>
      <div className="text-xs md:text-sm text-white/50 mt-2 font-medium">
        {label}
      </div>
    </div>
  )
}

export default function SocialProof() {
  return (
    <section className="relative bg-white/[0.01] border-t border-b border-white/[0.05] overflow-hidden">
      <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-white/[0.06]">
        <StatItem target={12400} suffix="+" label="Companies worldwide" />
        <StatItem target={73} suffix="%" label="Resolution Rate (avg)" />
        <StatItem target={1.8} suffix="min" label="Avg Response Time" isDecimal={true} />
        <StatItem target={99.9} suffix="%" label="Uptime SLA" isDecimal={true} />
      </div>
    </section>
  )
}
