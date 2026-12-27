import { ArrowUpRight } from 'lucide-react';
import { useState, type CSSProperties, type FocusEvent } from 'react';

export interface AccordionItemData {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  tagline: string;
  imageUrl: string;
  imageAlt: string;
  fallbackTone?: string;
}

export interface InteractiveImageAccordionProps {
  items: AccordionItemData[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onSelectItem?: (item: AccordionItemData, index: number) => void;
  className?: string;
}

function AccordionPanel({
  item,
  isActive,
  onActivate,
  onOpen,
  totalItems,
}: {
  item: AccordionItemData;
  isActive: boolean;
  onActivate: () => void;
  onOpen?: () => void;
  totalItems: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const handleClick = () => {
    if (isActive) {
      onOpen?.();
    } else {
      onActivate();
    }
  };

  const handleFocus = (_event: FocusEvent<HTMLButtonElement>) => {
    if (!isActive) {
      onActivate();
    }
  };

  // Scope flex-basis: 0% to desktop (md+) only so mobile flex-col uses explicit h-[320px] / h-[62px]
  const desktopGrow =
    totalItems === 1 ? 1 : isActive ? (totalItems >= 4 ? 6.5 : 3.2) : 1;

  return (
    <button
      type="button"
      data-testid={`accordion-panel-${item.id}`}
      aria-expanded={isActive}
      aria-label={
        isActive
          ? `${item.title} — open case study`
          : `Expand ${item.title} (${item.category})`
      }
      onMouseEnter={onActivate}
      onFocus={handleFocus}
      onClick={handleClick}
      className={`group relative overflow-hidden rounded-2xl border text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 transition-[flex-grow,height,border-color,box-shadow] duration-700 ease-in-out md:h-[472px] ${
        isActive
          ? 'h-[320px] shrink-0 border-[#FAF5EC]/65 shadow-[inset_0_1px_0_rgba(250,245,236,0.65),0_22px_48px_rgba(74,18,28,0.2)]'
          : 'h-[62px] shrink-0 border-[#FAF5EC]/42 hover:border-[#FAF5EC]/70 shadow-[inset_0_1px_0_rgba(250,245,236,0.42),0_12px_28px_rgba(74,18,28,0.14)]'
      } w-full ${
        totalItems === 1
          ? 'md:flex-1'
          : 'md:min-w-[58px] md:basis-0 md:shrink md:[flex-grow:var(--acc-grow)]'
      }`}
      style={
        {
          backgroundColor: 'rgba(74, 18, 28, 0.22)',
          '--acc-grow': desktopGrow,
        } as CSSProperties
      }
    >
      {/* Background Project Image */}
      {!imgFailed ? (
        <img
          src={item.imageUrl}
          alt={item.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
            isActive
              ? 'scale-[1.01] object-[50%_44%]'
              : 'scale-[1.08] brightness-[0.86] saturate-[0.9] group-hover:brightness-95'
          }`}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: item.fallbackTone ?? '#4A121C' }}
        />
      )}

      {/* Frosted Smoked-Maroon Glass Layer on Inactive Panels */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-all duration-500 ${
          isActive
            ? 'bg-gradient-to-t from-[#2C0A11]/38 via-transparent to-[#FAF5EC]/12'
            : 'bg-[#3B0F17]/30 backdrop-blur-[7px] group-hover:bg-[#3B0F17]/20 group-hover:backdrop-blur-[4px]'
        }`}
      />

      {/* Specular Diagonal Glass Sheen */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isActive
            ? 'bg-gradient-to-br from-[#FAF5EC]/20 via-transparent to-[#4A121C]/12 opacity-80'
            : 'bg-gradient-to-br from-[#FAF5EC]/26 via-[#FAF5EC]/5 to-[#4A121C]/22 opacity-100'
        }`}
      />

      {/* Fine Luminous Top Glass Rim Highlight */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#FAF5EC]/85 to-transparent transition-opacity duration-500 ${
          isActive ? 'opacity-100' : 'opacity-65'
        }`}
      />

      {/* Mobile Compact Glass Row (< md) */}
      {!isActive && (
        <div className="relative z-10 flex h-full w-full items-center justify-between px-4 md:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-[#FAF5EC]/38 bg-[#FAF5EC]/16 px-1.5 font-mono text-[11px] tabular-nums text-[#FAF5EC] shrink-0">
              {item.index}
            </span>
            <span className="truncate font-serif text-lg font-semibold text-[#FAF5EC] [text-shadow:0_1px_10px_rgba(44,10,17,0.5)]">
              {item.title}
            </span>
          </div>
          <span className="text-xs text-[#FAF5EC]/88 shrink-0 ml-3 [text-shadow:0_1px_8px_rgba(44,10,17,0.45)]">
            {item.category}
          </span>
        </div>
      )}

      {/* Desktop Frosted Glass Spine Label (>= md) */}
      <div
        aria-hidden={isActive}
        className={`pointer-events-none absolute inset-0 z-10 hidden md:flex flex-col items-center justify-between py-5 transition-opacity duration-300 ${
          isActive ? 'opacity-0' : 'opacity-100 delay-150'
        }`}
      >
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#FAF5EC]/36 bg-[#FAF5EC]/14 font-mono text-[10px] tabular-nums text-[#FAF5EC] shadow-[inset_0_1px_0_rgba(250,245,236,0.4)]">
          {item.index}
        </span>

        <span className="whitespace-nowrap font-serif text-lg font-medium tracking-wide text-[#FAF5EC] rotate-180 [writing-mode:vertical-rl] [text-shadow:0_2px_14px_rgba(44,10,17,0.58)]">
          {item.title}
        </span>

        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full border border-[#FAF5EC]/60 bg-[#FAF5EC]/28 group-hover:bg-[#FAF5EC]/85 transition-colors"
        />
      </div>

      {/* Active Floating Frosted-Glass Caption Dock */}
      <div
        className={`pointer-events-none absolute inset-x-3.5 bottom-3.5 sm:inset-x-4 sm:bottom-4 z-20 transition-all duration-500 ease-out ${
          isActive
            ? 'opacity-100 translate-y-0 delay-150'
            : 'opacity-0 translate-y-2'
        }`}
      >
        <div className="flex items-end justify-between gap-4 rounded-xl border border-[#FAF5EC]/38 bg-[#3B0F17]/36 backdrop-blur-xl px-4 py-3.5 sm:px-5 sm:py-4 shadow-[inset_0_1px_0_rgba(250,245,236,0.38),0_10px_28px_rgba(44,10,17,0.22)]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#FAF5EC]/88">
              <span className="font-mono tabular-nums">{item.index}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{item.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{item.year}</span>
            </div>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#FAF5EC] truncate [text-shadow:0_1px_10px_rgba(44,10,17,0.35)]">
              {item.title}
            </h3>
          </div>

          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FAF5EC]/55 bg-[#FAF5EC]/18 backdrop-blur-md text-[#FAF5EC] shadow-[inset_0_1px_0_rgba(250,245,236,0.5)] transition-colors group-hover:border-[#FAF5EC] group-hover:bg-[#FAF5EC]/90 group-hover:text-[#4A121C]"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </button>
  );
}

export function InteractiveImageAccordion({
  items,
  activeIndex,
  onActiveIndexChange,
  onSelectItem,
  className = '',
}: InteractiveImageAccordionProps) {
  if (items.length === 0) return null;

  const safeIndex = Math.min(Math.max(activeIndex, 0), items.length - 1);

  return (
    <div
      data-testid="interactive-image-accordion"
      className={`relative flex flex-col md:flex-row items-stretch gap-3 w-full ${className}`}
    >
      {items.map((item, index) => (
        <AccordionPanel
          key={item.id}
          item={item}
          totalItems={items.length}
          isActive={index === safeIndex}
          onActivate={() => onActiveIndexChange(index)}
          onOpen={() => onSelectItem?.(item, index)}
        />
      ))}
    </div>
  );
}

export const LandingAccordionItem = InteractiveImageAccordion;
export default InteractiveImageAccordion;
