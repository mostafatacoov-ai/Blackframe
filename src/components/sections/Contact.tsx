'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Check, CircleCheck, Copy, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { projectTypes, type ApiResponse, type ContactErrorCode, type ContactFormData, type ProjectType } from '@/types';
import { pagePath } from '@/config/pages';
import { offer24, siteConfig, whatsappLink, type Locale } from '@/config/site';
import { normaliseDigits } from '@/lib/crm/money';
import { isEmail } from '@/lib/email';
import { CONTACT_FORM_ID, onPreset, presetFromSearch, type ContactPreset } from '@/components/ui/contact-preset';
import { WhatsAppIcon } from '@/components/ui/icons';
import { requestWhatsAppLink } from '@/components/ui/request-whatsapp';

const FIELDS = ['fullName', 'businessEmail', 'phoneNumber', 'projectOverview'] as const;
type Field = (typeof FIELDS)[number];
type Errors = Partial<Record<Field, string>>;
type Failure = ContactErrorCode | 'network';

interface FormState {
  fullName: string;
  businessEmail: string;
  phoneNumber: string;
  projectType: ProjectType;
  projectOverview: string;
  /** The 24-hour offer. Only goes with the type "website". */
  offer24: boolean;
  fileLink: string;
  quantity: string;
  size: string;
  bf_check: string;
}

const EMPTY: FormState = {
  fullName: '',
  businessEmail: '',
  phoneNumber: '',
  projectType: 'website',
  projectOverview: '',
  offer24: false,
  fileLink: '',
  quantity: '',
  size: '',
  bf_check: '',
};

const PRESETS: Record<ContactPreset, Pick<FormState, 'projectType' | 'offer24'>> = {
  offer24: { projectType: 'website', offer24: offer24.enabled },
  print3d: { projectType: 'print3d', offer24: false },
  website: { projectType: 'website', offer24: false },
  ecommerce: { projectType: 'ecommerce', offer24: false },
  webapp: { projectType: 'webapp', offer24: false },
  mobile: { projectType: 'mobile', offer24: false },
  uiux: { projectType: 'uiux', offer24: false },
  other: { projectType: 'other', offer24: false },
};

const TIMEOUT_MS = 30_000;

/** The same rule as the API: digits in any script, with the usual separators. */
function isPhone(value: string) {
  const phone = normaliseDigits(value).trim();
  return /^[+\d][\d\s().-]*$/.test(phone) && phone.replace(/\D/g, '').length >= 6;
}

const toRequest = (form: FormState, locale: Locale): ContactFormData => ({
  fullName: form.fullName,
  businessEmail: form.businessEmail,
  phoneNumber: form.phoneNumber,
  projectType: form.projectType,
  projectOverview: form.projectOverview,
  offer24: form.offer24,
  ...(form.projectType === 'print3d' && {
    print: { fileLink: form.fileLink, quantity: form.quantity, size: form.size },
  }),
  locale,
  bf_check: form.bf_check,
});

/** Null when the request was accepted, otherwise the reason why not. */
async function send(request: ContactFormData): Promise<Failure | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    // An error page from the hosting in front of the app isn't JSON.
    const result: ApiResponse | null = await res.json().catch(() => null);
    if (res.ok && result?.success) return null;
    return result?.code ?? (res.status === 429 ? 'rate_limited' : 'server_error');
  } catch {
    return 'network';
  } finally {
    window.clearTimeout(timer);
  }
}

interface ContactProps {
  lang: Locale;
  dict: Dictionary['contact'];
  /** What the form asks for when the page is about one service. */
  preset?: ContactPreset;
  /** Opens the WhatsApp chat for sending a 3D file. */
  printMessage: string;
}

