import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Aperture,
  ArrowRight,
  ChevronDown,
  Clapperboard,
  Film,
  Image as ImageIcon,
  Layers,
  Scissors,
  Sliders,
  Smartphone,
  User,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { assetUrl } from '../lib/assets';
import {
  BOX_ABOUT_IMAGE,
  BOX_SKILLS_IMAGE,
  DEFAULT_PROFILE,
  DEFAULT_SKILLS,
  PROFILE_PORTRAIT_IMAGE,
} from '../lib/defaults';
import type { Profile, Skill } from '../types/portfolio';

type BoxKey = 'about' | 'skills';

interface ShowcaseBoxesProps {
  profile: Profile;
  skills: Skill[];
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Scissors,
  Layers,
  Sliders,
  Volume2,
  Film,
  Wand2,
  Smartphone,
  Clapperboard,
  Aperture,
  Image: ImageIcon,
};

export function ShowcaseBoxes({ profile, skills }: ShowcaseBoxesProps) {
  const { lang, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  // About and Skills are expanded by default and toggle independently.
  const [openBoxes, setOpenBoxes] = useState<Record<BoxKey, boolean>>({
    about: true,
    skills: true,
  });
  const [photoError, setPhotoError] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);

  // Sync navbar anchor clicks (#about, #skills) directly to opening the matching box
  useEffect(() => {
    const openTarget = (target: string) => {
      if (target === 'about' || target === 'skills') {
        setOpenBoxes((prev) => ({ ...prev, [target]: true }));
      }
    };
    const syncFromHash = () => openTarget(window.location.hash.replace('#', ''));
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute('href')?.replace('#', '') ?? '';
      openTarget(href);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    document.addEventListener('click', onAnchorClick);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      document.removeEventListener('click', onAnchorClick);
    };
  }, []);

  const resolvedPhotoUrl =
    !profile.profilePhotoUrl ||
    profile.profilePhotoUrl.includes('mahin_profile_portrait_1796906874709.jpg')
      ? PROFILE_PORTRAIT_IMAGE
      : assetUrl(profile.profilePhotoUrl);

  useEffect(() => {
    setPhotoError(false);
  }, [resolvedPhotoUrl]);

  const bioText = lang === 'bn' ? profile.bioBn || profile.bioEn : profile.bioEn;
  const philosophyText =
    lang === 'bn'
      ? profile.philosophyBn || profile.philosophyEn
      : profile.philosophyEn;

  const publishedSkills = skills.filter((s) => s.published);
  const disciplines = publishedSkills.filter((s) => s.type === 'skill');
  const softwareList = publishedSkills.filter((s) => s.type === 'software');

  const boxes: {
    id: BoxKey;
    label: string;
    image: string;
    glowClass: string;
  }[] = [
    {
      id: 'about',
      label: t.boxes.aboutName,
      image: BOX_ABOUT_IMAGE,
      glowClass: 'from-[#38BDF8]/25 via-[#9D70FF]/15 to-transparent',
    },
    {
      id: 'skills',
      label: t.boxes.skillsName,
      image: BOX_SKILLS_IMAGE,
      glowClass: 'from-[#9D70FF]/25 via-[#D4FF58]/15 to-transparent',
    },
  ];

  const handleToggleBox = (id: BoxKey) => {
    setOpenBoxes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Bengali fallbacks for records that do not carry BN fields yet
  // (e.g. Firestore skills saved before BN text existed).
  const bnSkillFallback = new Map(
    DEFAULT_SKILLS.map((s) => [
      s.id,
      { nameBn: s.nameBn, levelBn: s.levelBn, descriptionBn: s.descriptionBn },
    ]),
  );
  const skillText = (item: Skill) => {
    const fb = bnSkillFallback.get(item.id);
    if (lang === 'bn') {
      return {
        title: item.nameBn || fb?.nameBn || item.name,
        level: item.levelBn || fb?.levelBn || item.level,
        description: item.descriptionBn || fb?.descriptionBn || item.description,
      };
    }
    return { title: item.name, level: item.level, description: item.description };
  };

  const experienceText =
    lang === 'bn'
      ? profile.experienceLevelBn ||
        (profile.experienceLevel === DEFAULT_PROFILE.experienceLevel
          ? DEFAULT_PROFILE.experienceLevelBn
          : profile.experienceLevel)
      : profile.experienceLevel;

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10 bg-[#141221]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
            {t.boxes.kicker}
          </p>
          <h2
            style={{ textWrap: 'balance' }}
            className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight"
          >
            {t.boxes.title}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#A49FB8]">
            {t.boxes.subtitle}
          </p>
        </div>

        <div className="space-y-6 max-w-5xl mx-auto pt-4">
          {boxes.map((box) => {
            const isOpen = openBoxes[box.id];
            return (
              <div key={box.id} id={box.id} className="scroll-mt-24">
                <button
                  type="button"
                  onClick={() => handleToggleBox(box.id)}
                  aria-expanded={isOpen}
                  aria-controls={`${box.id}-panel`}
                  className={`group relative w-full min-h-11 rounded-2xl border px-5 py-3 flex items-center justify-between gap-4 cursor-pointer overflow-visible transition-colors ${
                    isOpen
                      ? 'border-[#D4FF58] bg-[#231F3A] shadow-[0_16px_38px_rgba(212,255,88,0.14)]'
                      : 'border-white/12 bg-[#1E1B30] hover:border-[#9D70FF]/70 hover:bg-[#221E36]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
                  >
                    <div
                      className={`absolute inset-y-0 left-0 w-64 bg-radial ${box.glowClass} blur-2xl opacity-80`}
                    />
                  </div>
                  <span className="relative z-10 flex items-center gap-4 min-w-0">
                    <img
                      src={box.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="h-16 sm:h-20 w-auto object-contain select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] shrink-0"
                    />
                    <span className="text-left min-w-0">
                      <span className="block text-xs font-semibold text-[#D4FF58] mb-0.5">
                        {t.boxes.kicker}
                      </span>
                      <span className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight block">
                        {box.label}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`relative z-10 min-h-11 px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition ${
                      isOpen
                        ? 'bg-[#D4FF58] text-[#171525]'
                        : 'bg-white/5 text-[#C9C5D8] group-hover:bg-[#D4FF58] group-hover:text-[#171525]'
                    }`}
                  >
                    <span>{isOpen ? t.boxes.packBack : t.boxes.tapToOpen}</span>
                    {isOpen ? (
                      <X className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key={`${box.id}-panel`}
                      id={`${box.id}-panel`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, height: 0, y: -10 }
                      }
                      animate={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 1, height: 'auto', y: 0 }
                      }
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, height: 0, y: -10 }
                      }
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 rounded-2xl border border-white/15 bg-[#1B182C] shadow-2xl overflow-hidden">
                        {box.id === 'about' ? (
                          <div className="p-5 sm:p-8 bg-[#F5F3F7] text-[#171525]">
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
                            <div className="lg:col-span-5">
                              <div className="relative h-full min-h-[280px] max-h-[420px] aspect-[4/5] sm:aspect-auto rounded-2xl overflow-hidden bg-gradient-to-br from-[#2A2545] via-[#1E1B30] to-[#171525] border border-[#171525]/10 shadow-lg">
                                {!photoError && resolvedPhotoUrl ? (
                                  <img
                                    src={resolvedPhotoUrl}
                                    alt={`${profile.name} — ${profile.title}`}
                                    referrerPolicy="no-referrer"
                                    loading="eager"
                                    fetchPriority="high"
                                    onLoad={() => setPhotoLoaded(true)}
                                    onError={() => setPhotoError(true)}
                                    className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
                                      photoLoaded ? 'opacity-100' : 'opacity-0'
                                    }`}
                                  />
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-white">
                                    <User className="w-12 h-12 text-[#D4FF58] mb-3" />
                                    <span className="font-display text-2xl font-bold">
                                      {profile.name}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-[#6E42D9] mb-2">
                                  {t.about.kicker}
                                </p>
                                <h3
                                  style={{ textWrap: 'balance' }}
                                  className="font-display text-2xl sm:text-3xl font-extrabold text-[#171525] tracking-tight leading-[1.12] mb-3.5"
                                >
                                  {t.about.headline}
                                </h3>
                                <p className="text-sm sm:text-base text-[#36324A] leading-relaxed">
                                  {bioText}
                                </p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#171525]/12">
                                <div>
                                  <p className="text-xs font-bold text-[#6E42D9] mb-1">
                                    {t.about.experienceLabel}
                                  </p>
                                  <p className="text-sm font-semibold text-[#171525]">
                                    {experienceText}
                                  </p>
                                </div>
                                {philosophyText && (
                                  <div>
                                    <p className="text-xs font-bold text-[#6E42D9] mb-1">
                                      {t.about.philosophyLabel}
                                    </p>
                                    <p className="text-sm text-[#36324A] leading-relaxed">
                                      {philosophyText}
                                    </p>
                                  </div>
                                )}
                              </div>

                              <div>
                                <a
                                  href="#contact"
                                  className="inline-flex items-center gap-2.5 h-11 px-6 rounded-lg bg-[#171525] text-[#D4FF58] font-bold text-sm hover:bg-[#242038] transition-colors whitespace-nowrap"
                                >
                                  <span>{t.about.cta}</span>
                                  <ArrowRight className="w-4 h-4" />
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                        ) : (
                          <div className="p-5 sm:p-8 space-y-8">
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-1.5">
                              {t.skills.kicker}
                            </p>
                            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                              {t.skills.title}
                            </h3>
                            <p className="mt-1.5 text-sm sm:text-base text-[#A49FB8]">
                              {t.skills.subtitle}
                            </p>
                          </div>

                          <div>
                            <h4 className="font-display text-base font-bold text-white mb-4">
                              {t.skills.disciplines}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {disciplines.map((item) => {
                                const Icon = ICON_MAP[item.iconName || 'Film'] || Film;
                                const { title, level, description } = skillText(item);
                                return (
                                  <div
                                    key={item.id}
                                    className="rounded-xl bg-[#1E1B30] border border-white/10 p-4 hover:border-[#9D70FF]/50 transition-colors"
                                  >
                                    <div className="flex items-center justify-between mb-2.5">
                                      <Icon className="w-5 h-5 text-[#D4FF58]" />
                                      {level && (
                                        <span className="text-xs text-[#9D70FF] font-medium">
                                          {level}
                                        </span>
                                      )}
                                    </div>
                                    <h5 className="font-display text-base font-bold text-white mb-1">
                                      {title}
                                    </h5>
                                    {description && (
                                      <p className="text-xs text-[#A49FB8] leading-relaxed">
                                        {description}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-display text-base font-bold text-white mb-4">
                              {t.skills.software}
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {softwareList.map((sw) => {
                                const Icon =
                                  ICON_MAP[sw.iconName || 'Clapperboard'] ||
                                  Clapperboard;
                                const { title, level, description } = skillText(sw);
                                return (
                                  <div
                                    key={sw.id}
                                    className="rounded-xl bg-[#141221] border border-white/10 p-4 flex flex-col justify-between gap-2.5 hover:border-[#D4FF58]/40 transition-colors"
                                  >
                                    <div>
                                      <div className="flex items-center justify-between mb-2.5">
                                        <Icon className="w-5 h-5 text-[#9D70FF]" />
                                      </div>
                                      <h5 className="font-display text-base font-bold text-white">
                                        {title}
                                      </h5>
                                      {level && (
                                        <p className="text-xs text-[#D4FF58] mt-1 font-medium">
                                          {level}
                                        </p>
                                      )}
                                    </div>
                                    {description && (
                                      <p className="text-xs text-[#A49FB8] leading-relaxed">
                                        {description}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
