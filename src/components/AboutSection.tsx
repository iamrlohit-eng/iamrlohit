import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { PROFILE } from '../data/profile';

export function AboutSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="about" className="border-b border-[#CCCCCC]/12">
      {/* Subtle animated marquee ribbon divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-b border-[#CCCCCC]/12 py-4 select-none"
      >
        <div className="animate-marquee flex items-center gap-10">
          {[...PROFILE.marqueeItems, ...PROFILE.marqueeItems].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex items-center gap-10 font-display text-sm font-medium tracking-[0.06em] text-[#ADACAC]/75 whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="h-1 w-1 rounded-full bg-[#7F40FF]" />
            </span>
          ))}
        </div>
      </div>

      {/* Editorial About layout */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-[#C2A4FF]">01. About me</p>
            <h2
              className="mt-3 font-display font-medium tracking-[0.02em] text-[#EAE5EC]"
              style={{
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              Learning by building with data &amp; AI.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#ADACAC]">
              {PROFILE.institution}
              <br />
              {PROFILE.locationShort}
            </p>
          </div>

          <div className="lg:col-span-8">
            {/* Large editorial statement echoing moncy.dev 29px body rhythm */}
            <p
              className="font-sans font-semibold tracking-[0.015em] text-[#EAE5EC]"
              style={{
                fontSize: 'clamp(1.35rem, 2.25vw, 1.825rem)',
                lineHeight: 1.32,
                textWrap: 'pretty',
              }}
            >
              {PROFILE.statementHighlight}
            </p>

            <div className="mt-8 space-y-5 max-w-[66ch] text-[15px] leading-[1.72] text-[#ADACAC] sm:text-base">
              <p>{PROFILE.summaryParagraphs[1]}</p>
              <p>{PROFILE.summaryParagraphs[2]}</p>

              {expanded && (
                <div className="space-y-5 pt-1">
                  <p>{PROFILE.summaryParagraphs[0]}</p>
                  <p>{PROFILE.summaryParagraphs[3]}</p>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[#CCCCCC]/12 pt-6">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#EAE5EC] transition-colors hover:text-[#C2A4FF]"
              >
                <span>{expanded ? 'Show concise view' : 'Read full LinkedIn summary'}</span>
                {expanded ? (
                  <ChevronUp className="h-4 w-4 text-[#C2A4FF]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#C2A4FF]" />
                )}
              </button>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#ADACAC] transition-colors hover:text-[#EAE5EC]"
              >
                <span>View GitHub Profile</span>
                <ArrowUpRight className="h-4 w-4 text-[#C2A4FF]" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