export function Contact({ lang, dict, preset: pagePreset, printMessage }: ContactProps) {
  const blank: FormState = pagePreset ? { ...EMPTY, ...PRESETS[pagePreset] } : EMPTY;
  const [form, setForm] = useState(blank);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  /** The request that went through. While it is set, the thank-you message replaces the form. */
  const [sent, setSent] = useState<ContactFormData | null>(null);
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const copyText = async (which: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard unavailable (e.g., restricted browser context); direct mailto/tel link still works.
    }
  };

  // "Ask for my website" and "Request a 3D print" further up the page, or a link that carries the choice.
  useEffect(() => {
    const apply = (preset: ContactPreset) => {
      setForm((current) => ({ ...current, ...PRESETS[preset] }));
      setFailure(null);
      setSent(null);
    };
    const preset = presetFromSearch(window.location.search);
    if (preset) apply(preset);
    return onPreset(apply);
  }, []);

  // The card shrinks when the thank-you message replaces the form: keep it on screen, and have it read out.
  useEffect(() => {
    if (!sent) return;
    cardRef.current?.focus({ preventScroll: true });
    cardRef.current?.scrollIntoView({ block: 'nearest' });
  }, [sent]);

  const validate = (d: FormState): Errors => {
    const e: Errors = {};
    if (!d.fullName.trim()) e.fullName = dict.errors.name;
    if (!isEmail(d.businessEmail.trim())) e.businessEmail = dict.errors.email;
    if (d.phoneNumber.trim() ? !isPhone(d.phoneNumber) : d.offer24) {
      e.phoneNumber = d.phoneNumber.trim() ? dict.errors.phone : dict.errors.phone_offer;
    }
    if (d.projectOverview.trim().length < 10) e.projectOverview = dict.errors.details;
    return e;
  };
  const errors = validate(form);

  const failureText: Record<Failure, string> = {
    missing_fields: dict.errors.missing,
    invalid_email: dict.errors.email,
    invalid_phone: form.phoneNumber.trim() ? dict.errors.phone : dict.errors.phone_offer,
    too_long: dict.errors.too_long,
    rate_limited: dict.errors.rate_limited,
    server_error: dict.errors.server,
    network: dict.errors.network,
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));

  const chooseType = (projectType: ProjectType) =>
    setForm((current) => ({ ...current, projectType, offer24: projectType === 'website' && current.offer24 }));

  const focusField = (field: Field) => formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setTouched({ fullName: true, businessEmail: true, phoneNumber: true, projectOverview: true });
    const first = FIELDS.find((field) => errors[field]);
    if (first) return focusField(first);

    const request = toRequest(form, lang);
    setSubmitting(true);
    setFailure(null);
    const problem = await send(request);
    setSubmitting(false);

    // After a failure everything stays filled in.
    if (problem) {
      setFailure(problem);
      if (problem === 'invalid_email') focusField('businessEmail');
      if (problem === 'invalid_phone') focusField('phoneNumber');
      return;
    }
    setSent(request);
    setForm(blank);
    setTouched({});
  };

  const startAgain = () => {
    setSent(null);
    // The button that was pressed is gone.
    cardRef.current?.focus({ preventScroll: true });
  };

  const shown = (field: Field) => (touched[field] ? errors[field] : undefined);

  /** Shared by the inputs that can be wrong. */
  const fieldProps = (field: Field) => ({
    id: field,
    name: field,
    value: form[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(field, e.target.value),
    onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
    'aria-invalid': Boolean(shown(field)),
    'aria-describedby': shown(field) ? `${field}-error` : undefined,
  });

  const inputClass = (field?: Field) =>
    `w-full rounded-xl border bg-white/[0.03] px-4 py-3.5 text-[15px] text-white placeholder-zinc-400/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-transparent transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.05] focus:ring-4 ${
      field && shown(field)
        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-white/25 hover:border-white/40 focus:border-brand-accent focus:ring-brand-accent/15'
    }`;

  const fieldError = (field: Field) =>
    shown(field) ? (
      <p id={`${field}-error`} className="mt-2 flex items-center gap-1.5 text-xs text-rose-400">
        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span>{shown(field)}</span>
      </p>
    ) : null;

  const required = (
    <span aria-hidden="true" className="text-brand-accent">
      *
    </span>
  );
  const optional = <span className="text-xs text-zinc-400">({dict.optional})</span>;
  const labelClass = 'mb-2 block text-sm font-medium text-zinc-300';

  const wa = whatsappLink();
  // Not the visitor's mistake: give them another way to reach us.
  const unsent = failure === 'server_error' || failure === 'network' || failure === 'rate_limited';
  const unsentLink = unsent ? requestWhatsAppLink(toRequest(form, lang), dict, false) : '';
  const sentLink = sent ? requestWhatsAppLink(sent, dict, true) : '';
  const printLink = whatsappLink(printMessage);

  return (
    <section id="contact" className="section border-t border-white/[0.06]">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Direct contact */}
        <div className="reveal lg:col-span-5">
          <p className="eyebrow">{dict.eyebrow}</p>
          <h2 className="heading-lg mt-5">{dict.title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-zinc-400">{dict.subtitle}</p>

          <ul className="mt-10 space-y-3">
            <li className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.02] p-4 transition-colors hover:border-white/30">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-accent/10 text-brand-accent">
                <Mail className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-zinc-400">{dict.email_label}</span>
                <a href={`mailto:${siteConfig.email}`} dir="ltr" className="block truncate font-medium text-white transition-colors hover:text-brand-accent">
                  {siteConfig.email}
                </a>
              </span>
              <button
                type="button"
                onClick={() => copyText('email', siteConfig.email)}
                aria-label={copied === 'email' ? dict.copied : dict.copy_email}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
              >
                {copied === 'email' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </li>
            <li className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.02] p-4 transition-colors hover:border-white/30">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-400/10 text-sky-400">
                <Phone className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-zinc-400">{dict.phone_label}</span>
                <a href={siteConfig.phoneHref} dir="ltr" className="font-medium text-white transition-colors hover:text-brand-accent">
                  {siteConfig.phoneDisplay}
                </a>
              </span>
              <button
                type="button"
                onClick={() => copyText('phone', siteConfig.phoneDisplay)}
                aria-label={copied === 'phone' ? dict.copied : dict.copy_phone}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
              >
                {copied === 'phone' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#25D366] text-black transition-transform hover:scale-105"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                </a>
              )}
            </li>
            <li className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.02] p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-zinc-300">
                <MapPin className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs text-zinc-400">{dict.location_label}</span>
                <span className="block font-medium text-white">{dict.location}</span>
                <span className="block text-xs text-zinc-400">{dict.location_note}</span>
              </span>
            </li>
          </ul>
          <p role="status" aria-live="polite" className="sr-only">
            {copied ? dict.copied : ''}
          </p>

          <div className="mt-6 flex gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-white">{dict.promise_title}</p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-400">{dict.promise_text}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="reveal lg:col-span-7" style={{ '--reveal-delay': '120ms' } as React.CSSProperties}>
          <div ref={cardRef} id={CONTACT_FORM_ID} tabIndex={-1} className="card p-6 focus-visible:rounded-3xl focus-visible:outline-none sm:p-10">
            {sent ? (
              <div role="status" className="flex min-h-[460px] flex-col items-center justify-center text-center">
                <span className="grid h-16 w-16 animate-fade-up place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CircleCheck className="h-8 w-8" />
                </span>
                <h3 className="mt-6 font-display text-2xl font-bold text-white">{dict.success_title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-zinc-300">
                  {sent.offer24 ? dict.success_text_offer : dict.success_text}
                </p>
                <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                  {sentLink && (
                    <a href={sentLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                      <WhatsAppIcon className="h-5 w-5" />
                      {dict.whatsapp_too}
                    </a>
                  )}
                  <button type="button" onClick={startAgain} className="btn-secondary">
                    {dict.success_again}
                  </button>
                </div>
              </div>
            ) : (
              <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={submitting} className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-white">{dict.form_title}</h3>
                  <p className="text-xs text-zinc-400">{dict.required_note}</p>
                </div>

                {/* Honeypot: hidden from people, tempting for bots. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="bf_check">Leave this empty</label>
                  <input
                    id="bf_check"
                    name="bf_check"
                    tabIndex={-1}
                    autoComplete="off"
                    data-1p-ignore
                    data-lpignore="true"
                    value={form.bf_check}
                    onChange={(e) => update('bf_check', e.target.value)}
                  />
                </div>

                <div>
                  <fieldset>
                    <legend className="mb-3 text-sm font-medium text-zinc-300">{dict.type_label}</legend>
                    <div className="flex flex-wrap gap-2">
                      {projectTypes.map((type) => (
                        <label key={type} className="cursor-pointer">
                          <input
                            type="radio"
                            name="projectType"
                            value={type}
                            checked={form.projectType === type}
                            onChange={() => chooseType(type)}
                            className="peer sr-only"
                          />
                          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/[0.03] px-4 py-2 text-sm text-zinc-200 transition-colors hover:border-white/35 peer-checked:border-brand-accent peer-checked:bg-brand-accent peer-checked:font-semibold peer-checked:text-black peer-focus-visible:ring-2 peer-focus-visible:ring-brand-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                            {dict.types[type]}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {/* The 24-hour offer: ticked by the buttons of the offer, and easy to take off again. */}
                  {offer24.enabled && form.projectType === 'website' && (
                    <div
                      className={`mt-4 rounded-2xl border transition-colors duration-300 ${
                        form.offer24 ? 'border-brand-accent/50 bg-brand-accent/[0.08]' : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <label className="flex cursor-pointer items-center gap-3 px-5 py-4">
                        <input
                          type="checkbox"
                          name="offer24"
                          checked={form.offer24}
                          onChange={(e) => update('offer24', e.target.checked)}
                          aria-describedby={form.offer24 ? 'offer24-condition' : undefined}
                          className="h-5 w-5 shrink-0 cursor-pointer accent-amber-500"
                        />
                        <span className="font-semibold text-white">{dict.offer_title}</span>
                      </label>
                      {form.offer24 && (
                        <p id="offer24-condition" className="-mt-1 pb-5 pe-5 ps-[3.25rem] text-[15px] leading-relaxed text-zinc-200">
                          {dict.offer_text}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="fullName" className={labelClass}>
                      {dict.name_label} {required}
                    </label>
                    <input
                      {...fieldProps('fullName')}
                      required
                      maxLength={120}
                      autoComplete="name"
                      placeholder={dict.name_placeholder}
                      className={inputClass('fullName')}
                    />
                    {fieldError('fullName')}
                  </div>
                  <div>
                    <label htmlFor="businessEmail" className={labelClass}>
                      {dict.email_field_label} {required}
                    </label>
                    <input
                      {...fieldProps('businessEmail')}
                      type="email"
                      dir="ltr"
                      required
                      maxLength={190}
                      autoComplete="email"
                      placeholder={dict.email_placeholder}
                      className={`${inputClass('businessEmail')} rtl:text-right`}
                    />
                    {fieldError('businessEmail')}
                  </div>
                  <div>
                    <label htmlFor="phoneNumber" className={labelClass}>
                      {dict.phone_field_label} {form.offer24 ? required : optional}
                    </label>
                    <input
                      {...fieldProps('phoneNumber')}
                      type="tel"
                      dir="ltr"
                      required={form.offer24}
                      maxLength={40}
                      autoComplete="tel"
                      placeholder={dict.phone_placeholder}
                      className={`${inputClass('phoneNumber')} rtl:text-right`}
                    />
                    {fieldError('phoneNumber')}
                  </div>
                </div>

                {form.projectType === 'print3d' && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="fileLink" className={labelClass}>
                        {dict.print_file_label} {optional}
                      </label>
                      <input
                        id="fileLink"
                        name="fileLink"
                        type="url"
                        dir="ltr"
                        maxLength={500}
                        autoComplete="off"
                        value={form.fileLink}
                        onChange={(e) => update('fileLink', e.target.value)}
                        placeholder={dict.print_file_placeholder}
                        aria-describedby={printLink ? 'fileLink-hint' : undefined}
                        className={`${inputClass()} rtl:text-right`}
                      />
                      {printLink && (
                        <p id="fileLink-hint" className="mt-2 text-sm text-zinc-400">
                          {dict.print_hint}{' '}
                          <a
                            href={printLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-zinc-200 underline decoration-white/30 underline-offset-4 hover:text-white"
                          >
                            {dict.print_hint_link}
                          </a>
                          .
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="quantity" className={labelClass}>
                        {dict.print_quantity_label} {optional}
                      </label>
                      <input
                        id="quantity"
                        name="quantity"
                        maxLength={60}
                        autoComplete="off"
                        value={form.quantity}
                        onChange={(e) => update('quantity', e.target.value)}
                        placeholder="1"
                        className={inputClass()}
                      />
                    </div>
                    <div>
                      <label htmlFor="size" className={labelClass}>
                        {dict.print_size_label} {optional}
                      </label>
                      <input
                        id="size"
                        name="size"
                        maxLength={160}
                        autoComplete="off"
                        value={form.size}
                        onChange={(e) => update('size', e.target.value)}
                        placeholder={dict.print_size_placeholder}
                        className={inputClass()}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="projectOverview" className={labelClass}>
                    {dict.details_label} {required}
                  </label>
                  <textarea
                    {...fieldProps('projectOverview')}
                    required
                    rows={5}
                    maxLength={5000}
                    placeholder={
                      form.offer24
                        ? dict.details_placeholder_offer
                        : form.projectType === 'print3d'
                          ? dict.details_placeholder_print
                          : dict.details_placeholder
                    }
                    className={`${inputClass('projectOverview')} resize-y`}
                  />
                  {fieldError('projectOverview')}
                </div>

                <div aria-live="polite">
                  {failure && (
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-5 text-sm leading-relaxed text-rose-200">
                      <p>
                        {failureText[failure] ?? dict.errors.server}
                        {unsent && (
                          <>
                            {' '}
                            <a href={`mailto:${siteConfig.email}`} dir="ltr" className="underline underline-offset-2">
                              {siteConfig.email}
                            </a>
                          </>
                        )}
                      </p>
                      {unsentLink && (
                        <a href={unsentLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-4 w-full">
                          <WhatsAppIcon className="h-5 w-5" />
                          {dict.whatsapp_instead}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <button type="submit" disabled={submitting} className="btn-primary group w-full py-4">
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                      {dict.submitting}
                    </>
                  ) : (
                    <>
                      {dict.submit}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </>
                  )}
                </button>
                <p className="!mt-4 text-center text-sm text-zinc-400">
                  {dict.privacy_note}{' '}
                  <a
                    href={pagePath(lang, 'privacy')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 transition-colors hover:text-white"
                  >
                    {dict.privacy_link}
                  </a>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
