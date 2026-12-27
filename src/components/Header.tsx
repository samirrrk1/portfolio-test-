import {
  Briefcase,
  FolderKanban,
  Layers,
  Mail,
  Menu,
  Terminal,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  onStartProject: () => void;
}

interface NavItem {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_LINKS: NavItem[] = [
  { id: 'work', href: '#work', label: 'Projects', icon: FolderKanban },
  { id: 'lab', href: '#lab', label: 'Playground', icon: Terminal },
  { id: 'capabilities', href: '#capabilities', label: 'Stack', icon: Layers },
  { id: 'about', href: '#about', label: 'Experience', icon: Briefcase },
];

export function Header({ onStartProject }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track active section so the glowing sakura-pink pill glides along with scroll position
  useEffect(() => {
    const sectionIds = ['work', 'lab', 'capabilities', 'about', 'contact'];
    const updateActive = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveId('contact');
        return;
      }
      const marker = window.scrollY + Math.min(260, window.innerHeight * 0.34);
      let current = 'top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const handleMobileAction = () => {
    setMenuOpen(false);
    onStartProject();
  };

  const isTopActive = activeId === 'top';
  const isContactActive = activeId === 'contact';

  return (
    <header className="sakura-dock-host pointer-events-none fixed top-3 sm:top-4 inset-x-0 z-[46] px-3 sm:px-6">
      {/* Centered Floating Glass Dock Pill matching reference geometry in maroon & sakura-pink */}
      <div
        data-testid="site-header"
        className="sakura-dock pointer-events-auto relative mx-auto flex h-[54px] sm:h-[58px] w-full max-w-[1040px] md:w-fit items-center justify-between gap-2 md:gap-1.5 lg:gap-2 rounded-full px-2.5 sm:px-3"
      >
        {/* Subtle reading progress glow along the upper glass rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-[2px] overflow-hidden rounded-full"
        >
          <div
            className="h-full w-full origin-left bg-gradient-to-r from-[#F6CCD4] via-[#FFF6F8] to-[#E58A9D] will-change-transform"
            style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
          />
        </div>

        {/* Soft overhead spotlight cone behind brand anchor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-10 top-0 h-full w-24 bg-[radial-gradient(ellipse_at_top,rgba(255,244,246,0.22)_0%,transparent_72%)]"
        />

        {/* Zone 1: Brand Wordmark Pill (acts as Home / Overview) */}
        <a
          href="#top"
          onClick={() => setActiveId('top')}
          className={`relative z-10 inline-flex items-center rounded-full border px-3.5 md:px-3 lg:px-4 h-9 sm:h-10 font-serif text-[1.15rem] sm:text-xl md:max-lg:text-[1.08rem] font-semibold tracking-[-0.015em] whitespace-nowrap shrink-0 transition-all duration-300 ${
            isTopActive
              ? 'sakura-dock-pill-active'
              : 'border-transparent text-[#FAF5EC] hover:bg-[#FAF5EC]/10'
          }`}
        >
          Sameer Chhetri
        </a>

        <span
          aria-hidden="true"
          className="hidden md:block h-5 w-[1px] shrink-0 bg-[#FAF5EC]/24 mx-0.5 lg:mx-1"
        />

        {/* Zone 2: Icon + Label Nav Links inside Glass Dock */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-0.5 lg:gap-1"
        >
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const active = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`relative z-10 inline-flex items-center gap-1.5 lg:gap-2 rounded-full border px-2.5 lg:px-3.5 h-10 text-[13px] lg:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-300 ${
                  active
                    ? 'sakura-dock-pill-active'
                    : 'border-transparent text-[#F5E9E0]/88 hover:text-[#FFF9F7] hover:bg-[#FAF5EC]/10'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 lg:h-4 lg:w-4 shrink-0 ${
                    active ? 'text-[#FFF9F7]' : 'text-[#F2CFD6]/85'
                  }`}
                  aria-hidden="true"
                />
                <span>{link.label}</span>
              </a>
            );
          })}
        </nav>

        <span
          aria-hidden="true"
          className="hidden md:block h-5 w-[1px] shrink-0 bg-[#FAF5EC]/24 mx-0.5 lg:mx-1"
        />

        {/* Zone 3: Right Divider Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveId('contact');
              onStartProject();
            }}
            className={`relative z-10 hidden sm:inline-flex items-center justify-center gap-1.5 lg:gap-2 rounded-full px-3.5 lg:px-4 h-9 sm:h-10 text-[13px] lg:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-300 cursor-pointer ${
              isContactActive
                ? 'sakura-dock-pill-active'
                : 'text-[#FAF5EC] hover:bg-[#E79AA8]/22 border border-[#F2CFD6]/26 bg-[#FAF5EC]/8'
            }`}
          >
            <Mail className="h-3.5 w-3.5 lg:h-4 lg:w-4 shrink-0" aria-hidden="true" />
            <span>Get in Touch</span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[#FAF5EC]/32 bg-[#FAF5EC]/12 text-[#FAF5EC] hover:bg-[#E79AA8]/28 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Frosted Smoked-Maroon Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="sakura-dock pointer-events-auto md:hidden mx-auto mt-2.5 max-w-[420px] rounded-3xl p-4 panel-settle"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    setActiveId(link.id);
                    setMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? 'sakura-dock-pill-active'
                      : 'text-[#FAF5EC]/90 hover:bg-[#FAF5EC]/10'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </a>
              );
            })}
            <button
              type="button"
              onClick={handleMobileAction}
              className="sakura-dock-pill-active mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium cursor-pointer"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Get in Touch</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
