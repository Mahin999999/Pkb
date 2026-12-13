import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Testimonials stay hidden until Mahin has a real client quote.
 * To enable: set SHOW_TESTIMONIALS to true and add the quote(s) to the
 * TESTIMONIALS array below (name + role + quote). Never publish
 * invented reviews.
 */
const SHOW_TESTIMONIALS = false;
const TESTIMONIALS: { quote: string; name: string; role: string }[] = [];

export function ServicesPricing() {
  const { t } = useLanguage();

  return (
    <>
      {/* Services */}
      <section
        id="services"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.services.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.services.title}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#A49FB8]">
              {t.services.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.services.items.map((service, idx) => (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="rounded-2xl bg-[#1E1B30] border border-white/10 p-5 hover:border-[#9D70FF]/50 transition-colors"
              >
                <h3 className="font-display text-lg font-bold text-white mb-3">
                  {service.title}
                </h3>
                <ul className="space-y-2">
                  {service.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2 text-sm text-[#C9C5D8] leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#D4FF58] shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing — packages list deliverables and invite a quote.
          TODO (Mahin): add your starting prices here when ready. */}
      <section
        id="pricing"
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#141221]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.pricing.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.pricing.title}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#A49FB8]">
              {t.pricing.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {t.pricing.packages.map((pkg, idx) => (
              <motion.article
                key={pkg.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6 flex flex-col hover:border-[#D4FF58]/40 transition-colors"
              >
                <h3 className="font-display text-xl font-bold text-white">
                  {pkg.name}
                </h3>
                <p className="text-sm text-[#9D70FF] font-medium mt-1 mb-4">
                  {pkg.tagline}
                </p>
                <ul className="space-y-2 mb-6">
                  {pkg.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-[#C9C5D8] leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[#D4FF58] shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className="mt-auto min-h-11 px-5 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-95 transition"
                >
                  <span>{t.pricing.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </motion.article>
            ))}
          </div>

          <p className="text-center text-sm text-[#A49FB8] mt-8">
            {t.pricing.note}
          </p>
        </div>
      </section>

      {/* Testimonials (hidden until a real quote exists) */}
      {SHOW_TESTIMONIALS && TESTIMONIALS.length > 0 && (
        <section
          id="testimonials"
          className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
                {t.testimonials.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {t.testimonials.title}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.name}
                  className="rounded-2xl bg-[#1E1B30] border border-white/10 p-6"
                >
                  <p className="text-sm text-[#E5E2F0] leading-relaxed">
                    “{item.quote}”
                  </p>
                  <footer className="mt-4 text-xs text-[#A49FB8]">
                    <span className="font-bold text-white">{item.name}</span>
                    {' · '}
                    {item.role}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
