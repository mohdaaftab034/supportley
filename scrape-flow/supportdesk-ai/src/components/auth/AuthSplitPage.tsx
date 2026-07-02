"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type AuthMode = "login" | "signup";

interface AuthSplitPageProps {
  mode: AuthMode;
}

export function AuthSplitPage({ mode }: AuthSplitPageProps) {
  const isLogin = mode === "login";
  const router = useRouter();
  const { login, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (!res.success) {
          setError(res.error || "Login failed");
          setLoading(false);
          return;
        }
        router.push("/workspaces");
      } else {
        if (!name.trim()) {
          setError("Full name is required");
          setLoading(false);
          return;
        }
        const res = await register(name, email, password);
        if (!res.success) {
          setError(res.error || "Registration failed");
          setLoading(false);
          return;
        }
        router.push("/workspaces");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-200 p-3 sm:p-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl sm:rounded-[1.8rem] border border-slate-300/70 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.16)] lg:grid-cols-2">
        <section className="px-4 py-5 sm:px-10 sm:py-8 md:px-12 md:py-10">
          <Link href="/" className="mb-6 sm:mb-10 inline-flex items-center sm:mb-12">
            <Image src="/logo.png" alt="SupportLey" width={160} height={36} className="h-8 sm:h-9 w-auto object-contain" />
          </Link>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900" style={{ fontFamily: "'Sora', sans-serif" }}>
            {isLogin ? "Welcome Back!" : "Create your account"}
          </h1>
          <p className="mt-2 sm:mt-3 max-w-md text-sm sm:text-base text-slate-600">
            {isLogin
              ? "Sign in to access your dashboard and continue optimizing your support workflow."
              : "Join SupportLey and launch your AI-powered support operations in minutes."}
          </p>

          <div className="mt-4 sm:mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:hidden">
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="relative aspect-16/10">
                <Image
                  src="/dashboard.png"
                  alt="Dashboard preview"
                  fill
                  sizes="(max-width: 1024px) 50vw, 0vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="relative aspect-16/10">
                <Image
                  src="/conversation.png"
                  alt="Conversation preview"
                  fill
                  sizes="(max-width: 1024px) 50vw, 0vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 sm:h-12 w-full rounded-xl border border-slate-300 bg-white px-3 sm:px-4 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1 sm:mb-1.5 block text-xs sm:text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 sm:h-12 w-full rounded-xl border border-slate-300 bg-white px-3 sm:px-4 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 sm:mb-1.5 block text-xs sm:text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder={isLogin ? "Enter your password" : "Create a password (min. 8 characters)"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 sm:h-12 w-full rounded-xl border border-slate-300 bg-white px-3 sm:px-4 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                required
                minLength={8}
              />
            </div>

            {isLogin && (
              <div className="text-right">
                <Link href="/forgot-password" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  Forgot Password?
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 sm:h-12 w-full items-center justify-center rounded-xl bg-slate-900 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Please wait..." : isLogin ? "Login" : "Get Started"}
            </button>

            <div className="relative py-2 text-center text-[10px] sm:text-xs uppercase tracking-[0.18em] text-slate-400">
              <span className="relative z-10 bg-white px-3">or</span>
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-slate-200" />
            </div>

            <button
              type="button"
              className="inline-flex h-11 sm:h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Continue with Google
            </button>

            <button
              type="button"
              className="inline-flex h-11 sm:h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Continue with Apple
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <Link href={isLogin ? "/signup" : "/login"} className="font-medium text-indigo-600 hover:text-indigo-500">
              {isLogin ? "Sign Up" : "Login"}
            </Link>
          </p>
        </section>

        <aside className="relative hidden overflow-hidden bg-linear-to-br from-slate-900 via-cyan-950 to-indigo-900 px-8 py-10 text-white lg:block lg:px-10">
          <div className="pointer-events-none absolute -right-20 -top-16 h-72 w-72 rounded-full bg-cyan-200/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-10 bottom-16 h-60 w-60 rounded-full bg-indigo-300/20 blur-3xl" />

          <div className="relative z-10 flex h-full flex-col justify-center">
            <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight" style={{ fontFamily: "'Sora', sans-serif" }}>
              {isLogin ? "Smarter support, faster outcomes" : "Launch modern support automation"}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-200">
              &ldquo;SupportLey helps our team move faster, resolve more issues automatically, and keep customer satisfaction high across every channel.&rdquo;
            </p>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-sm font-semibold">MC</div>
              <div>
                <p className="text-sm font-medium">Maya Carter</p>
                <p className="text-xs text-slate-300">Head of Customer Experience</p>
              </div>
            </div>

            <div className="mt-8 relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm">
                <div className="relative aspect-video">
                  <Image
                    src={isLogin ? "/dashboard.png" : "/conversation.png"}
                    alt={isLogin ? "Support dashboard screenshot" : "Support conversation screenshot"}
                    fill
                    priority
                    sizes="(min-width: 1024px) 40vw, 0vw"
                    className="object-cover"
                  />
                </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
