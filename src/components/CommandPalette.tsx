import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ACCENT_PALETTES,
  filterCommands,
  type AccentId,
  type CommandItem,
  type PortfolioProject,
} from '../utils/portfolioLogic';

interface CommandAction extends CommandItem {
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
  onNavigateSection: (sectionId: string) => void;
  onAccentChange: (id: AccentId) => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  onSelectProject,
  onNavigateSection,
  onAccentChange,
  onCopyEmail,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const actions = useMemo<CommandAction[]>(() => {
    const navItems: CommandAction[] = [
      {
        id: 'nav-projects',
        label: 'Jump to Projects',
        group: 'Navigation',
        keywords: 'work portfolio showcase carousel cylinder 3d bento index',
        onSelect: () => onNavigateSection('work'),
      },
      {
        id: 'nav-playground',
        label: 'Open Interactive API Playground',
        group: 'Navigation',
        keywords: 'api simulator lab playground json physics',
        onSelect: () => onNavigateSection('lab'),
      },
      {
        id: 'nav-stack',
        label: 'Jump to Technical Stack',
        group: 'Navigation',
        keywords: 'skills capabilities react go postgres docker',
        onSelect: () => onNavigateSection('capabilities'),
      },
      {
        id: 'nav-experience',
        label: 'Jump to Experience & Open Source',
        group: 'Navigation',
        keywords: 'career history resume timeline oss',
        onSelect: () => onNavigateSection('about'),
      },
      {
        id: 'nav-contact',
        label: 'Send a Project Brief',
        group: 'Navigation',
        keywords: 'hire email contact message role',
        onSelect: () => onNavigateSection('contact'),
      },
      {
        id: 'copy-email',
        label: 'Copy Email (hello@sameerchhetri.dev)',
        group: 'Actions',
        keywords: 'clipboard contact address',
        onSelect: () => onCopyEmail(),
      },
    ];

    const projectItems: CommandAction[] = projects.map((project) => ({
      id: `proj-${project.id}`,
      label: `${project.title} — ${project.category}`,
      group: 'Projects',
      keywords: `${project.stack.join(' ')} ${project.location} ${project.year}`,
      onSelect: () => onSelectProject(project),
    }));

    const themeItems: CommandAction[] = (Object.keys(ACCENT_PALETTES) as AccentId[]).map(
      (id) => ({
        id: `theme-${id}`,
        label: `Switch maroon tone to ${ACCENT_PALETTES[id].label}`,
        group: 'Appearance',
        keywords: 'color accent maroon theme palette',
        onSelect: () => onAccentChange(id),
      }),
    );

    return [...navItems, ...projectItems, ...themeItems];
  }, [projects, onSelectProject, onNavigateSection, onAccentChange, onCopyEmail]);

  const filtered = useMemo(
    () => filterCommands(actions, query) as CommandAction[],
    [actions, query],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setQuery('');
      setActiveIndex(0);
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const execute = (action: CommandAction | undefined) => {
    if (!action) return;
    onClose();
    action.onSelect();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command menu"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="monograph-dialog"
      style={{ maxWidth: 'min(620px, 92vw)' }}
    >
      {open && (
        <div className="flex flex-col max-h-[76vh] bg-[#FAF5EC] text-[#2C0A11]">
          <div className="flex items-center gap-3 border-b border-[var(--line)] bg-[#F1E7D8] px-4 py-3.5">
            <Search aria-hidden="true" className="h-4 w-4 text-[#7A555A] shrink-0" />
            <label htmlFor="cmd-search" className="sr-only">
              Search commands, projects, and maroon tones
            </label>
            <input
              ref={inputRef}
              id="cmd-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    filtered.length ? (prev + 1) % filtered.length : 0,
                  );
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((prev) =>
                    filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
                  );
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  execute(filtered[activeIndex]);
                }
              }}
              placeholder="Jump to project, API simulator, stack, or tone..."
              className="flex-1 bg-transparent text-sm text-[#2C0A11] placeholder:text-[#7A555A] focus:outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close command menu"
              className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--line-strong)] bg-[#FAF5EC] text-[#623C42] hover:text-[#2C0A11] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-y-auto p-2 bg-[#FAF5EC]">
            {filtered.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#7A555A]">
                No matching commands for “{query}”.
              </p>
            ) : (
              <ul role="listbox" aria-label="Available commands" className="space-y-0.5">
                {filtered.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <li key={item.id} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => execute(item)}
                        className={`flex w-full items-center justify-between gap-4 rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#4A121C] text-[#FAF5EC]'
                            : 'text-[#2C0A11] hover:bg-[#F1E7D8]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{item.label}</p>
                          <p
                            className={`text-xs ${
                              selected ? 'text-[#E5D4BE]' : 'text-[#7A555A]'
                            }`}
                          >
                            {item.group}
                          </p>
                        </div>
                        <ArrowRight
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 shrink-0 ${
                            selected ? 'text-[#FAF5EC]' : 'text-[#7A555A]'
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--line)] bg-[#F1E7D8] px-4 py-2.5 text-xs text-[#623C42]">
            <span>Use arrow keys to navigate · Enter to run</span>
            <span className="font-mono">Esc to close</span>
          </div>
        </div>
      )}
    </dialog>
  );
}
