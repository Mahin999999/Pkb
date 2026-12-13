import { DEFAULT_PROJECTS } from './defaults';
import type { Language, Project } from '../types/portfolio';

/**
 * Localized display text for a project. Firestore records may not carry
 * Bengali fields yet, so fall back to the matching DEFAULT_PROJECTS
 * entry (same id) before falling back to the English text.
 */
export function localizedProject(project: Project, lang: Language) {
  const fallback = DEFAULT_PROJECTS.find((p) => p.id === project.id);
  if (lang === 'bn') {
    return {
      title: project.titleBn || fallback?.titleBn || project.title,
      description:
        project.descriptionBn || fallback?.descriptionBn || project.description,
    };
  }
  return { title: project.title, description: project.description };
}

/** Map a stored category value to its localized label. */
export function categoryLabel(
  category: string | undefined,
  t: {
    works: {
      youtube: string;
      reels: string;
      cinematic: string;
      motion: string;
      commercial: string;
    };
  },
): string {
  switch (category) {
    case 'YouTube Videos':
      return t.works.youtube;
    case 'Reels & Shorts':
      return t.works.reels;
    case 'Cinematic Videos':
      return t.works.cinematic;
    case 'Motion Graphics':
      return t.works.motion;
    case 'Commercial Videos':
      return t.works.commercial;
    default:
      return category ?? '';
  }
}
