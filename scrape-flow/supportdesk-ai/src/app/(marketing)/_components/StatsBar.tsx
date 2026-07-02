'use client';
import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const stats = [
  { end: 12400, suffix: '+', label: 'Companies worldwide',   decimals: 0 },
  { end: 73,    suffix: '%', label: 'Resolution rate (avg)', decimals: 0 },
  { end: 1.8,   suffix: 'min', label: 'Avg response time',  decimals: 1 },
  { end: 99.9,  suffix: '%', label: 'Uptime SLA',           decimals: 1 },
];

function useCountUp(end: number, decimals: number, active: boolean) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const duration = 1800;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setVal(current);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [end, active]);
  return decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString();
}

function StatItem({ end, suffix, label, decimals, active }: typeof stats[0] & { active: boolean }) {
  const value = useCountUp(end, decimals, active);
  return (
    <motion.div 
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
      }}
      className="flex flex-col items-center justify-center px-8 py-8
                    border-r border-gray-100 last:border-r-0"
    >
      <div className="text-4xl md:text-5xl font-semibold text-gray-900 mb-2 tabular-nums"
           style={{ fontFamily: "'Sora', sans-serif" }}>
        {value}{suffix}
      </div>
      <div className="text-sm text-gray-400 text-center">{label}</div>
    </motion.div>
  );
}

export function StatsBar() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section ref={ref} className="bg-white border-y border-gray-100">
      <motion.div 
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              staggerChildren: 0.15
            }
          }
        }}
        initial="hidden"
        animate={isInView ? 'show' : 'hidden'}
        className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4"
      >
        {stats.map(stat => (
          <StatItem key={stat.label} {...stat} active={isInView} />
        ))}
      </motion.div>
    </section>
  );
}
