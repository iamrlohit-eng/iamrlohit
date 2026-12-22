import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { CERTIFICATIONS, type CertificationItem } from '../data/profile';

type CertFilter = 'all' | CertificationItem['category'];

const CERT_FILTERS: Array<{ id: CertFilter; label: string }> = [
  { id: 'all', label: 'All (5)' },
  { id: 'ai', label: 'AI & GenAI' },
  { id: 'simulation', label: 'Simulations' },
  { id: 'event', label: 'Events' },
];

export function CredentialsSection() {
  const [filter, setFilter] = useState<CertFilter>('all');
  const [openId, setOpenId] = useState<string | null>(CERTIFICATIONS[0].id);

  const visibleCerts = CERTIFICATIONS.filter(
    (cert) => filter === 'all' || cert.category === filter
  );

  return (
    <section id="credentials" className="border-b border-[#CCCCCC]/12">
      <div className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#C2A4FF]">04. Credentials</p>
            <h2
              className="mt-3 font-display font-medium tracking-[0.02em] text-[#EAE5EC]"
              style={{
                fontSize: 'clamp(1.9rem, 3.4vw, 2.9rem)',
                lineHeight: 1.05,
                textWrap: 'balance',
              }}
            >
              Certifications &amp; job simulations.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter certifications"
            className="flex flex-wrap items-center gap-1 rounded-sm border border-[#CCCCCC]/14 bg-[#0D0B10] p-1 self-start md:self-auto"
          >
            {CERT_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`min-h-[34px] rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    active
                      ? 'bg-[#7F40FF] text-[#EAE5EC]'
                      : 'text-[#ADACAC] hover:text-[#EAE5EC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean editorial hairline ledger — zero nested card boxes */}
        <div className="mt-12 border-t border-[#CCCCCC]/16">
          {visibleCerts.map((cert) => {
            const isOpen = openId === cert.id;
            return (
              <div
                key={cert.id}
                className="border-b border-[#CCCCCC]/14 transition-colors duration-200 hover:bg-[#0D0B10]/65"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : cert.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-6 py-6 text-left sm:items-center sm:py-7 px-1 sm:px-3"
                >
                  <div className="grid flex-1 gap-2 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                    <span className="font-mono text-xs text-[#C2A4FF] tabular-nums sm:col-span-1">
                      {cert.index}
                    </span>
                    <span className="font-display text-lg font-medium text-[#EAE5EC] sm:col-span-7 sm:text-xl">
                      {cert.title}
                    </span>
                    <span className="text-xs text-[#ADACAC] sm:col-span-4 sm:text-right">
                      {cert.issuer}
                      <span className="mx-2 text-[#CCCCCC]/35" aria-hidden="true">
                        ·
                      </span>
                      {cert.categoryLabel}
                    </span>
                  </div>

                  <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#C2A4FF] sm:mt-0">
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-1 pb-7 sm:px-3">
                        <div className="grid sm:grid-cols-12 sm:gap-6">
                          <div className="hidden sm:block sm:col-span-1" aria-hidden="true" />
                          <p className="max-w-[66ch] text-sm leading-[1.72] text-[#ADACAC] sm:col-span-9">
                            {cert.summary}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
