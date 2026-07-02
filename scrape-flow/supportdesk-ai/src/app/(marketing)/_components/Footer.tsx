'use client';
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const footerCols = {
  Product:   ['Features', 'Pricing', 'Integrations', 'Security', 'Roadmap', 'Changelog'],
  Resources: ['Documentation', 'API Reference', 'Status Page', 'Community', 'Blog'],
  Company:   ['About', 'Careers', 'Press', 'Contact'],
  Legal:     ['Privacy Policy', 'Terms', 'Cookie Policy', 'GDPR'],
};

const TwitterIcon = ({size=18}: {size?:number}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>;
const GithubIcon = ({size=18}: {size?:number}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>;
const LinkedinIcon = ({size=18}: {size?:number}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>;

export function Footer() {
  return (
    <footer className="w-full bg-gray-50/60 px-4 py-6 relative z-10">
      {/* Card */}
      <div
        className="w-full rounded-2xl md:rounded-3xl bg-white p-5 sm:p-8 md:p-12 lg:p-20 text-left"
        style={{
          boxShadow:
            '0 0 0 1px rgba(99,102,241,0.07), 0 4px 6px -1px rgba(99,102,241,0.05), 0 24px 60px -12px rgba(99,102,241,0.12), 0 8px 32px -8px rgba(0,0,0,0.06)',
        }}
      >
        {/* Top CTA Banner */}
        <div className="w-full rounded-xl md:rounded-2xl bg-gradient-to-r from-indigo-50 via-violet-50 to-indigo-50 border border-indigo-100 px-4 sm:px-8 py-5 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-4 mb-10 md:mb-14 text-center md:text-left">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-indigo-700 tracking-wide">Start for free today</span>
            <span className="text-xs text-gray-500">No credit card required · 14-day trial · Cancel anytime</span>
          </div>
          <button className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm shadow-indigo-200 w-full sm:w-auto">
            Get started free →
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-10 mb-10 md:mb-14">
          {/* Brand col */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-2 flex flex-col items-start gap-4 sm:gap-5">
            <Link href="/">
              <Image src="/logo.png" alt="SupportLey" width={160} height={36} className="h-8 md:h-9 w-auto object-contain" />
            </Link>

            <p className="text-gray-500 text-sm leading-relaxed max-w-[280px] sm:max-w-[240px]">
              The AI-powered support platform that handles{' '}
              <span className="font-semibold text-gray-700">73% of conversations</span>{' '}
              automatically, so your team can focus on what matters.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-1">
              {[
                { icon: <TwitterIcon size={16} />, label: 'Twitter' },
                { icon: <GithubIcon size={16} />, label: 'GitHub' },
                { icon: <LinkedinIcon size={16} />, label: 'LinkedIn' },
                { icon: <MessageCircle size={16} />, label: 'Discord' },
              ].map(({ icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                >
                  {icon}
                </a>
              ))}
            </div>

            {/* Trust badges */}
            <div className="flex items-center gap-2 flex-wrap mt-1">
              {['SOC 2', 'GDPR', 'ISO 27001'].map(badge => (
                <span
                  key={badge}
                  className="text-[10px] font-semibold text-gray-500 bg-gray-100 border border-gray-200 px-2 py-1 rounded-md tracking-wide"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerCols).map(([title, links]) => (
            <div key={title} className="flex flex-col items-start gap-2.5 sm:gap-3">
              <div className="text-[10px] uppercase tracking-[0.12em] font-bold text-indigo-500 mb-0.5">
                {title}
              </div>
              <div className="flex flex-col gap-2 sm:gap-2.5 text-sm text-gray-500">
                {links.map(link => (
                  <Link
                    key={link}
                    href="#"
                    className="hover:text-indigo-600 hover:translate-x-0.5 transition-all duration-150 inline-flex items-center gap-1 group"
                  >
                    <span className="w-0 group-hover:w-2 h-px bg-indigo-400 transition-all duration-150 rounded-full" />
                    {link}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Divider with gradient */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-indigo-100 to-transparent mb-6 md:mb-8" />

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5 sm:gap-2 text-gray-400 flex-wrap justify-center">
            <Image src="/logo.png" alt="SupportLey" width={100} height={22} className="h-5 md:h-6 w-auto object-contain brightness-0 opacity-70" />
            <span className="text-gray-300 hidden sm:inline">·</span>
            <span className="text-gray-400">&copy; 2025 All rights reserved</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
            <div className="flex items-center gap-1.5 sm:gap-2 text-gray-500 bg-gray-50 px-2.5 sm:px-3 py-1.5 rounded-full border border-gray-200">
              <span className="flex h-2 w-2 rounded-full bg-green-500 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              </span>
              <span className="hidden sm:inline">All systems</span> Operational
            </div>
            <span className="text-gray-400">Made with ♥ for support teams</span>
          </div>
        </div>
      </div>
    </footer>
  );
}