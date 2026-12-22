import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { PROFILE } from '../data/profile';

const TOPICS = ['Internship', 'Hackathon', 'Project Collaboration', 'Mentorship'] as const;

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'draft' | null>(null);
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>('Internship');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const copyValue = async (value: string, field: 'email' | 'phone' | 'draft') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2200);
    } catch {
      setSubmittedNotice('Clipboard access unavailable. You can copy directly from the link above.');
    }
  };

  const buildDraft = () => {
    const greeting = senderName.trim() ? `Hi Lohith,\n\nMy name is ${senderName.trim()}.` : 'Hi Lohith,';
    const body =
      message.trim() ||
      `I came across your AI & ML portfolio and would love to connect regarding a ${topic.toLowerCase()} opportunity.`;
    return `${greeting}\n\n${body}\n\nBest regards${senderName.trim() ? `,\n${senderName.trim()}` : ''}`;
  };

  const handleOpenMail = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${topic} Inquiry — via Portfolio`);
    const body = encodeURIComponent(buildDraft());
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setSubmittedNotice(`Opening your email app with a draft addressed to ${PROFILE.email}.`);
  };

  return (
    <footer id="contact" className="relative overflow-hidden bg-[#050405]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[720px] -translate-x-1/2 violet-halo opacity-80"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto max-w-[1280px] px-6 pb-12 pt-20 md:px-10 md:pt-28"
      >
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left contact details column */}
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#C2A4FF]">06. Contact</p>
            <h2
              className="mt-3 font-display font-semibold tracking-[0.015em] text-[#EAE5EC]"
              style={{
                fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)',
                lineHeight: 1.02,
                textWrap: 'balance',
              }}
            >
              Let&apos;s build something meaningful.
            </h2>

            <p className="mt-5 max-w-[48ch] text-[15px] leading-[1.7] text-[#ADACAC]">
              Open to internships, project collaborations, hackathons, and mentorship in AI, Data Science, and emerging tech.
            </p>

            {/* Clean hairline contact rows */}
            <dl className="mt-10 border-t border-[#CCCCCC]/14">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CCCCCC]/12 py-4">
                <div className="min-w-0">
                  <dt className="text-xs text-[#ADACAC]">Email</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="font-display text-lg text-[#EAE5EC] transition-colors hover:text-[#C2A4FF] break-all"
                    >
                      {PROFILE.email}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(PROFILE.email, 'email')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs font-medium text-[#ADACAC] transition-colors hover:text-[#EAE5EC] whitespace-nowrap shrink-0"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#C2A4FF]" />
                      <span className="text-[#C2A4FF]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CCCCCC]/12 py-4">
                <div>
                  <dt className="text-xs text-[#ADACAC]">Phone</dt>
                  <dd className="mt-1">
                    <a
                      href={PROFILE.phoneHref}
                      className="font-display text-lg text-[#EAE5EC] tabular-nums transition-colors hover:text-[#C2A4FF]"
                    >
                      {PROFILE.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(PROFILE.phoneDisplay, 'phone')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 px-3 text-xs font-medium text-[#ADACAC] transition-colors hover:text-[#EAE5EC] whitespace-nowrap shrink-0"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#C2A4FF]" />
                      <span className="text-[#C2A4FF]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CCCCCC]/12 py-4">
                <div className="min-w-0">
                  <dt className="text-xs text-[#ADACAC]">LinkedIn</dt>
                  <dd className="mt-1">
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 font-display text-lg text-[#EAE5EC] transition-colors hover:text-[#C2A4FF]"
                    >
                      <span className="truncate">{PROFILE.linkedinLabel}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C2A4FF] shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CCCCCC]/12 py-4">
                <div className="min-w-0">
                  <dt className="text-xs text-[#ADACAC]">GitHub</dt>
                  <dd className="mt-1">
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 font-display text-lg text-[#EAE5EC] transition-colors hover:text-[#C2A4FF]"
                    >
                      <span className="truncate">{PROFILE.githubLabel}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C2A4FF] shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </dd>
                </div>
              </div>

              <div className="py-4">
                <dt className="text-xs text-[#ADACAC]">Location</dt>
                <dd className="mt-1 text-sm text-[#EAE5EC]">{PROFILE.locationShort}</dd>
              </div>
            </dl>
          </div>

          {/* Right mailto draft composer */}
          <div className="lg:col-span-6 lg:pl-6">
            <form
              onSubmit={handleOpenMail}
              className="corner-frame bg-[#0D0B10]/85 p-7 sm:p-9"
            >
              <span className="corner-bottom" aria-hidden="true" />

              <h3 className="font-display text-xl font-medium text-[#EAE5EC]">
                Compose a quick note
              </h3>
              <p className="mt-1.5 text-sm text-[#ADACAC]">
                Prepares a ready-to-send email draft to {PROFILE.email}.
              </p>

              <div className="mt-6">
                <label className="block text-xs font-medium text-[#ADACAC] mb-2.5">
                  Topic
                </label>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((item) => {
                    const active = topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        className={`min-h-[36px] rounded-sm border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          active
                            ? 'border-[#C2A4FF] bg-[#7F40FF]/25 text-[#EAE5EC]'
                            : 'border-[#CCCCCC]/16 bg-transparent text-[#ADACAC] hover:border-[#CCCCCC]/35 hover:text-[#EAE5EC]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="sender-name"
                  className="block text-xs font-medium text-[#ADACAC] mb-2"
                >
                  Your name
                </label>
                <input
                  id="sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-sm border border-[#CCCCCC]/18 bg-[#050405] px-4 py-2.5 text-sm text-[#EAE5EC] placeholder:text-[#ADACAC]/45 focus:border-[#C2A4FF] focus:outline-none"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="note-message"
                  className="block text-xs font-medium text-[#ADACAC] mb-2"
                >
                  Message
                </label>
                <textarea
                  id="note-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Share details about the ${topic.toLowerCase()} or idea...`}
                  className="w-full resize-none rounded-sm border border-[#CCCCCC]/18 bg-[#050405] px-4 py-2.5 text-sm leading-relaxed text-[#EAE5EC] placeholder:text-[#ADACAC]/45 focus:border-[#C2A4FF] focus:outline-none"
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#7F40FF] px-6 py-2.5 text-sm font-medium text-[#EAE5EC] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#915CFF]"
                >
                  <Mail className="h-4 w-4" />
                  <span>Open in Email</span>
                </button>

                <button
                  type="button"
                  onClick={() => copyValue(buildDraft(), 'draft')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-sm font-medium text-[#ADACAC] whitespace-nowrap shrink-0 transition-colors hover:text-[#EAE5EC]"
                >
                  {copiedField === 'draft' ? (
                    <>
                      <Check className="h-4 w-4 text-[#C2A4FF]" />
                      <span className="text-[#C2A4FF]">Draft copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy draft</span>
                    </>
                  )}
                </button>
              </div>

              {submittedNotice && (
                <p className="mt-4 text-xs text-[#C2A4FF]" role="status">
                  {submittedNotice}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Quiet minimal footer */}
        <div className="mt-20 flex flex-col gap-4 border-t border-[#CCCCCC]/12 pt-8 text-xs text-[#ADACAC] sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span>© 2026 {PROFILE.name}</span>
            <span className="mx-2 text-[#CCCCCC]/35" aria-hidden="true">
              ·
            </span>
            <span>{PROFILE.institution}</span>
          </p>

          <div className="flex items-center gap-6">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#EAE5EC]"
            >
              GitHub
            </a>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 text-[#EAE5EC] transition-colors hover:text-[#C2A4FF]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
