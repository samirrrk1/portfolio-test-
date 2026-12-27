import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  onStartProject: () => void;
}

const NAV_LINKS = [
  { href: '#work', label: 'Projects' },
  { href: '#lab', label: 'Playground' },
  { href: '#capabilities', label: 'Stack' },
  { href: '#about', label: 'Experience' },
];

export function Header({ onStartProject }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMobileAction = () => {
    setMenuOpen(false);
    onStartProject();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF5EC] border-b border-[var(--line)]">
      {/* Slim maroon reading progress hairline driven directly by CSS var (zero re-renders) */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-[var(--accent)] will-change-transform"
        style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
      />

      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Single-line editorial serif wordmark */}
        <a
          href="#top"
          className="font-serif text-2xl font-semibold tracking-[-0.02em] text-[#2C0A11] whitespace-nowrap shrink-0 hover:text-[var(--accent)] transition-colors"
        >
          Sameer Chhetri
        </a>

        {/* Zone 2: Clean single-line typography links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#623C42]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#2C0A11] transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (+ accessible mobile drawer toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartProject}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get in Touch
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md border border-[var(--line-strong)] bg-[#F1E7D8] text-[#2C0A11] hover:bg-[#E6D6BF] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[var(--line)] bg-[#F1E7D8] px-5 py-5 panel-settle"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 font-serif text-xl font-medium text-[#2C0A11] border-b border-[var(--line)] last:border-b-0 hover:text-[var(--accent)] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleMobileAction}
              className="mt-4 w-full rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              Get in Touch
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
