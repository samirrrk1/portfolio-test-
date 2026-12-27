import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  CAPABILITIES,
  EXPERIENCE_LEDGER,
  TESTIMONIALS,
} from '../data/portfolioData';

export function CapabilitiesAndProof() {
  const capRef = useScrollReveal<HTMLElement>();
  const expRef = useScrollReveal<HTMLElement>();
  const [openIndex, setOpenIndex] = useState<string>('01');

  return (
    <>
      {/* 03. Technical Stack — Warm Linen Beige Band */}
      <section
        ref={capRef}
        id="capabilities"
        aria-labelledby="capabilities-heading"
        className="bg-[#F1E7D8] border-b border-[var(--line)]"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-20 md:max-lg:py-14 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:max-lg:gap-8 lg:gap-12">
            <div data-reveal className="lg:col-span-4">
              <p className="text-xs tracking-wide text-[#7A555A]">03. Technical Stack</p>
              <h2
                id="capabilities-heading"
                className="mt-2 font-serif text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[#2C0A11] leading-[1.04] text-balance"
              >
                End-to-end{' '}
                <span className="italic font-normal text-[var(--accent)]">
                  engineering
                </span>{' '}
                ownership
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#623C42] max-w-sm">
                Comfortable moving from database migrations and API design through React
                performance tuning and production deploys.
              </p>
            </div>

            <div
              data-reveal
              data-reveal-delay="1"
              className="lg:col-span-8 border-t border-[var(--line-strong)]"
            >
              {CAPABILITIES.map((item) => {
                const isOpen = openIndex === item.index;
                return (
                  <div key={item.index} className="border-b border-[var(--line-strong)]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? '' : item.index)}
                      className="flex w-full items-center justify-between gap-4 py-6 text-left group cursor-pointer"
                    >
                      <div className="flex items-baseline gap-5">
                        <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                          {item.index}.
                        </span>
                        <span className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#2C0A11] group-hover:text-[var(--accent)] transition-colors">
                          {item.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-5 shrink-0">
                        <span className="hidden sm:inline font-mono text-xs text-[#623C42]">
                          {item.cadence}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[#FAF5EC]'
                              : 'border-[var(--line-strong)] text-[#2C0A11] group-hover:border-[var(--accent)]'
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="pb-7 pl-0 sm:pl-10 panel-settle">
                        <p className="text-sm sm:text-base leading-relaxed text-[#623C42] max-w-[65ch]">
                          {item.summary}
                        </p>
                        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
                          {item.deliverables.map((d) => (
                            <div
                              key={d}
                              className="border-t border-[var(--line)] py-2.5 text-[#2C0A11] font-medium"
                            >
                              {d}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 04. Experience Ledger & Testimonials — Warm Cream Band */}
      <section
        ref={expRef}
        id="about"
        aria-labelledby="experience-heading"
        className="bg-[#FAF5EC]"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-20 md:max-lg:py-14 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:max-lg:gap-8">
            {/* Career & Open Source Table */}
            <div data-reveal className="lg:col-span-7">
              <p className="text-xs tracking-wide text-[#7A555A]">04. Experience &amp; Open Source</p>
              <h2
                id="experience-heading"
                className="mt-2 font-serif text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[#2C0A11]"
              >
                Where I have shipped
              </h2>

              <div className="mt-8 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--line-strong)] text-xs text-[#7A555A]">
                      <th scope="col" className="pb-3 pr-4 font-normal">Period</th>
                      <th scope="col" className="pb-3 pr-4 font-normal">Role</th>
                      <th scope="col" className="pb-3 pr-4 font-normal">Organization</th>
                      <th scope="col" className="pb-3 font-normal text-right">Focus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {EXPERIENCE_LEDGER.map((row) => (
                      <tr key={`${row.year}-${row.company}`}>
                        <td className="py-4 pr-4 font-mono text-xs tabular-nums text-[var(--accent)] whitespace-nowrap">
                          {row.year}
                        </td>
                        <td className="py-4 pr-4 font-medium text-[#2C0A11]">
                          {row.role}
                        </td>
                        <td className="py-4 pr-4 text-[#623C42]">{row.company}</td>
                        <td className="py-4 text-right text-xs text-[#7A555A] whitespace-nowrap">
                          {row.focus}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Warm Beige Editorial Testimonials Panel */}
            <div
              data-reveal
              data-reveal-delay="1"
              className="lg:col-span-5 rounded-2xl border border-[var(--line)] bg-[#F1E7D8] p-7 sm:p-8 flex flex-col justify-between gap-8"
            >
              <p className="text-xs tracking-wide text-[#7A555A]">Engineering feedback</p>
              <div className="space-y-9">
                {TESTIMONIALS.map((t) => (
                  <blockquote key={t.author} className="space-y-3 border-t border-[var(--line)] pt-6 first:border-t-0 first:pt-0">
                    <p className="font-serif italic text-2xl leading-snug text-[#2C0A11]">
                      “{t.quote}”
                    </p>
                    <footer className="text-xs text-[#623C42]">
                      <span className="font-semibold text-[#2C0A11]">{t.author}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{t.role}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{t.company}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
