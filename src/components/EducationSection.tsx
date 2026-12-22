import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EDUCATION } from '../data/profile';

export function EducationSection() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0.5);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setProgress(1);
      return;
    }

    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const raw = (viewportH * 0.72 - rect.top) / Math.max(rect.height, 1);
      setProgress(Math.max(0.18, Math.min(1, raw)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <section id="education" className="border-b border-[#CCCCCC]/12">
      <div className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#C2A4FF]">05. Education</p>
          <h2
            className="mt-3 font-display font-medium tracking-[0.02em] text-[#EAE5EC]"
            style={{
              fontSize: 'clamp(1.9rem, 3.4vw, 2.9rem)',
              lineHeight: 1.05,
              textWrap: 'balance',
            }}
          >
            Academic timeline.
          </h2>
        </div>

        {/* Scroll-linked vertical glowing violet beam inspired by moncy.dev */}
        <div ref={sectionRef} className="relative mt-14 pl-8 sm:pl-12">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-px bg-[#CCCCCC]/16 sm:left-3.5"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-[2px] origin-top bg-gradient-to-b from-[#C2A4FF] via-[#7F40FF] to-[#7F40FF]/30 transition-transform duration-150 ease-out sm:left-3.5"
            style={{ transform: `scaleY(${progress})` }}
          />

          <div className="space-y-14">
            {EDUCATION.map((edu, index) => (
              <motion.article
                key={edu.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative grid gap-4 md:grid-cols-12 md:gap-8"
              >
                {/* Timeline node marker */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-8 top-2 h-3 w-3 rounded-full border sm:-left-12 sm:h-3.5 sm:w-3.5 ${
                    index === 0
                      ? 'border-[#C2A4FF] bg-[#7F40FF] shadow-[0_0_16px_rgba(127,64,255,0.75)]'
                      : 'border-[#CCCCCC]/45 bg-[#050405]'
                  }`}
                />

                <div className="md:col-span-3">
                  <p className="font-display text-2xl font-medium text-[#C2A4FF] tabular-nums">
                    {edu.period}
                  </p>
                  <p className="mt-1 text-xs text-[#ADACAC]">{edu.dateRange}</p>
                </div>

                <div className="md:col-span-9">
                  <h3 className="font-display text-2xl font-medium tracking-[0.015em] text-[#EAE5EC]">
                    {edu.institution}
                  </h3>
                  <p className="mt-2 text-sm text-[#EAE5EC]/88">
                    {edu.degree}
                    <span className="mx-2 text-[#CCCCCC]/35" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#ADACAC]">{edu.field}</span>
                  </p>

                  <div className="mt-4 space-y-2 max-w-[65ch]">
                    {edu.highlights.map((note) => (
                      <p key={note} className="text-sm leading-[1.7] text-[#ADACAC]">
                        {note}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
