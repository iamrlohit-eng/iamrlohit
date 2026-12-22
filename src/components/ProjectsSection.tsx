import { ArrowUpRight, GitFork, Github, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { MAJOR_PROJECTS, PROFILE, type MajorProject } from '../data/profile';

type ProjectFilter = 'all' | MajorProject['category'];

interface LiveRepoMeta {
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string | null;
}

const PROJECT_FILTERS: Array<{ id: ProjectFilter; label: string }> = [
  { id: 'all', label: `All (${MAJOR_PROJECTS.length})` },
  { id: 'ai', label: 'AI & LLMs' },
  { id: 'python', label: 'Python' },
  { id: 'web', label: 'Web & Privacy' },
];

const formatMonthYear = (iso: string | null, fallback: string) => {
  if (!iso) return fallback;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [liveMeta, setLiveMeta] = useState<Record<string, LiveRepoMeta>>({});
  const [repoCount, setRepoCount] = useState<number>(41);

  useEffect(() => {
    const controller = new AbortController();

    async function syncFromGitHub() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.githubUsername}`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(
            `https://api.github.com/users/${PROFILE.githubUsername}/repos?per_page=100&sort=pushed`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/vnd.github+json' },
            }
          ),
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          if (typeof userData?.public_repos === 'number' && userData.public_repos > 0) {
            setRepoCount(userData.public_repos);
          }
        }

        if (reposRes.ok) {
          const reposData = await reposRes.json();
          if (Array.isArray(reposData)) {
            const nextMap: Record<string, LiveRepoMeta> = {};
            for (const repo of reposData) {
              if (repo && typeof repo.name === 'string') {
                nextMap[repo.name] = {
                  stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
                  forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
                  language: typeof repo.language === 'string' ? repo.language : null,
                  pushedAt: typeof repo.pushed_at === 'string' ? repo.pushed_at : null,
                };
              }
            }
            setLiveMeta(nextMap);
          }
        }
      } catch {
        // Keep curated GitHub snapshot quietly if rate-limited or offline.
      }
    }

    syncFromGitHub();
    return () => controller.abort();
  }, []);

  const visibleProjects = MAJOR_PROJECTS.filter(
    (project) => filter === 'all' || project.category === filter
  );

  return (
    <section id="projects" className="border-b border-[#CCCCCC]/12">
      <div className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#C2A4FF]">02. Major projects</p>
            <h2
              className="mt-3 font-display font-medium tracking-[0.02em] text-[#EAE5EC]"
              style={{
                fontSize: 'clamp(1.9rem, 3.4vw, 2.9rem)',
                lineHeight: 1.05,
                textWrap: 'balance',
              }}
            >
              Selected builds from GitHub.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#ADACAC]">
              Top repositories from{' '}
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#EAE5EC] underline decoration-[#C2A4FF]/45 underline-offset-4 transition-colors hover:text-[#C2A4FF] hover:decoration-[#C2A4FF]"
              >
                {PROFILE.githubLabel}
              </a>
              <span className="mx-2 text-[#CCCCCC]/35" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">{repoCount} public repositories</span>
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter major projects"
            className="flex flex-wrap items-center gap-1 self-start rounded-sm border border-[#CCCCCC]/14 bg-[#0D0B10] p-1 lg:self-auto"
          >
            {PROJECT_FILTERS.map((item) => {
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

        {/* Clean 2-column editorial grid with moncy.dev corner brackets */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {visibleProjects.map((project, idx) => {
            const meta = liveMeta[project.repo];
            const displayLang = meta?.language ?? project.language;
            const displayDate = formatMonthYear(meta?.pushedAt ?? null, project.updatedLabel);

            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.6, delay: (idx % 4) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="corner-frame group flex flex-col justify-between bg-[#0D0B10]/85 p-7 transition-colors duration-200 hover:bg-[#14111A]/90"
              >
                <span className="corner-bottom" aria-hidden="true" />

                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-[#C2A4FF] tabular-nums">
                      {project.index}
                    </span>
                    <span className="text-xs text-[#ADACAC]">
                      {project.categoryLabel}
                      <span className="mx-2 text-[#CCCCCC]/35" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums">{displayDate}</span>
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-medium tracking-[0.015em] text-[#EAE5EC]">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors duration-150 hover:text-[#C2A4FF]"
                    >
                      {project.title}
                    </a>
                  </h3>

                  <p className="mt-3 max-w-[60ch] text-sm leading-[1.7] text-[#ADACAC]">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#CCCCCC]/12 pt-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#ADACAC]">
                    <span className="text-[#EAE5EC]/85">{displayLang}</span>
                    <span className="text-[#CCCCCC]/30" aria-hidden="true">
                      ·
                    </span>
                    <span>{project.stack}</span>
                    {meta && meta.stars > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#C2A4FF] tabular-nums">
                        <Star className="h-3 w-3" />
                        {meta.stars}
                      </span>
                    )}
                    {meta && meta.forks > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#ADACAC] tabular-nums">
                        <GitFork className="h-3 w-3" />
                        {meta.forks}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#C2A4FF] transition-colors hover:text-[#EAE5EC]"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EAE5EC] transition-colors hover:text-[#C2A4FF]"
                    >
                      <Github className="h-3.5 w-3.5 text-[#C2A4FF]" />
                      <span>Source</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-10 flex justify-start">
          <a
            href={`${PROFILE.githubUrl}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[42px] items-center gap-2 border-b border-[#C2A4FF]/45 pb-1 text-sm font-medium text-[#EAE5EC] transition-colors hover:border-[#C2A4FF] hover:text-[#C2A4FF]"
          >
            <Github className="h-4 w-4 text-[#C2A4FF]" />
            <span>Explore all {repoCount} repositories on GitHub</span>
            <ArrowUpRight className="h-4 w-4 text-[#C2A4FF] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
