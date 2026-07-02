"use client";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";

export function Hero() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    mouseX.set(clientX / innerWidth - 0.5);
    mouseY.set(clientY / innerHeight - 0.5);
  };

  const springConfig = { damping: 25, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const bgBlobX1 = useTransform(smoothX, [-0.5, 0.5], [-50, 50]);
  const bgBlobY1 = useTransform(smoothY, [-0.5, 0.5], [-50, 50]);

  const bgBlobX2 = useTransform(smoothX, [-0.5, 0.5], [50, -50]);
  const bgBlobY2 = useTransform(smoothY, [-0.5, 0.5], [50, -50]);

  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden marketing-content-start bg-slate-50 px-4 sm:px-6 lg:px-8 pb-20"
      style={{
        paddingTop: "112px",
        perspective: "1000px",
      }}
      onMouseMove={handleMouseMove}
    >
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[2.5rem] border border-slate-200 bg-white p-4 sm:p-6 md:p-10 shadow-[0_24px_80px_-24px_rgba(15,23,42,0.1)]">
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              style={{ x: bgBlobX1, y: bgBlobY1 }}
              className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-200/60 blur-3xl"
            />
            <motion.div
              style={{ x: bgBlobX2, y: bgBlobY2 }}
              className="absolute top-24 -right-32 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl"
            />
            <div
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.18) 1px, transparent 0)",
                backgroundSize: "28px 28px",
              }}
            />
          </div>

          <div className="relative z-10 mx-auto flex flex-col items-center text-center gap-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl flex flex-col items-center"
            >
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                New: AI Voice Support is now live
              </div>

              <h1
                className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-slate-900 flex flex-wrap justify-center gap-x-3 gap-y-2"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                {"Resolve issues before they escalate."
                  .split(" ")
                  .map((word, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, y: 25, filter: "blur(8px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.9,
                        ease: [0.16, 1, 0.3, 1],
                        delay: idx * 0.1 + 0.1,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  ))}
              </h1>

              <p className="mt-4 sm:mt-8 max-w-2xl text-sm sm:text-lg md:text-xl leading-6 sm:leading-8 text-slate-600">
                The AI-powered support platform that handles 73% of
                conversations automatically, so your team can focus on what
                matters most.
              </p>

              <div className="mt-6 sm:mt-10 flex flex-col justify-center gap-3 sm:gap-4 w-full sm:w-auto">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-[15px] font-medium text-white shadow-lg shadow-slate-900/10 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                >
                  Start Free - No card required
                </Link>
                <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-[15px] font-medium text-slate-700 shadow-sm transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50">
                  <svg
                    className="h-4 w-4 shrink-0 text-sky-500"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                  >
                    <path d="M3 2.5a.5.5 0 0 1 .765-.424l10 5a.5.5 0 0 1 0 .848l-10 5A.5.5 0 0 1 3 13.5v-11Z" />
                  </svg>
                  Watch 2-min demo
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm font-medium text-slate-500">
                <span>Trusted by 2,400+ teams</span>
                <span className="hidden h-4 w-px bg-slate-200 sm:block" />
                <span>Fast setup</span>
                <span className="hidden h-4 w-px bg-slate-200 sm:block" />
                <span>Built for scale</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                rotateX: cardRotateX,
                rotateY: cardRotateY,
                transformStyle: "preserve-3d",
              }}
              className="relative w-full max-w-5xl mt-8"
            >
              <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-b from-sky-100/50 to-indigo-100/50 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-200/50">
                <div className="border-b border-slate-200 bg-slate-50/80 backdrop-blur-sm px-5 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-rose-400" />
                      <span className="h-3 w-3 rounded-full bg-amber-400" />
                      <span className="h-3 w-3 rounded-full bg-emerald-400" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Support dashboard preview
                    </span>
                    <div className="w-12"></div>
                  </div>
                </div>
                <div className="p-4 sm:p-6 bg-slate-50">
                  <div className="rounded-xl sm:rounded-[1.4rem] border border-slate-200/60 bg-white shadow-sm overflow-hidden">
                    <Image
                      src="/dashboard.png"
                      alt="Support dashboard preview"
                      width={1200}
                      height={800}
                      priority
                      sizes="(min-width: 1024px) 1000px, 100vw"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
