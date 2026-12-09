'use client';

import { useRef, useState } from 'react';
import { ArrowRight, CircleCheck, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { Dictionary } from '@/i18n/dictionaries';
import { projectTypes, type ApiResponse, type ContactFormData } from '@/types';
import { siteConfig, whatsappLink } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/icons';

type Field = 'fullName' | 'businessEmail' | 'projectOverview';
type Errors = Partial<Record<Field, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY: ContactFormData = {
  fullName: '',
  businessEmail: '',
  phoneNumber: '',
  projectType: 'website',
  projectOverview: '',
  company: '',
};

export function Contact({ dict }: { dict: Dictionary['contact'] }) {
  const [data, setData] = useState<ContactFormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const validate = (d: ContactFormData): Errors => {
    const e: Errors = {};
    if (!d.fullName.trim()) e.fullName = dict.errors.name;
    if (!EMAIL_RE.test(d.businessEmail.trim())) e.businessEmail = dict.errors.email;
    if (d.projectOverview.trim().length < 10) e.projectOverview = dict.errors.details;
    return e;
  };

  const update = <K extends keyof ContactFormData>(key: K, value: ContactFormData[K]) => {
    const next = { ...data, [key]: value };
    setData(next);
    if (touched[key as Field]) setErrors(validate(next));
  };

  const onBlur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(data));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(data);
    setErrors(found);
    setTouched({ fullName: true, businessEmail: true, projectOverview: true });
    if (Object.keys(found).length) {
      const first = (['fullName', 'businessEmail', 'projectOverview'] as Field[]).find((f) => found[f]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus('submitting');
    setServerError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result: ApiResponse = await res.json();
      if (res.ok && result.success) {
        setStatus('success');
        setData(EMPTY);
        setTouched({});
        return;
      }
      setStatus('error');
      setServerError(
        result.code === 'invalid_email'
          ? dict.errors.email
          : result.code === 'too_long'
            ? dict.errors.too_long
            : dict.errors.server
      );
    } catch {
      setStatus('error');
      setServerError(dict.errors.network);
    }
  };

  const inputClass = (field?: Field) =>
    `w-full rounded-xl border bg-white/[0.03] px-4 py-3.5 text-[15px] text-white placeholder-zinc-600 outline-none transition-all duration-200 focus:bg-white/[0.05] focus:ring-4 ${
      field && errors[field] && touched[field]
        ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/10'
        : 'border-white/10 hover:border-white/20 focus:border-brand-accent focus:ring-brand-accent/10'
    }`;

  const fieldError = (field: Field) =>
    errors[field] && touched[field] ? (
      <p id={`${field}-error`} className="mt-2 text-xs text-rose-400">
        {errors[field]}
      </p>
    ) : null;

  const wa = whatsappLink();

  return (
    <section id="contact" className="section border-t border-white/[0.06]">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Direct contact */}
        <div className="reveal lg:col-span-5">
          <p className="eyebrow">{dict.eyebrow}</p>
          <h2 className="heading-lg mt-5">{dict.title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-zinc-400">{dict.subtitle}</p>

          <ul className="mt-10 space-y-3">
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-white/25"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-accent/10 text-brand-accent">
                  <Mail className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-zinc-500">{dict.email_label}</span>
                  <span dir="ltr" className="block truncate font-medium text-white group-hover:text-brand-accent">
                    {siteConfig.email}
                  </span>
                </span>
              </a>
            </li>
            <li className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-400/10 text-sky-400">
                <Phone className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-zinc-500">{dict.phone_label}</span>
                <a href={siteConfig.phoneHref} dir="ltr" className="font-medium text-white hover:text-brand-accent">
                  {siteConfig.phoneDisplay}
                </a>
              </span>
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
            <li className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-zinc-300">
                <MapPin className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs text-zinc-500">{dict.location_label}</span>
                <span className="block font-medium text-white">{dict.location}</span>
                <span className="block text-xs text-zinc-500">{dict.location_note}</span>
              </span>
            </li>
          </ul>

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
          <div className="card p-6 sm:p-10">
            {status === 'success' ? (
              <div role="status" className="flex min-h-[460px] flex-col items-center justify-center text-center">
                <span className="grid h-16 w-16 animate-fade-up place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <CircleCheck className="h-8 w-8" />
                </span>
                <h3 className="mt-6 font-display text-2xl font-bold text-white">{dict.success_title}</h3>
                <p className="mt-3 max-w-sm text-zinc-400">{dict.success_text}</p>
                <button type="button" onClick={() => setStatus('idle')} className="btn-secondary mt-8">
                  {dict.success_again}
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6">
                <h3 className="font-display text-xl font-semibold text-white">{dict.form_title}</h3>

                {/* Honeypot: hidden from people, tempting for bots. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={data.company}
                    onChange={(e) => update('company', e.target.value)}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-zinc-300">
                      {dict.name_label} <span className="text-brand-accent">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      autoComplete="name"
                      value={data.fullName}
                      onChange={(e) => update('fullName', e.target.value)}
                      onBlur={() => onBlur('fullName')}
                      placeholder={dict.name_placeholder}
                      aria-invalid={Boolean(errors.fullName && touched.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      className={inputClass('fullName')}
                    />
                    {fieldError('fullName')}
                  </div>
                  <div>
                    <label htmlFor="businessEmail" className="mb-2 block text-sm font-medium text-zinc-300">
                      {dict.email_field_label} <span className="text-brand-accent">*</span>
                    </label>
                    <input
                      id="businessEmail"
                      name="businessEmail"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      value={data.businessEmail}
                      onChange={(e) => update('businessEmail', e.target.value)}
                      onBlur={() => onBlur('businessEmail')}
                      placeholder={dict.email_placeholder}
                      aria-invalid={Boolean(errors.businessEmail && touched.businessEmail)}
                      aria-describedby={errors.businessEmail ? 'businessEmail-error' : undefined}
                      className={`${inputClass('businessEmail')} rtl:text-right`}
                    />
                    {fieldError('businessEmail')}
                  </div>
                  <div>
                    <label htmlFor="phoneNumber" className="mb-2 block text-sm font-medium text-zinc-300">
                      {dict.phone_field_label} <span className="text-xs text-zinc-500">({dict.optional})</span>
                    </label>
                    <input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      dir="ltr"
                      autoComplete="tel"
                      value={data.phoneNumber}
                      onChange={(e) => update('phoneNumber', e.target.value)}
                      placeholder={dict.phone_placeholder}
                      className={`${inputClass()} rtl:text-right`}
                    />
                  </div>
                </div>

                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-zinc-300">{dict.type_label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {projectTypes.map((type) => (
                      <label key={type} className="cursor-pointer">
                        <input
                          type="radio"
                          name="projectType"
                          value={type}
                          checked={data.projectType === type}
                          onChange={() => update('projectType', type)}
                          className="peer sr-only"
                        />
                        <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-300 transition-all hover:border-white/25 peer-checked:border-brand-accent peer-checked:bg-brand-accent peer-checked:font-semibold peer-checked:text-black peer-focus-visible:ring-2 peer-focus-visible:ring-brand-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                          {dict.types[type]}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="projectOverview" className="mb-2 block text-sm font-medium text-zinc-300">
                    {dict.details_label} <span className="text-brand-accent">*</span>
                  </label>
                  <textarea
                    id="projectOverview"
                    name="projectOverview"
                    rows={5}
                    maxLength={5000}
                    value={data.projectOverview}
                    onChange={(e) => update('projectOverview', e.target.value)}
                    onBlur={() => onBlur('projectOverview')}
                    placeholder={dict.details_placeholder}
                    aria-invalid={Boolean(errors.projectOverview && touched.projectOverview)}
                    aria-describedby={errors.projectOverview ? 'projectOverview-error' : undefined}
                    className={`${inputClass('projectOverview')} resize-none`}
                  />
                  {fieldError('projectOverview')}
                </div>

                <div aria-live="polite">
                  {status === 'error' && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-300">
                      {serverError}{' '}
                      <a href={`mailto:${siteConfig.email}`} dir="ltr" className="underline underline-offset-2">
                        {siteConfig.email}
                      </a>
                    </p>
                  )}
                </div>

                <button type="submit" disabled={status === 'submitting'} className="btn-primary group w-full py-4">
                  {status === 'submitting' ? (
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
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
