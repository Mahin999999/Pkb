import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MessageCircle,
  Send,
  Share2,
  Youtube,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { submitInquiryToFirestore } from '../lib/firestoreData';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  EMAIL_REGEX,
} from '../lib/validation';
import { YOUTUBE_CHANNEL_URL } from '../lib/siteConfig';
import type { SiteSettings } from '../types/portfolio';

/**
 * TODO (Mahin): create a free form at formspree.io (recipient
 * itzmahinbabu@gmail.com) and paste its endpoint here, e.g.
 * 'https://formspree.io/f/abcdwxyz'. While empty, inquiries are stored
 * via Firestore and any failure falls back to prefilled email/WhatsApp.
 */
const FORMSPREE_ENDPOINT = '';

type FieldKey = 'fullName' | 'email' | 'projectType' | 'description';
const FIELD_IDS: Record<FieldKey, string> = {
  fullName: 'inquiry-name',
  email: 'inquiry-email',
  projectType: 'inquiry-type',
  description: 'inquiry-description',
};

interface ContactSectionProps {
  settings: SiteSettings;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [preferredDeadline, setPreferredDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot trap

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitFailed, setSubmitFailed] = useState(false);
  const [success, setSuccess] = useState(false);

  // Clear stale errors when the visitor navigates to another section.
  useEffect(() => {
    const clear = () => {
      setErrorMsg(null);
      setFieldErrors({});
      setSubmitFailed(false);
    };
    window.addEventListener('hashchange', clear);
    return () => window.removeEventListener('hashchange', clear);
  }, []);

  const clearFieldError = (field: FieldKey) =>
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const fieldClass = (field: FieldKey, extra = '') =>
    `w-full min-h-11 px-4 rounded-lg bg-[#141221] border text-sm text-white placeholder:text-[#787290] focus:outline-none ${
      fieldErrors[field]
        ? 'border-[#FF704D] focus:border-[#FF704D]'
        : 'border-white/15 focus:border-[#D4FF58]'
    } ${extra}`;

