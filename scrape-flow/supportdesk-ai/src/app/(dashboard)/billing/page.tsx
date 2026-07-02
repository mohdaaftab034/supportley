"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  CreditCard, Check, AlertTriangle, Download, ArrowUpRight, HelpCircle, 
  Settings, CheckCircle, ShieldCheck, BadgeAlert, Sparkles, X, Plus
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export default function BillingPage() {
  const [showAddCard, setShowAddCard] = React.useState(false)
  const [newCardNumber, setNewCardNumber] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCardNumber.trim()) return
    setSuccessMsg("Payment method successfully added!")
    setTimeout(() => {
      setSuccessMsg("")
      setShowAddCard(false)
      setNewCardNumber("")
    }, 2000)
  }

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[var(--brand-primary)]/10 to-transparent border border-[var(--brand-primary)]/20 p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] flex items-center gap-1">
            <Sparkles size={13} /> Active Pro Plan
          </span>
          <h2 className="text-lg font-bold text-foreground">$49/month • Auto-renews on July 4, 2025</h2>
          <p className="text-xs text-muted-foreground">Linked to credit card ending in Visa ••••4242</p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs">Cancel Subscription</Button>
          <Button className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-secondary)] text-xs shadow-md">
            Manage Plan
          </Button>
        </div>
      </div>

      {/* Usage Indicators */}
      <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
        <div>
          <h3 className="font-heading font-semibold text-sm">Workspace Usage Limit</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Track usage limits for the current billing cycle period.</p>
        </div>

        <div className="space-y-4">
          {[
            { label: "Monthly Conversations", current: 8204, max: 10000, suffix: "convos", color: "bg-amber-500", warning: true },
            { label: "Active Team Members", current: 4, max: 10, suffix: "members", color: "bg-[var(--brand-primary)]" },
            { label: "Configured Chatbots", current: 2, max: 5, suffix: "bots", color: "bg-[var(--brand-primary)]" },
            { label: "Knowledge base Storage", current: 240, max: 2000, suffix: "MB", color: "bg-[var(--brand-primary)]" }
          ].map((bar, idx) => {
            const pct = (bar.current / bar.max) * 100
            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-foreground">{bar.label}</span>
                  <span className="text-muted-foreground">
                    {bar.current.toLocaleString()} / {bar.max.toLocaleString()} {bar.suffix} ({Math.round(pct)}%)
                  </span>
                </div>
                
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className={`h-full ${bar.warning && pct > 80 ? 'bg-amber-500' : 'bg-[var(--brand-primary)]'}`} style={{ width: `${pct}%` }} />
                </div>
                
                {bar.warning && pct > 80 && (
                  <div className="flex items-center gap-1 text-[10px] text-amber-500 font-semibold">
                    <AlertTriangle size={10} /> Approaching limit! Overage pricing will apply or upgrade to prevent interruption.
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Plan tiers */}
      <div className="space-y-4">
        <div>
          <h3 className="font-heading font-semibold text-sm">Explore Pricing Tiers</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Select a scale tier that matches your monthly growth volume.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Starter", price: "$0", features: ["500 convos/mo", "1 chatbot", "1 team member", "Community support"] },
            { name: "Pro Plan", price: "$49", active: true, features: ["10,000 convos/mo", "5 chatbots", "10 team members", "API access", "Email support"] },
            { name: "Enterprise", price: "Custom", features: ["Unlimited convos", "Unlimited bots", "Dedicated support manager", "Custom AI models", "SSO/SAML"] }
          ].map((plan, idx) => (
            <div 
              key={idx} 
              className={`p-6 rounded-2xl border flex flex-col justify-between h-auto min-h-[320px] md:h-[340px] relative ${
                plan.active 
                  ? "border-[var(--brand-primary)] bg-gradient-to-b from-[var(--brand-primary)]/5 to-transparent shadow-md shadow-[var(--brand-primary)]/5" 
                  : "border-border bg-card"
              }`}
            >
              {plan.active && (
                <span className="absolute top-4 right-4 bg-[var(--brand-primary)] text-white text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full">
                  Active
                </span>
              )}
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-foreground">{plan.name}</h4>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
                    {plan.price !== "Custom" && <span className="text-xs text-muted-foreground">/month</span>}
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-muted-foreground">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <Check size={12} className="text-green-500 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>

              <Button 
                variant={plan.active ? "secondary" : "outline"} 
                className="w-full text-xs"
                disabled={plan.active}
              >
                {plan.active ? "Current Plan" : plan.name === "Enterprise" ? "Contact Sales" : "Upgrade"}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Payment methods */}
      <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-heading font-semibold text-sm">Payment Methods</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Manage credit cards and billing information.</p>
          </div>

          <Button 
            variant="outline" 
            size="sm" 
            className="text-xs"
            onClick={() => setShowAddCard(true)}
          >
            <Plus size={14} className="mr-1" /> Add Card
          </Button>
        </div>

        <div className="space-y-3">
          {[
            { brand: "Visa", last4: "4242", exp: "12/2026", primary: true },
            { brand: "Mastercard", last4: "8821", exp: "03/2025", expired: true }
          ].map((card, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 border border-border rounded-xl bg-background text-xs">
              <div className="flex items-center gap-3">
                <div className="h-8 w-12 rounded border border-border bg-muted flex items-center justify-center font-bold text-slate-500">
                  {card.brand}
                </div>
                <div>
                  <span className="font-semibold text-foreground">•••• •••• •••• {card.last4}</span>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Expires {card.exp}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {card.primary && (
                  <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20 text-[9px] font-bold uppercase">Primary</Badge>
                )}
                {card.expired && (
                  <Badge className="bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20 text-[9px] font-bold uppercase">Expired</Badge>
                )}
                <Button variant="ghost" size="sm" className="h-7 text-xs text-red-500 hover:text-red-700">Delete</Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invoice History */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden text-xs">
        <div className="p-4 border-b border-border bg-muted/20">
          <h3 className="font-heading font-semibold text-sm">Invoice Billing History</h3>
        </div>
        
        <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border bg-muted/10 text-muted-foreground font-semibold uppercase tracking-wider text-[10px]">
              <th className="p-4">Date</th>
              <th className="p-4">Invoice ID</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Download</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {[
              { date: "Jun 4, 2025", id: "#INV-1082", amount: "$49.00", status: "Paid" },
              { date: "May 4, 2025", id: "#INV-1041", amount: "$49.00", status: "Paid" },
              { date: "Apr 4, 2025", id: "#INV-1008", amount: "$49.00", status: "Paid" }
            ].map((inv, idx) => (
              <tr key={idx} className="hover:bg-muted/10">
                <td className="p-4">{inv.date}</td>
                <td className="p-4 font-mono text-muted-foreground">{inv.id}</td>
                <td className="p-4 font-semibold text-foreground">{inv.amount}</td>
                <td className="p-4">
                  <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20 text-[10px]">
                    {inv.status}
                  </Badge>
                </td>
                <td className="p-4 text-right">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                    <Download size={13} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* ADD CARD MODAL */}
      <AnimatePresence>
        {showAddCard && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#050508]/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-card border border-border w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4"
            >
              <div className="flex justify-between items-center">
                <span className="font-heading font-semibold text-sm">Add Payment Method</span>
                <button onClick={() => setShowAddCard(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              {successMsg ? (
                <div className="p-4 border border-green-500/10 bg-green-500/5 text-green-600 dark:text-green-400 text-xs font-semibold text-center rounded-xl">
                  {successMsg}
                </div>
              ) : (
                <form onSubmit={handleAddCard} className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Card Number</label>
                    <Input 
                      placeholder="Card number (xxxx xxxx xxxx xxxx)" 
                      value={newCardNumber}
                      onChange={(e) => setNewCardNumber(e.target.value)}
                      className="text-xs bg-background h-10"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold">Expiry Date</label>
                      <Input placeholder="MM/YY" className="text-xs bg-background h-10" required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold">CVV / CVC</label>
                      <Input placeholder="123" className="text-xs bg-background h-10" type="password" required />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-border">
                    <Button type="button" variant="ghost" className="text-xs h-9" onClick={() => setShowAddCard(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-secondary)] text-xs h-9">
                      Link Credit Card
                    </Button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
