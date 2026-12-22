import { motion } from 'motion/react';
import { useState } from 'react';
import { FOCUS_PILLARS, SKILL_NODES } from '../data/profile';
import { FocusCanvas } from './FocusCanvas';

type FilterGroup = 'all' | 'ai' | 'data' | 'foundations';

const FILTERS: Array<{ id: FilterGroup; label: string }> = [
  { id: 'all', label: 'All Areas' },
  { id: 'ai', label: 'AI & LLMs' },
  { id: 'data', label: 'Python & Data' },
  { id: 'foundations', label: 'Foundations' },
];

export function FocusSection() {
  const [activeFilter, setActiveFilter] = useState<FilterGroup>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('genai');

  const selectedNode = SKILL_NODES.find((n) => n.id === selectedNodeId) ?? SKILL_NODES[0];
  const visibleButtons = SKILL_NODES.filter(
    (node) => activeFilter === 'all' || node.group === activeFilter
  );

  return (
    <section id="focus" className="border-b border-[#CCCCCC]/12">
      <div className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#C2A4FF]">03. What I focus on</p>
          <h2
            className="mt-3 font-display font-medium tracking-[0.02em] text-[#EAE5EC]"
            style={{
              fontSize: 'clamp(1.9rem, 3.4vw, 2.9rem)',
              lineHeight: 1.05,
              textWrap: 'balance',
            }}
          >
            Core skills &amp; active learning areas.
          </h2>
        </div>

        {/* Signature moncy.dev corner-bracket capability frames */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FOCUS_PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="corner-frame flex flex-col justify-between bg-[#0D0B10]/80 p-7 transition-colors duration-200 hover:bg-[#14111A]/85"
            >
              <span className="corner-bottom" aria-hidden="true" />
              <div>
                <p className="font-mono text-xs text-[#C2A4FF] tabular-nums">{pillar.index}</p>
                <h3 className="mt-4 font-display text-xl font-medium tracking-[0.015em] text-[#EAE5EC]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-[#ADACAC]">{pillar.summary}</p>
              </div>

              <p className="mt-7 border-t border-[#CCCCCC]/12 pt-4 text-xs leading-relaxed text-[#ADACAC]">
                {pillar.items.join(' · ')}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Interactive Learning Constellation Canvas */}
        <div className="mt-16 border-t border-[#CCCCCC]/12 pt-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-display text-2xl font-medium text-[#EAE5EC]">
                Skill Map
              </h3>
              <p className="mt-1.5 text-sm text-[#ADACAC]">
                Select any node or topic below to see how it connects to Lohith&apos;s coursework and self-study.
              </p>
            </div>

            {/* Interactive filter segmented buttons */}
            <div
              role="group"
              aria-label="Filter skill map"
              className="flex flex-wrap items-center gap-1 rounded-sm border border-[#CCCCCC]/14 bg-[#0D0B10] p-1"
            >
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => {
                      setActiveFilter(filter.id);
                      const firstMatch = SKILL_NODES.find(
                        (n) => filter.id === 'all' || n.group === filter.id
                      );
                      if (firstMatch) setSelectedNodeId(firstMatch.id);
                    }}
                    className={`min-h-[34px] rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#7F40FF] text-[#EAE5EC]'
                        : 'text-[#ADACAC] hover:text-[#EAE5EC]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 rounded-sm border border-[#CCCCCC]/12 bg-[#09070C]/80 overflow-hidden">
              <FocusCanvas
                activeFilter={activeFilter}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
              />
            </div>

            <div className="flex flex-col justify-between lg:col-span-4">
              <div>
                <p className="text-xs font-medium text-[#C2A4FF]">
                  {selectedNode.group === 'ai'
                    ? 'AI & Large Language Models'
                    : selectedNode.group === 'data'
                      ? 'Python & Data Stack'
                      : 'Engineering Foundations'}
                </p>
                <h4 className="mt-2 font-display text-2xl font-medium text-[#EAE5EC]">
                  {selectedNode.label}
                </h4>
                <p className="mt-3 text-sm leading-[1.7] text-[#ADACAC]">
                  {selectedNode.description}
                </p>
              </div>

              <div className="mt-7 border-t border-[#CCCCCC]/12 pt-5">
                <p className="text-xs text-[#ADACAC] mb-3">Quick select</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {visibleButtons.map((node) => {
                    const active = node.id === selectedNodeId;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`text-left text-sm transition-colors duration-150 border-b pb-0.5 whitespace-nowrap ${
                          active
                            ? 'border-[#C2A4FF] font-medium text-[#EAE5EC]'
                            : 'border-transparent text-[#ADACAC] hover:text-[#EAE5EC]'
                        }`}
                      >
                        {node.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
