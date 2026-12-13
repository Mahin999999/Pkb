import { useState } from 'react';
import { motion } from 'motion/react';
import { Clock3, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { MOTION_GRAPHICS_IMAGE } from '../lib/defaults';
import { AMLA_YOUTUBE_VIDEO_ID } from '../lib/siteConfig';

/**
 * Motion Graphics sample card. When AMLA_YOUTUBE_VIDEO_ID is filled in
 * (src/lib/siteConfig.ts), the card embeds the YouTube video with a
 * single play control. Until then it shows the poster with a
 * "coming soon" state so the section never looks broken.
 */
export function MotionGraphicsSample() {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const hasVideo = AMLA_YOUTUBE_VIDEO_ID.trim().length > 0;

  return (
    <section
      id="motion"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.motionSample.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {t.motionSample.title}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#A49FB8] max-w-md">
            {t.motionSample.subtitle}
          </p>
        </div>

        <motion.article
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-[#1E1B30] border border-white/10 overflow-hidden p-4 sm:p-6 hover:border-[#D4FF58]/40 transition-colors"
        >
          <div className="lg:col-span-7 relative aspect-video w-full rounded-xl bg-[#12101E] overflow-hidden">
            {hasVideo && playing ? (
              <iframe
                src={`https://www.youtube.com/embed/${AMLA_YOUTUBE_VIDEO_ID.trim()}?autoplay=1&rel=0`}
                title={t.motionSample.cardTitle}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <>
                <img
                  src={MOTION_GRAPHICS_IMAGE}
                  alt={t.motionSample.cardTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                {hasVideo ? (
                  <button
                    type="button"
                    onClick={() => setPlaying(true)}
                    aria-label={t.motionSample.playLabel}
                    className="absolute inset-0 flex items-center justify-center cursor-pointer group"
                  >
                    <span className="w-16 h-16 rounded-full bg-[#D4FF58] text-[#171525] flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-110">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </span>
                  </button>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <span className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#171525]/85 border border-[#D4FF58]/50 text-[#D4FF58] text-sm font-bold">
                      <Clock3 className="w-4 h-4" />
                      <span>{t.motionSample.comingSoon}</span>
                    </span>
                    <p className="text-xs sm:text-sm text-[#E5E2F0] max-w-sm">
                      {t.motionSample.comingSoonBody}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center gap-5 px-2 sm:px-4 py-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A49FB8]">
              <span className="text-[#D4FF58] font-semibold">
                {t.motionSample.cardTag}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {t.motionSample.duration}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {t.motionSample.cardTitle}
            </h3>
            <p className="text-sm sm:text-base text-[#C9C5D8] leading-relaxed">
              {t.motionSample.description}
            </p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