  const fallbackBody = [
    'Hi Mahin,',
    '',
    'I visited your portfolio and would like to discuss a video editing project.',
    fullName.trim() && `Name: ${fullName.trim()}`,
    email.trim() && `Email: ${email.trim()}`,
    projectType.trim() && `Project type: ${projectType.trim()}`,
    budgetRange.trim() && `Budget: ${budgetRange.trim()}`,
    preferredDeadline.trim() && `Preferred deadline: ${preferredDeadline.trim()}`,
    description.trim() && `Details: ${description.trim()}`,
  ]
    .filter(Boolean)
    .join('\n');
  const fallbackMailto = buildMailtoUrl(
    settings.contactEmail,
    'Video Editing Project Inquiry',
    fallbackBody,
  );
  const fallbackWhatsApp = buildWhatsAppUrl(settings.whatsappNumber, fallbackBody);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hi Mahin, I want to discuss a video editing project.',
  );
  const mailtoHref = buildMailtoUrl(settings.contactEmail);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitFailed(false);
    setSuccess(false);

    const errors: Partial<Record<FieldKey, string>> = {};
    if (fullName.trim().length < 2) errors.fullName = t.contact.form.validationName;
    if (!EMAIL_REGEX.test(email.trim())) errors.email = t.contact.form.validationEmail;
    if (!projectType.trim()) errors.projectType = t.contact.form.validationType;
    if (description.trim().length < 10)
      errors.description = t.contact.form.validationDescription;

    const order: FieldKey[] = ['fullName', 'email', 'projectType', 'description'];
    const firstInvalid = order.find((f) => errors[f]);
    if (firstInvalid) {
      setFieldErrors(errors);
      setErrorMsg(errors[firstInvalid] ?? null);
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }
    setFieldErrors({});

    // Honeypot: silently accept bot submissions without sending anything.
    if (companyWebsite.trim()) {
      setSuccess(true);
      return;
    }

    setSubmitting(true);
    try {
      if (FORMSPREE_ENDPOINT) {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: fullName.trim(),
            email: email.trim(),
            projectType: projectType.trim(),
            budgetRange: budgetRange.trim(),
            preferredDeadline: preferredDeadline.trim(),
            description: description.trim(),
          }),
        });
        if (!res.ok) throw new Error(t.contact.form.sendError);
        setSuccess(true);
        setFullName('');
        setEmail('');
        setProjectType('');
        setBudgetRange('');
        setPreferredDeadline('');
        setDescription('');
        return;
      }

      // Optional backend validation when running with Express server; skip cleanly on static hosts
      try {
        const apiRes = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            projectType: projectType.trim(),
            budgetRange: budgetRange.trim(),
            preferredDeadline: preferredDeadline.trim(),
            description: description.trim(),
            companyWebsite,
          }),
        });

        const contentType = apiRes.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const apiJson = (await apiRes.json()) as { ok?: boolean; error?: string };
          if (!apiRes.ok || !apiJson.ok) {
            throw new Error(apiJson.error || 'Could not validate inquiry.');
          }
        }
      } catch (apiErr) {
        if (
          apiErr instanceof Error &&
          apiErr.message &&
          !apiErr.message.includes('Failed to fetch') &&
          !apiErr.message.includes('JSON')
        ) {
          throw apiErr;
        }
      }

      await submitInquiryToFirestore({
        fullName: fullName.trim(),
        email: email.trim(),
        projectType: projectType.trim(),
        budgetRange: budgetRange.trim(),
        preferredDeadline: preferredDeadline.trim(),
        description: description.trim(),
      });

      setSuccess(true);
      setFullName('');
      setEmail('');
      setProjectType('');
      setBudgetRange('');
      setPreferredDeadline('');
      setDescription('');
    } catch {
      setSubmitFailed(true);
      setErrorMsg(t.contact.form.sendError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left Conversion Column */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8 min-w-0">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.contact.kicker}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.1]"
            >
              {t.contact.headline}
            </h2>
            <p className="mt-4 text-base text-[#C9C5D8] leading-relaxed">
              {t.contact.subtext}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-12 px-5 py-2.5 rounded-xl bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center justify-between gap-3 hover:brightness-95 transition"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span className="truncate">{t.contact.whatsappBtn}</span>
              </span>
              <span className="text-xs font-mono opacity-80 shrink-0">
                {settings.whatsappNumber}
              </span>
            </a>

            <a
              href={mailtoHref}
              className="min-h-12 px-5 py-2.5 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-sm inline-flex items-center justify-between gap-3 hover:border-[#9D70FF] transition"
            >
              <span className="inline-flex items-center gap-2.5 shrink-0">
                <Mail className="w-5 h-5 text-[#9D70FF]" />
                <span>{t.contact.emailBtn}</span>
              </span>
              <span className="text-xs text-[#A49FB8] truncate min-w-0">
                {settings.contactEmail}
              </span>
            </a>

            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-12 px-5 py-2.5 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-sm inline-flex items-center justify-between gap-3 hover:border-[#FF704D] transition"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Share2 className="w-5 h-5 text-[#FF704D]" />
                  <span>{t.contact.facebookBtn}</span>
                </span>
                <span className="text-xs text-[#A49FB8]">
                  {t.contact.facebookLabel}
                </span>
              </a>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.youtubeChannel}
                className="min-h-11 px-4 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-between gap-2 hover:border-[#FF704D] transition"
              >
                <span className="inline-flex items-center gap-2">
                  <Youtube className="w-4 h-4 text-[#FF704D]" />
                  <span>{t.contact.youtubeWord}</span>
                </span>
                <span className="text-xs text-[#A49FB8]">
                  {t.contact.channelWord}
                </span>
              </a>

              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.contact.instagramProfile}
                  className="min-h-11 px-4 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-between gap-2 hover:border-[#9D70FF] transition"
                >
                  <span className="inline-flex items-center gap-2">
                    <Instagram className="w-4 h-4 text-[#9D70FF]" />
                    <span>{t.contact.instagramWord}</span>
                  </span>
                  <span className="text-xs text-[#A49FB8]">
                    {t.contact.profileWord}
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Inquiry Form */}
        <div className="lg:col-span-7 min-w-0">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl bg-[#1E1B30] border border-white/10 p-5 sm:p-8 space-y-5"
          >
            {/* Hidden honeypot field for spam bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="companyWebsite">Company Website</label>
              <input
                id="companyWebsite"
                name="companyWebsite"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
              />
            </div>

            {success && (
              <div
                role="status"
                className="rounded-xl bg-[#D4FF58]/10 border border-[#D4FF58]/40 p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-[#D4FF58] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#D4FF58]">
                    {t.contact.form.successTitle}
                  </p>
                  <p className="text-xs text-[#E5E2F0] mt-1">
                    {t.contact.form.successBody}
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-[#FF704D]/15 border border-[#FF704D]/50 p-4 text-sm text-[#FFD2C6] space-y-3"
              >
                <p>{errorMsg}</p>
                {submitFailed && (
                  <div className="space-y-2.5">
                    <p className="font-bold text-white">
                      {t.contact.form.fallbackTitle}
                    </p>
                    <p className="text-xs">{t.contact.form.fallbackBody}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={fallbackMailto}
                        className="min-h-11 px-4 rounded-lg bg-[#171525] border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 hover:border-[#9D70FF] transition"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#9D70FF]" />
                        <span>{t.contact.emailBtn}</span>
                      </a>
                      <a
                        href={fallbackWhatsApp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-11 px-4 rounded-lg bg-[#D4FF58] text-[#171525] text-xs font-bold inline-flex items-center gap-2 hover:brightness-95 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{t.contact.whatsappBtn}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.fullName} *
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? 'inquiry-name-error' : undefined}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError('fullName');
                  }}
                  placeholder={t.contact.form.fullNamePlaceholder}
                  className={fieldClass('fullName')}
                />
                {fieldErrors.fullName && (
                  <p id="inquiry-name-error" className="mt-1.5 text-xs text-[#FF9D85]">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-email"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.email} *
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'inquiry-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder={t.contact.form.emailPlaceholder}
                  className={fieldClass('email')}
                />
                {fieldErrors.email && (
                  <p id="inquiry-email-error" className="mt-1.5 text-xs text-[#FF9D85]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="inquiry-type"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.projectType} *
                </label>
                <select
                  id="inquiry-type"
                  required
                  value={projectType}
                  aria-invalid={Boolean(fieldErrors.projectType)}
                  aria-describedby={fieldErrors.projectType ? 'inquiry-type-error' : undefined}
                  onChange={(e) => {
                    setProjectType(e.target.value);
                    clearFieldError('projectType');
                  }}
                  className={fieldClass('projectType', 'px-3')}
                >
                  <option value="">{t.contact.form.selectProjectType}</option>
                  <option value={t.contact.projectTypes.youtube}>
                    {t.contact.projectTypes.youtube}
                  </option>
                  <option value={t.contact.projectTypes.reels}>
                    {t.contact.projectTypes.reels}
                  </option>
                  <option value={t.contact.projectTypes.cinematic}>
                    {t.contact.projectTypes.cinematic}
                  </option>
                  <option value={t.contact.projectTypes.motion}>
                    {t.contact.projectTypes.motion}
                  </option>
                  <option value={t.contact.projectTypes.commercial}>
                    {t.contact.projectTypes.commercial}
                  </option>
                  <option value={t.contact.projectTypes.other}>
                    {t.contact.projectTypes.other}
                  </option>
                </select>
                {fieldErrors.projectType && (
                  <p id="inquiry-type-error" className="mt-1.5 text-xs text-[#FF9D85]">
                    {fieldErrors.projectType}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-budget"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.budgetRange}
                </label>
                <input
                  id="inquiry-budget"
                  type="text"
                  maxLength={80}
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  placeholder={t.contact.form.budgetPlaceholder}
                  className="w-full min-h-11 px-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white placeholder:text-[#787290] focus:outline-none focus:border-[#D4FF58]"
                />
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="inquiry-deadline"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.preferredDeadline}
                </label>
                <input
                  id="inquiry-deadline"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={preferredDeadline}
                  onChange={(e) => setPreferredDeadline(e.target.value)}
                  className="w-full min-h-11 px-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#D4FF58]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-description"
                className="block text-xs font-semibold text-[#C9C5D8] mb-2"
              >
                {t.contact.form.description} *
              </label>
              <textarea
                id="inquiry-description"
                required
                rows={4}
                maxLength={3000}
                value={description}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={fieldErrors.description ? 'inquiry-description-error' : undefined}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearFieldError('description');
                }}
                placeholder={t.contact.form.descriptionPlaceholder}
                className={`${fieldClass('description')} p-4 resize-y`}
              />
              {fieldErrors.description && (
                <p id="inquiry-description-error" className="mt-1.5 text-xs text-[#FF9D85]">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto h-12 px-7 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-95 disabled:opacity-60 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting ? t.contact.form.sending : t.contact.form.submit}
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
