"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const quickLinks = [
  {
    title: "Getting Started",
    description: "Create your first chatbot in 5 minutes",
    href: "/docs/getting-started/introduction",
    icon: (
      <svg className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342" />
      </svg>
    ),
  },
  {
    title: "API Reference",
    description: "Integrate Supportley programmatically",
    href: "/docs/api-reference/authentication",
    icon: (
      <svg className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0 0 21 18V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v12a2.25 2.25 0 0 0 2.25 2.25Z" />
      </svg>
    ),
  },
  {
    title: "Integrations",
    description: "Connect with WordPress, Shopify, and more",
    href: "/docs/integrations/website-embed",
    icon: (
      <svg className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m9.86-2.363 1.76-1.757a4.5 4.5 0 0 1 6.364 6.364l-4.5 4.5a4.5 4.5 0 0 1-6.364 0" />
      </svg>
    ),
  },
  {
    title: "FAQ",
    description: "Common questions and troubleshooting",
    href: "/docs/faq",
    icon: (
      <svg className="size-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
      </svg>
    ),
  },
];

const popularArticles = [
  { title: "Quick Start — Create a chatbot in 5 minutes", href: "/docs/getting-started/quick-start" },
  { title: "Installing the widget on your website", href: "/docs/getting-started/installing-the-widget" },
  { title: "Understanding AI models (Groq, DeepSeek, ChatGPT)", href: "/docs/chatbot-setup/ai-models" },
  { title: "How RAG works with your knowledge base", href: "/docs/chatbot-setup/knowledge-base" },
  { title: "Managing conversations in the inbox", href: "/docs/conversations/inbox-overview" },
  { title: "Starter vs Pro vs Enterprise plans", href: "/docs/plans-and-billing/starter-vs-pro-vs-enterprise" },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      <header className="sticky top-0 z-50 w-full border-b border-border-light bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-[#1e293b] dark:bg-[#0f172a]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold text-text-primary">
            <img src="/logo.png" alt="Supportley" className="size-14" />
          </Link>

          <div className="hidden flex-1 md:block" />

          <div className="hidden items-center gap-4 md:flex">
            <Link href="/docs/getting-started/introduction" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
              Docs
            </Link>
            <Link href="/docs/api-reference/authentication" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
              API Reference
            </Link>
            <Link href="/docs/changelog" className="text-sm text-text-secondary hover:text-text-primary transition-colors">
              Changelog
            </Link>
          </div>

          <div className="flex-1 md:hidden" />

          <Link
            href="https://app.supportley.app"
            className="inline-flex items-center rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
          >
            Back to App
          </Link>
        </div>
      </header>

      <main className="w-full max-w-7xl px-6 pb-24 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <h1 className="font-display text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Everything you need to build with Supportley
          </h1>
          <p className="mt-4 text-lg text-text-secondary">
            Comprehensive documentation to help you integrate, configure, and make the most of Supportley's AI-powered support platform.
          </p>

          <div className="mt-8 mx-auto max-w-xl">
            <div className="relative">
              <svg className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              <input
                type="text"
                placeholder="Search documentation... (Ctrl+K)"
                className="w-full rounded-xl border border-border-light bg-white py-3.5 pl-12 pr-4 text-sm text-text-primary placeholder:text-text-muted shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 dark:bg-[#1e293b] dark:border-[#334155]"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-border-light bg-gray-50 px-1.5 py-0.5 text-xs text-text-muted sm:flex">
                <span>⌘</span><span>K</span>
              </kbd>
            </div>
          </div>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((link) => (
            <Link
              key={link.title}
              href={link.href}
              className="group rounded-xl border border-border-light bg-white p-6 shadow-sm transition-all hover:shadow-md dark:bg-[#1e293b] dark:border-[#334155]"
            >
              <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-brand-light text-brand dark:bg-indigo-900/30">
                {link.icon}
              </div>
              <h3 className="font-display text-base font-semibold text-text-primary">{link.title}</h3>
              <p className="mt-1 text-sm text-text-secondary">{link.description}</p>
            </Link>
          ))}
        </div>

        <div className="mt-20">
          <h2 className="font-display text-2xl font-bold text-text-primary">Popular Articles</h2>
          <div className="mt-6 space-y-1">
            {popularArticles.map((article) => (
              <Link
                key={article.title}
                href={article.href}
                className="group flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-text-secondary transition-colors hover:bg-white hover:text-text-primary dark:hover:bg-[#1e293b]"
              >
                <svg className="size-4 shrink-0 text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                <span className="group-hover:text-brand transition-colors">{article.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
