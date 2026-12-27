import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PortfolioProject } from '../utils/portfolioLogic';

interface CaseStudyModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onInquire: (scope: string) => void;
}

type ModalTab = 'overview' | 'specs' | 'outcomes';

export function CaseStudyModal({
  project,
  onClose,
  onNavigate,
  onInquire,
}: CaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      setActiveTab('overview');
      setImgFailed(false);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        onNavigate('next');
      } else if (event.key === 'ArrowLeft') {
        onNavigate('prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onNavigate]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="case-study-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="monograph-dialog"
    >
      {project && (
        <div className="flex max-h-[92vh] flex-col bg-[#FAF5EC] text-[#2C0A11]">
          {/* Modal Top Header */}
          <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] bg-[#F1E7D8] px-5 sm:px-8 py-4 shrink-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#623C42]">
              <span className="font-mono tabular-nums font-medium text-[var(--accent)]">
                Case Study {project.index}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line-strong)] bg-[#FAF5EC] text-[#2C0A11] hover:bg-[var(--accent)] hover:text-[#FAF5EC] hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto flex-1">
            {/* Hero Plate */}
            <div className="relative aspect-[16/9] max-h-[320px] w-full overflow-hidden bg-[#4A121C]">
              {imgFailed ? (
                <div
                  className="flex h-full w-full items-center justify-center p-10 text-center"
                  style={{ backgroundColor: project.fallbackTone }}
                >
                  <p className="font-serif text-4xl font-semibold text-[#FAF5EC]">
                    {project.title}
                  </p>
                </div>
              ) : (
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C0A11]/90 via-[#2C0A11]/30 to-transparent"
              />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="case-study-title"
                    className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#FAF5EC]"
                  >
                    {project.title}
                  </h2>
                  <p className="mt-1.5 text-sm sm:text-base text-[#E5D4BE] max-w-2xl">
                    {project.tagline}
                  </p>
                </div>
                <p className="font-mono text-xs text-[#FAF5EC]/90 whitespace-nowrap shrink-0">
                  {project.repoLabel}
                </p>
              </div>
            </div>

            {/* Metadata Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 border-b border-[var(--line)] bg-[#F1E7D8] px-5 sm:px-8 py-5 text-xs">
              <div>
                <p className="text-[#7A555A]">Client</p>
                <p className="mt-1 font-medium text-[#2C0A11]">{project.client}</p>
              </div>
              <div>
                <p className="text-[#7A555A]">Role</p>
                <p className="mt-1 font-medium text-[#2C0A11]">{project.role}</p>
              </div>
              <div>
                <p className="text-[#7A555A]">Location</p>
                <p className="mt-1 font-medium text-[#2C0A11]">{project.location}</p>
              </div>
              <div>
                <p className="text-[#7A555A]">Timeline</p>
                <p className="mt-1 font-mono tabular-nums font-medium text-[#2C0A11]">
                  {project.timeline}
                </p>
              </div>
            </div>

            {/* Tab Controls */}
            <div className="px-5 sm:px-8 pt-6">
              <div
                role="tablist"
                aria-label="Case study sections"
                className="inline-flex items-center gap-1 rounded-lg bg-[#F1E7D8] p-1 border border-[var(--line)]"
              >
                {(
                  [
                    { id: 'overview', label: 'Overview' },
                    { id: 'specs', label: 'System Specs' },
                    { id: 'outcomes', label: 'Outcomes' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-[#FAF5EC]'
                          : 'text-[#623C42] hover:text-[#2C0A11]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content */}
            <div className="px-5 sm:px-8 py-6 panel-settle" key={`${project.id}-${activeTab}`}>
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-5 max-w-[68ch]">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#2C0A11]">
                        Brief &amp; Context
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#623C42]">
                        {project.overview}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#2C0A11]">
                        The Friction
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#623C42]">
                        {project.challenge}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#2C0A11]">
                        Direction &amp; Build
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#623C42]">
                        {project.solution}
                      </p>
                    </div>
                  </div>

                  <div className="border-t lg:border-t-0 lg:border-l border-[var(--line)] pt-6 lg:pt-0 lg:pl-8">
                    <h3 className="font-serif text-xl font-semibold text-[#2C0A11]">
                      Deliverables
                    </h3>
                    <ul className="mt-3 space-y-2.5 text-sm text-[#623C42]">
                      {project.deliverables.map((item) => (
                        <li
                          key={item}
                          className="border-b border-[var(--line)] pb-2 last:border-b-0 text-[#2C0A11]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#2C0A11]">
                      Technical Stack
                    </h3>
                    <ul className="mt-3 divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                      {project.stack.map((tech, idx) => (
                        <li key={tech} className="flex items-center justify-between py-3 text-sm">
                          <span className="font-mono text-xs text-[var(--accent)] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-medium text-[#2C0A11]">{tech}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#2C0A11]">
                      Architecture Notes
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#623C42]">
                      Built with strict TypeScript contracts, deterministic automated
                      tests, predictable latency budgets, and graceful fallbacks for
                      network partitions and slow client devices.
                    </p>
                    <p className="mt-4 font-mono text-xs text-[#7A555A]">
                      Source · {project.repoLabel}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'outcomes' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="rounded-xl border border-[var(--line)] bg-[#F1E7D8] p-5"
                      >
                        <p className="text-xs text-[#7A555A]">{metric.label}</p>
                        <p className="mt-2 font-serif lining-nums text-4xl font-semibold tabular-nums text-[#2C0A11]">
                          {metric.value}
                        </p>
                        <p className="mt-1.5 text-xs text-[#623C42]">{metric.context}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[var(--line)] pt-5">
                    <p className="text-sm text-[#623C42]">
                      Building something similar in {project.category.toLowerCase()}?
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const scope =
                          project.category === 'Full-Stack'
                            ? 'Full-Stack Build'
                            : 'Backend & APIs';
                        onClose();
                        onInquire(scope);
                      }}
                      className="rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Discuss Architecture
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between border-t border-[var(--line)] bg-[#F1E7D8] px-5 sm:px-8 py-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#623C42] hover:text-[#2C0A11] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous Project
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#623C42] hover:text-[#2C0A11] transition-colors cursor-pointer"
            >
              Next Project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
