import { ArrowDownRight, ArrowUp, Check } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CapabilitiesAndProof } from './components/CapabilitiesAndProof';
import { CaseStudyModal } from './components/CaseStudyModal';
import { CommandPalette } from './components/CommandPalette';
import { Header } from './components/Header';
import { HeroVideoBackdrop } from './components/HeroVideoBackdrop';
import { InquirySection } from './components/InquirySection';
import { MotionLab } from './components/MotionLab';
import { WorkShowcase } from './components/WorkShowcase';
import { MouseSpark } from './components/ui/mouse-spark';
import {
  HERO_METRICS,
  MARQUEE_PHRASES,
  PORTFOLIO_PROJECTS,
} from './data/portfolioData';
import {
  getAccentPalette,
  getAdjacentProject,
  type AccentId,
  type PortfolioProject,
} from './utils/portfolioLogic';

export default function App() {
  const [accentId, setAccentId] = useState<AccentId>('oxblood');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [preselectedScope, setPreselectedScope] = useState('Full-Stack Build');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const heroRunwayRef = useRef<HTMLElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);

  const palette = getAccentPalette(accentId);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', palette.accent);
    root.style.setProperty('--accent-hover', palette.hover);
    root.style.setProperty('--accent-ink', palette.ink);
    root.style.setProperty('--accent-soft', palette.soft);
  }, [palette]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (sectionId === 'contact') {
      setFocusTrigger((n) => n + 1);
    }
  }, []);

  const scrollToContact = useCallback(
    (scope?: string) => {
      if (scope) {
        setPreselectedScope(scope);
      }
      navigateToSection('contact');
    },
    [navigateToSection],
  );

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText('hello@sameerchhetri.dev').catch(() => {});
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 2600);
  }, []);

  const handleNavigateModal = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProject) return;
      const next = getAdjacentProject(PORTFOLIO_PROJECTS, selectedProject.id, direction);
      if (next) setSelectedProject(next);
    },
    [selectedProject],
  );

  return (
    <div id="top" data-accent={accentId} className="min-h-screen bg-[#FAF5EC] text-[#2C0A11]">
      {/* Sakura petal cursor trail overlay (on-demand 60fps, zero idle cost) */}
      <MouseSpark theme="light" overlay />

      <Header onStartProject={() => scrollToContact()} />

      <main>
        {/* Full-Canvas Animated Sakura Blossom Hero Cover */}
        <section
          ref={heroRunwayRef}
          aria-labelledby="hero-heading"
          data-hero-scroll="0.000"
          className="relative h-auto lg:h-[210vh]"
        >
          <div className="relative lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:min-h-[640px] flex flex-col justify-between overflow-hidden">
            {/* Silky 60fps scroll-scrubbed sakura frame canvas + gentle drifting petals */}
            <HeroVideoBackdrop
              runwayRef={heroRunwayRef}
              scrollCueRef={scrollCueRef}
              heroContentRef={heroContentRef}
            />

            {/* Open editorial hero framing leaving the sakura blossoms & blowing leaves unobstructed */}
            <div
              ref={heroContentRef}
              className="relative z-10 mx-auto flex h-full w-full max-w-[1320px] flex-col justify-between px-5 sm:px-8 lg:px-10 pt-12 sm:pt-16 pb-10 lg:pb-12 will-change-[transform,opacity]"
            >
              <div className="max-w-2xl pt-2 lg:pt-8">
                <p className="text-xs sm:text-sm font-medium tracking-wide text-[#3B0F17] [text-shadow:0_1px_16px_rgba(250,245,236,0.95)]">
                  Full-Stack Software Engineer · Kathmandu · Available for Select Projects
                </p>

                <h1
                  id="hero-heading"
                  className="mt-4 font-serif font-semibold tracking-[-0.025em] text-[#2C0A11] leading-[0.98] text-balance [text-shadow:0_2px_22px_rgba(250,245,236,0.85)]"
                  style={{ fontSize: 'clamp(2.9rem, 6.4vw, 5.65rem)' }}
                >
                  Building{' '}
                  <span className="italic font-normal text-[var(--accent)]">
                    resilient
                  </span>{' '}
                  software with calm precision
                </h1>

                <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#2C0A11] font-medium max-w-[46ch] [text-shadow:0_1px_18px_rgba(250,245,236,0.95)]">
                  I design and ship full-stack web systems from end to end—strict
                  PostgreSQL schemas, low-latency Go and Node.js APIs, and accessible
                  React interfaces built to last.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <a
                    href="#work"
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3.5 text-sm font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 shadow-md"
                  >
                    Explore Selected Work
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setCommandOpen(true)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#2C0A11] border-b border-[#4A121C]/50 pb-1 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer [text-shadow:0_1px_14px_rgba(250,245,236,0.95)]"
                  >
                    <span>Command Menu</span>
                    <kbd className="font-mono text-xs text-[#4A121C]">⌘K</kbd>
                  </button>
                </div>
              </div>

              {/* Clean Ruled Bottom Proof Strip + Quiet Scroll Whisper */}
              <div className="mt-14 lg:mt-0 flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-[#4A121C]/28 pt-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 sm:gap-x-10 gap-y-5">
                  {HERO_METRICS.map((metric) => (
                    <div key={metric.label} className="[text-shadow:0_1px_16px_rgba(250,245,236,0.92)]">
                      <p className="font-serif lining-nums text-3xl sm:text-4xl font-semibold tabular-nums text-[#2C0A11] leading-none">
                        {metric.value}
                      </p>
                      <p className="mt-1.5 text-xs font-medium text-[#4A121C]">{metric.label}</p>
                    </div>
                  ))}
                </div>

                <div
                  ref={scrollCueRef}
                  aria-hidden="true"
                  className="hidden lg:flex items-center gap-3 pb-1 text-xs text-[#3B0F17] shrink-0 will-change-[opacity] [text-shadow:0_1px_14px_rgba(250,245,236,0.92)]"
                >
                  <span className="h-[1px] w-10 bg-[#4A121C]/60" />
                  <span className="font-serif italic text-sm whitespace-nowrap">
                    Scroll to scatter the blossoms
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Bleed Deep Maroon Editorial Marquee Divider */}
        <div
          aria-hidden="true"
          className="marquee-wrapper overflow-hidden bg-[#4A121C] py-5 border-t border-b border-[#320B12]"
        >
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-12 pr-12">
                {MARQUEE_PHRASES.map((phrase) => (
                  <span
                    key={`${dup}-${phrase}`}
                    className="flex items-center gap-12 font-serif text-lg sm:text-xl font-medium tracking-wide text-[#FAF5EC] whitespace-nowrap"
                  >
                    <span>{phrase}</span>
                    <span className="italic text-[#E5D4BE]">·</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 01. Engineered Projects — Interactive Image Accordion Default */}
        <WorkShowcase
          projects={PORTFOLIO_PROJECTS}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* 02. Interactive Playground — Full-Bleed Deep Maroon Feature Band */}
        <MotionLab
          accentId={accentId}
          onAccentChange={setAccentId}
          accentColor={palette.accent}
        />

        {/* 03. Technical Stack (Beige) & 04. Experience & Testimonials (Cream) */}
        <CapabilitiesAndProof />

        {/* 05. Closing Get in Touch Band (Deep Maroon + Cream Card) */}
        <InquirySection
          preselectedScope={preselectedScope}
          focusTrigger={focusTrigger}
        />
      </main>

      {/* Deep Espresso-Maroon Minimal Footer */}
      <footer className="bg-[#320B12] border-t border-[var(--line-on-maroon)]">
        <div className="mx-auto flex max-w-[1320px] flex-col sm:flex-row items-center justify-between gap-4 px-5 sm:px-8 lg:px-10 py-8 text-xs text-[#E5D4BE]">
          <p>© 2026 Sameer Chhetri. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#work" className="hover:text-[#FAF5EC] transition-colors">
              Projects
            </a>
            <a href="#lab" className="hover:text-[#FAF5EC] transition-colors">
              API Playground
            </a>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hover:text-[#FAF5EC] transition-colors cursor-pointer"
            >
              Command Menu
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 text-[#FAF5EC] hover:text-[#E5D4BE] transition-colors cursor-pointer"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      {/* Case Study Monograph Lightbox */}
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNavigate={handleNavigateModal}
        onInquire={(scope) => scrollToContact(scope)}
      />

      {/* Keyboard Command Menu (⌘K / Ctrl+K) */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={PORTFOLIO_PROJECTS}
        onSelectProject={(project) => setSelectedProject(project)}
        onNavigateSection={navigateToSection}
        onAccentChange={setAccentId}
        onCopyEmail={handleCopyEmail}
      />

      {/* Clipboard confirmation notice */}
      {copiedNotice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-lg border border-[var(--line-on-maroon-strong)] bg-[#320B12] px-4 py-2.5 text-xs font-medium text-[#FAF5EC] shadow-xl panel-settle"
        >
          <Check className="h-3.5 w-3.5 text-[#E5D4BE]" aria-hidden="true" />
          Copied hello@sameerchhetri.dev
        </div>
      )}
    </div>
  );
}
