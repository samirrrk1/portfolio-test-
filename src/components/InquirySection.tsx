import { ArrowUpRight, CheckCircle2, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { INQUIRY_BUDGETS, INQUIRY_SCOPES } from '../data/portfolioData';
import {
  validateInquiryForm,
  type InquiryFieldErrors,
  type SavedInquiry,
} from '../utils/portfolioLogic';

interface InquirySectionProps {
  preselectedScope: string;
  focusTrigger: number;
}

const STORAGE_KEY = 'sameer_portfolio_inquiries_v1';

function loadSavedInquiries(): SavedInquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function InquirySection({
  preselectedScope,
  focusTrigger,
}: InquirySectionProps) {
  const sectionRef = useScrollReveal<HTMLElement>();
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState(preselectedScope || 'Full-Stack Build');
  const [budget, setBudget] = useState(INQUIRY_BUDGETS[1]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<InquiryFieldErrors>({});
  const [submittedBrief, setSubmittedBrief] = useState<SavedInquiry | null>(null);
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(loadSavedInquiries);

  useEffect(() => {
    if (preselectedScope) {
      setScope(preselectedScope);
    }
  }, [preselectedScope]);

  useEffect(() => {
    if (focusTrigger > 0) {
      nameInputRef.current?.focus();
    }
  }, [focusTrigger]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedInquiries]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateInquiryForm({ name, email, scope, budget, message });
    setErrors(validation.errors);

    if (!validation.valid) {
      setSubmittedBrief(null);
      return;
    }

    const record: SavedInquiry = {
      id: `brief-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      scope,
      budget,
      message: message.trim(),
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setSavedInquiries((prev) => [record, ...prev].slice(0, 5));
    setSubmittedBrief(record);
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
  };

  const clearHistory = () => {
    setSavedInquiries([]);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#4A121C] text-[#FAF5EC] border-t border-[#320B12]"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-20 md:max-lg:py-14 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:max-lg:gap-8 lg:gap-16 items-start">
          {/* Deep Maroon Editorial Column */}
          <div data-reveal className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div>
              <p className="text-xs tracking-wide text-[#E5D4BE]">05. Get in Touch</p>
              <h2
                id="contact-heading"
                className="mt-2 font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.02em] text-[#FAF5EC] text-balance leading-[1.02]"
              >
                Let’s build something{' '}
                <span className="italic font-normal text-[#E5D4BE]">
                  lasting
                </span>
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#E5D4BE]/90 max-w-md">
                Open to senior full-stack roles, technical contracts, and architecture
                reviews. Send a quick note about your team or product and I will reply
                within two business days.
              </p>

              <div className="mt-8 space-y-2 border-t border-[var(--line-on-maroon)] pt-6 text-sm text-[#E5D4BE]">
                <p>Kathmandu · Remote Worldwide (UTC+5:45)</p>
                <a
                  href="mailto:hello@sameerchhetri.dev"
                  className="inline-flex items-center gap-1.5 text-[#FAF5EC] font-medium hover:text-[#E5D4BE] transition-colors"
                >
                  hello@sameerchhetri.dev
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {savedInquiries.length > 0 && (
              <div
                data-testid="saved-inquiries"
                className="rounded-xl border border-[var(--line-on-maroon)] bg-[#320B12] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-[#FAF5EC]">
                    Saved messages ({savedInquiries.length})
                  </p>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="inline-flex items-center gap-1 text-xs text-[#E5D4BE] hover:text-[#FAF5EC] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
                <ul className="mt-3 divide-y divide-[var(--line-on-maroon)]">
                  {savedInquiries.map((item) => (
                    <li key={item.id} className="py-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2 text-[#FAF5EC]">
                        <span className="font-medium truncate">{item.name}</span>
                        <span className="font-mono text-[#E5D4BE] shrink-0">
                          {item.submittedAt}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#E5D4BE]/80">
                        {item.scope} · {item.budget}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Crisp Cream Inquiry Card */}
          <div data-reveal data-reveal-delay="1" className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#FAF5EC]/25 bg-[#FAF5EC] text-[#2C0A11] p-6 sm:p-8 space-y-6 shadow-[0_24px_60px_rgba(32,6,11,0.32)]"
            >
              {submittedBrief && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-[var(--line-strong)] bg-[#F1E7D8] p-4 panel-settle"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 mt-0.5 text-[var(--accent)]"
                  />
                  <div className="text-sm">
                    <p className="font-semibold text-[#2C0A11]">
                      Message saved for {submittedBrief.scope}.
                    </p>
                    <p className="mt-1 text-xs text-[#623C42]">
                      Thanks, {submittedBrief.name}. Your note ({submittedBrief.budget})
                      is saved locally in this browser for reference.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="inquiry-name" className="block text-xs font-medium text-[#623C42]">
                    Your name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="inquiry-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Elena Rostova"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                    className="mt-2 w-full rounded-lg border border-[var(--line-strong)] bg-[#F1E7D8]/70 px-4 py-3 text-sm text-[#2C0A11] placeholder:text-[#7A555A]/75 focus:border-[var(--accent)] focus:bg-[#FAF5EC] focus:outline-none"
                  />
                  {errors.name && (
                    <p id="inquiry-name-error" className="mt-1.5 text-xs font-medium text-[#6D1A29]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="inquiry-email" className="block text-xs font-medium text-[#623C42]">
                    Email address
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="elena@studio.co"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'inquiry-email-error' : undefined}
                    className="mt-2 w-full rounded-lg border border-[var(--line-strong)] bg-[#F1E7D8]/70 px-4 py-3 text-sm text-[#2C0A11] placeholder:text-[#7A555A]/75 focus:border-[var(--accent)] focus:bg-[#FAF5EC] focus:outline-none"
                  />
                  {errors.email && (
                    <p id="inquiry-email-error" className="mt-1.5 text-xs font-medium text-[#6D1A29]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#623C42]">
                  Primary discipline
                </span>
                <div
                  role="group"
                  aria-label="Primary discipline"
                  className="mt-2 flex flex-wrap gap-2"
                >
                  {INQUIRY_SCOPES.map((item) => {
                    const active = scope === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setScope(item);
                          if (errors.scope) setErrors((prev) => ({ ...prev, scope: undefined }));
                        }}
                        className={`rounded-md px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[#FAF5EC]'
                            : 'border-[var(--line-strong)] bg-[#F1E7D8]/70 text-[#4A121C] hover:bg-[#E6D6BF]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
                {errors.scope && (
                  <p className="mt-1.5 text-xs font-medium text-[#6D1A29]">{errors.scope}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-medium text-[#623C42]">
                  Engagement scope
                </span>
                <div
                  role="group"
                  aria-label="Engagement scope"
                  className="mt-2 flex flex-wrap gap-2"
                >
                  {INQUIRY_BUDGETS.map((tier) => {
                    const active = budget === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setBudget(tier)}
                        className={`rounded-md px-3.5 py-2 font-mono text-xs tabular-nums border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#2C0A11] bg-[#2C0A11] text-[#FAF5EC]'
                            : 'border-[var(--line-strong)] bg-[#F1E7D8]/70 text-[#4A121C] hover:bg-[#E6D6BF]'
                        }`}
                      >
                        {tier}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="inquiry-message" className="block text-xs font-medium text-[#623C42]">
                  Project or role details
                </label>
                <textarea
                  id="inquiry-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Share your stack, timeline, or open role details..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'inquiry-message-error' : undefined}
                  className="mt-2 w-full rounded-lg border border-[var(--line-strong)] bg-[#F1E7D8]/70 px-4 py-3 text-sm text-[#2C0A11] placeholder:text-[#7A555A]/75 focus:border-[var(--accent)] focus:bg-[#FAF5EC] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p id="inquiry-message-error" className="mt-1.5 text-xs font-medium text-[#6D1A29]">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <p className="text-xs text-[#7A555A]">
                  Direct reply within 48 hours. Zero mailing lists.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-md bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[#FAF5EC] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
