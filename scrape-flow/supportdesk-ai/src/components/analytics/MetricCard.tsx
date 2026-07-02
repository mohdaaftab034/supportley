"use client"

import * as React from "react"
import { motion, useSpring, useTransform } from "framer-motion"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface MetricCardProps {
  title: string
  value: number | string
  trend: number
  icon: LucideIcon
  formatOptions?: {
    style?: "decimal" | "percent" | "currency"
    currency?: string
    suffix?: string
  }
}

export function MetricCard({ title, value, trend, icon: Icon, formatOptions }: MetricCardProps) {
  // Simple check if value is purely numeric to animate
  const isNumeric = typeof value === "number" || !isNaN(Number(value))
  const numericValue = typeof value === "number" ? value : parseFloat(value as string)

  const spring = useSpring(0, { bounce: 0, duration: 1200 })
  
  React.useEffect(() => {
    if (isNumeric) {
      spring.set(numericValue)
    }
  }, [spring, numericValue, isNumeric])

  const displayValue = useTransform(spring, (current) => {
    if (!isNumeric) return value
    
    let formatted = current.toLocaleString("en-US", {
      style: formatOptions?.style || "decimal",
      currency: formatOptions?.currency,
      maximumFractionDigits: 1
    })
    
    if (formatOptions?.suffix) formatted += formatOptions.suffix
    
    return formatted
  })

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card transition-all hover:shadow-elevated relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-primary)]/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      
      <div className="relative flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
          <Icon size={20} />
        </div>
      </div>
      
      <div className="relative flex items-baseline gap-2">
        {isNumeric ? (
          <motion.h2 className="text-3xl font-heading font-bold text-foreground">
            {displayValue}
          </motion.h2>
        ) : (
          <h2 className="text-3xl font-heading font-bold text-foreground">{value}</h2>
        )}
        
        <span className={cn(
          "text-sm font-medium",
          trend > 0 ? "text-[var(--success)]" : trend < 0 ? "text-[var(--error)]" : "text-muted-foreground"
        )}>
          {trend > 0 ? "+" : ""}{trend}%
        </span>
      </div>
    </div>
  )
}
