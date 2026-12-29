import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  List,
  Orbit,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState, type MouseEvent } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  filterProjects,
  formatProjectCount,
  type PortfolioProject,
  type ProjectCategory,
} from '../utils/portfolioLogic';
import {
  CylinderCarousel,
  type CylinderItem,
} from './ui/3d-cylinder-carousel';

interface WorkShowcaseProps {
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Full-Stack',
  'Backend & APIs',
  'Distributed Systems',
  'Open Source',
];

function ProjectImage({
  project,
  className,
}: {
  project: PortfolioProject;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center p-6 text-center ${className ?? ''}`}
        style={{ backgroundColor: project.fallbackTone }}
      >
        <div>
          <p className="font-mono text-xs text-[#E5D4BE]">{project.index}</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#FAF5EC]">
            {project.title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={project.imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className ?? ''}`}
    />
  );
}

export function WorkShowcase({ projects, onSelectProject }: WorkShowcaseProps) {
  const sectionRef = useScrollReveal<HTMLElement>();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'cylinder' | 'bento' | 'index'>('cylinder');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [hoveredProject, setHoveredProject] = useState<PortfolioProject | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  const filtered = useMemo(
    () => filterProjects(projects, activeCategory, searchQuery),
    [projects, activeCategory, searchQuery],
  );
  const safeCarouselIndex =
    filtered.length === 0 ? 0 : Math.min(activeCarouselIndex, filtered.length - 1);
  const activeProject = filtered[safeCarouselIndex] ?? null;

  const cylinderItems: CylinderItem[] = useMemo(
    () =>
      filtered.map((project) => ({
        src: project.image,
        alt: project.imageAlt,
        title: project.title,
        caption: `${project.category}, ${project.year}`,
        fallbackTone: project.fallbackTone,
      })),
    [filtered],
  );

  const handleIndexMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    setCursorPos({ x: event.clientX, y: event.clientY });
  };

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setActiveCarouselIndex(0);
  };

  const stepCarousel = (delta: number) => {
    if (filtered.length <= 1) return;
    setActiveCarouselIndex((current) => {
      const clamped = Math.min(current, filtered.length - 1);
      return (clamped + delta + filtered.length) % filtered.length;
    });
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-heading"
      className="bg-[#FAF5EC]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-20 md:max-lg:py-14 lg:py-28">
        {/* Section Heading */}
        <div
          data-reveal
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-[var(--line)] pb-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs tracking-wide text-[#7A555A]">01. Engineered Projects</p>
            <h2
              id="work-heading"
              className="mt-2 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-[-0.02em] text-[#2C0A11] leading-[1.02] text-balance"
            >
              Software crafted for{' '}
              <span className="italic font-normal text-[var(--accent)]">
                scale
              </span>{' '}
              and clarity
            </h2>
          </div>

          <p
            data-testid="project-count"
            className="font-mono text-sm tabular-nums text-[#623C42] whitespace-nowrap shrink-0"
          >
            {formatProjectCount(filtered.length)}
          </p>
        </div>

        {/* Controls Bar: Linen Beige Segmented Filter + Search + View Switch */}
        <div
          data-reveal
          data-reveal-delay="1"
          className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div
            role="group"
            aria-label="Filter projects by engineering area"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1E7D8] p-1 border border-[var(--line)] md:max-lg:w-fit"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveCategory(category);
                    setActiveCarouselIndex(0);
                  }}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[#FAF5EC]'
                      : 'text-[#623C42] hover:text-[#2C0A11] hover:bg-[#FAF5EC]/55'
                  }`}
                >
                  {category === 'All' ? 'All Projects' : category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7A555A]"
              />
              <label htmlFor="work-search" className="sr-only">
                Search projects
              </label>
              <input
                id="work-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveCarouselIndex(0);
                }}
                placeholder="Search Go, Postgres, React..."
                className="w-full sm:w-56 rounded-lg border border-[var(--line-strong)] bg-[#FAF5EC] pl-9 pr-8 py-2 text-xs text-[#2C0A11] placeholder:text-[#7A555A]/80 focus:border-[var(--accent)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCarouselIndex(0);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A555A] hover:text-[#2C0A11] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Carousel / Bento / Index Switch */}
            <div
              role="group"
              aria-label="Layout view"
              className="inline-flex items-center gap-1 rounded-lg bg-[#F1E7D8] p-1 border border-[var(--line)]"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'cylinder'}
                onClick={() => {
                  setViewMode('cylinder');
                  setHoveredProject(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'cylinder'
                    ? 'bg-[#4A121C] text-[#FAF5EC]'
                    : 'text-[#623C42] hover:text-[#2C0A11]'
                }`}
              >
                <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                3D Carousel
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'bento'}
                onClick={() => {
                  setViewMode('bento');
                  setHoveredProject(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'bento'
                    ? 'bg-[#4A121C] text-[#FAF5EC]'
                    : 'text-[#623C42] hover:text-[#2C0A11]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Bento
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'index'}
                onClick={() => setViewMode('index')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'index'
                    ? 'bg-[#4A121C] text-[#FAF5EC]'
                    : 'text-[#623C42] hover:text-[#2C0A11]'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                Index
              </button>
            </div>
          </div>
        </div>

        <div data-reveal data-reveal-delay="2">
        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[var(--line)] bg-[#F1E7D8] p-12 text-center">
            <p className="font-serif text-2xl font-semibold text-[#2C0A11]">
              No projects match that filter.
            </p>
            <p className="mt-2 text-sm text-[#623C42]">
              Try clearing your search or switching back to all engineering areas.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'cylinder' && activeProject ? (
          /* Interactive 3D Cylinder Carousel Split Showcase */
          <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-12">
            {/* Left Side: Editorial Spotlight Column */}
            <div
              data-testid="carousel-spotlight"
              className="w-full lg:w-[34%] flex flex-col justify-between gap-6 md:max-lg:grid md:max-lg:grid-cols-12 md:max-lg:items-end md:max-lg:gap-6 lg:min-h-[472px] py-2"
            >
              <div key={activeProject.id} className="panel-settle md:max-lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A555A]">
                  <span className="font-mono tabular-nums font-medium text-[var(--accent)]">
                    {activeProject.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeProject.year}</span>
                </div>

                <h3 className="mt-4 md:max-lg:mt-2 font-serif text-4xl sm:text-[2.75rem] md:max-lg:text-[2.25rem] font-semibold tracking-[-0.02em] text-[#2C0A11] leading-[1.04] text-balance">
                  {activeProject.title}
                </h3>

                <p className="mt-4 md:max-lg:mt-2 text-sm sm:text-base md:max-lg:text-sm leading-relaxed text-[#623C42] max-w-md">
                  {activeProject.tagline}
                </p>

                {/* Metrics Strip */}
                <div className="mt-7 md:max-lg:mt-4 grid grid-cols-3 gap-4 border-t border-b border-[var(--line)] py-4 md:max-lg:py-3">
                  {activeProject.metrics.map((metric) => (
                    <div key={metric.label} className="min-w-0">
                      <p className="font-serif lining-nums text-2xl md:max-lg:text-xl font-semibold tabular-nums text-[#2C0A11]">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-[#7A555A]">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-5 md:max-lg:mt-3 font-mono text-xs text-[#4A121C]">
                  {activeProject.stack.join(' · ')}
                </p>

                {activeProject.repoLabel && (
                  <p className="mt-1.5 font-mono text-[11px] text-[#7A555A]">
                    {activeProject.repoLabel}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 md:max-lg:col-span-5 md:max-lg:justify-end md:max-lg:pt-0 md:max-lg:pb-1">
                <button
                  type="button"
                  onClick={() => onSelectProject(activeProject)}
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Case Study
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {filtered.length > 1 && (
                  <div className="inline-flex items-center gap-1.5 ml-auto md:max-lg:ml-0 lg:ml-2">
                    <button
                      type="button"
                      aria-label="Previous project"
                      onClick={() => stepCarousel(-1)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line-strong)] bg-[#F1E7D8] text-[#2C0A11] hover:bg-[#E6D6BF] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next project"
                      onClick={() => stepCarousel(1)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--line-strong)] bg-[#F1E7D8] text-[#2C0A11] hover:bg-[#E6D6BF] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: Frosted Glass 3D Cylinder Carousel Stage */}
            <div className="relative w-full lg:w-[66%] min-w-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(ellipse_70%_75%_at_50%_50%,rgba(109,26,41,0.12),rgba(230,214,191,0.22)_58%,transparent_80%)]"
              />
              <div className="relative overflow-hidden rounded-3xl border border-[#4A121C]/12 bg-[#FAF5EC]/42 shadow-[inset_0_1px_0_rgba(250,245,236,0.9),0_18px_44px_rgba(74,18,28,0.08)]">
                <CylinderCarousel
                  items={cylinderItems}
                  activeIndex={safeCarouselIndex}
                  onChange={setActiveCarouselIndex}
                  onSelect={(index) => {
                    const target = filtered[index];
                    if (target) onSelectProject(target);
                  }}
                  size={1.06}
                  aspect={0.78}
                  gap={24}
                  interval={0}
                  autoRotateSpeed={7.5}
                  tilt={-14}
                  showCaption={false}
                  className="h-[360px] sm:h-[410px] md:max-lg:h-[390px] lg:h-[492px] w-full"
                />
              </div>
            </div>
          </div>
        ) : viewMode === 'bento' ? (
          /* Asymmetric Editorial Bento Grid */
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project, i) => {
              const isHeroTile = activeCategory === 'All' && !searchQuery && i === 0;
              return (
                <article
                  key={project.id}
                  className={`group flex flex-col ${
                    isHeroTile ? 'md:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="flex flex-1 flex-col text-left rounded-2xl overflow-hidden border border-[var(--line)] bg-[#F1E7D8] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
                  >
                    <div
                      className={`relative w-full overflow-hidden ${
                        isHeroTile
                          ? 'aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[360px]'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      <ProjectImage
                        project={project}
                        className={`transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                          isHeroTile ? 'object-[50%_42%]' : ''
                        }`}
                      />
                    </div>

                    <div className="flex flex-col justify-between gap-3 p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#7A555A]">
                            <span className="font-mono tabular-nums text-[var(--accent)]">
                              {project.index}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{project.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{project.year}</span>
                          </div>
                          <h3
                            className={`mt-1.5 font-serif font-semibold tracking-tight text-[#2C0A11] group-hover:text-[var(--accent)] transition-colors ${
                              isHeroTile ? 'text-3xl sm:text-4xl' : 'text-2xl'
                            }`}
                          >
                            {project.title}
                          </h3>
                        </div>

                        <span
                          aria-hidden="true"
                          className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] text-[#2C0A11] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[#FAF5EC]"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#623C42] max-w-2xl">
                        {project.tagline}
                      </p>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          /* Editorial Index Ledger with Cursor-Following Artwork Preview */
          <div
            id="index"
            className="relative mt-10 border-t border-[var(--line)]"
            onMouseMove={handleIndexMouseMove}
            onMouseLeave={() => setHoveredProject(null)}
          >
            {filtered.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                onMouseEnter={() => setHoveredProject(project)}
                onFocus={() => setHoveredProject(project)}
                onBlur={() => setHoveredProject(null)}
                className="group flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--line)] py-6 px-3 text-left transition-colors hover:bg-[#F1E7D8] cursor-pointer"
              >
                <div className="flex items-baseline gap-5">
                  <span className="font-mono text-xs tabular-nums text-[#7A555A] w-6 shrink-0">
                    {project.index}
                  </span>
                  <div>
                    <h3 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#2C0A11] transition-transform duration-200 group-hover:translate-x-2 group-hover:text-[var(--accent)]">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#7A555A] sm:hidden">
                      {project.category} · {project.year} · {project.location}
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-8 text-xs text-[#623C42] shrink-0">
                  <span>{project.category}</span>
                  <span className="w-32 text-[#7A555A]">{project.location}</span>
                  <span className="font-mono tabular-nums w-12 text-right">
                    {project.year}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 text-[#7A555A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                  />
                </div>
              </button>
            ))}

            {hoveredProject && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed left-0 top-0 z-30 hidden lg:block h-48 w-72 overflow-hidden rounded-xl border border-[#4A121C]/35 shadow-2xl transition-opacity duration-150"
                style={{
                  transform: `translate3d(${cursorPos.x + 28}px, ${cursorPos.y - 96}px, 0)`,
                }}
              >
                <ProjectImage project={hoveredProject} />
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
