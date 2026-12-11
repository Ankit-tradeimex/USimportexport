'use client';

import { useEffect, useRef, useState } from 'react';

// Shown until the CMS has its own numbers (CMS -> Pages -> Home -> Hero -> Numbers strip).
const STATS = [
  { end: 8, suffix: '+', label: 'Years Of Experience' },
  { end: 10, suffix: 'k+', label: 'Clients' },
  { end: 100, suffix: '+', label: 'Countries Covered' },
  { end: 1, suffix: 'B+', label: 'Reports Delivered' },
];

// Counts from 0 to `end` once the element scrolls into view.
function CountUp({ end, suffix, start }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!start) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setVal(end);
      return;
    }
    const duration = 1600;
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      setVal(Math.round(end * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, end]);

  return (
    <>
      {val}
      {suffix}
    </>
  );
}

export default function Stats({ items = STATS }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="bg-transparent dark:bg-slate-950">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-slate-200/80 bg-linear-to-b from-white to-slate-50 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_40px_-18px_rgba(10,49,97,0.22)] dark:border-white/10 dark:bg-[#0d0d1a] dark:bg-none dark:shadow-none">
        {/* dark mode: the original soft glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 hidden h-48 w-[60%] -translate-x-1/2 rounded-full bg-[#5DBAF6]/20 blur-3xl dark:block" />

        <div className="relative grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-slate-200 dark:lg:divide-white/10">
          {items.map((s, i) => (
            <div
              key={s.label}
              className={`group px-4 py-7 text-center transition-colors duration-300 sm:px-6 lg:py-9 ${
                i < 2 ? 'border-none border-slate-200 lg:border-b-0 dark:border-white/10' : ''
              } ${i % 2 === 0 ? 'border-r border-slate-200 lg:border-r-0 dark:border-white/10' : ''}`}
            >
              <p className="bg-linear-to-b from-[#0A3161] to-[#B31942] bg-clip-text text-3xl font-semibold tabular-nums tracking-tight text-transparent sm:text-4xl dark:from-white dark:to-[#5DBAF6]">
                <CountUp end={s.end} suffix={s.suffix} start={inView} />
              </p>
              <span
                aria-hidden="true"
                className="mx-auto mt-2.5 block h-0.5 w-6 rounded-full bg-linear-to-r from-[#B31942] to-[#0A3161] transition-all duration-300 group-hover:w-10 dark:hidden"
              />
              <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:text-xs dark:mt-3 dark:text-sm dark:font-medium dark:tracking-[0.14em] dark:text-neutral-400">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
