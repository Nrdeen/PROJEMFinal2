import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Breed, Category, Listing } from '../types/marketplace';
import type { DirectoryFilters } from '../lib/listing-search';
import { useI18n, type Language } from '../lib/i18n';
import { useSiteCustomization } from '../lib/site-customization-context';
import {
  trBreedName,
  trBreedOrigin,
  trCategoryDesc,
  trCategoryName,
} from '../lib/bilingual';
import {
  SAUDI_CATEGORY_TREE,
  getSaudiCategoryText,
} from '../lib/saudi-categories';

export interface HomeCategoriesSectionProps {
  categories: Category[];
  breeds?: Breed[];
  publishedListings: Listing[];
  onFilterListings: (patch: Partial<DirectoryFilters>) => void;
  onBrowseAll: () => void;
}

export type MedallionEmblemKind =
  | 'sheep'
  | 'goat'
  | 'camel'
  | 'cattle'
  | 'slaughter'
  | 'breeding'
  | 'show'
  | 'rams'
  | 'naimi'
  | 'najdi'
  | 'harri'
  | 'ardhi'
  | 'sawakni';

export type CategoryShowcaseTab = 'featured' | 'breeds' | 'purpose';

const SHOWCASE_ARCH_IMAGES: Record<MedallionEmblemKind, string> = {
  sheep: '/assets/categories/showcase-sheep.png?v=3',
  harri: '/assets/categories/showcase-sheep.png?v=3',
  sawakni: '/assets/categories/showcase-sheep.png?v=3',
  slaughter: '/assets/categories/showcase-sheep.png?v=3',
  breeding: '/assets/categories/showcase-sheep.png?v=3',
  show: '/assets/categories/showcase-rams.png?v=3',
  rams: '/assets/categories/showcase-rams.png?v=3',
  naimi: '/assets/categories/showcase-rams.png?v=3',
  najdi: '/assets/categories/showcase-rams.png?v=3',
  goat: '/assets/categories/showcase-goat.png?v=3',
  ardhi: '/assets/categories/showcase-goat.png?v=3',
  camel: '/assets/categories/showcase-camel.png?v=3',
  cattle: '/assets/categories/showcase-cattle.png?v=3',
};

export function formatArabicListingCount(count: number, lang: Language = 'ar'): string {
  if (lang === 'en') {
    if (count <= 0) return 'Browse';
    if (count === 1) return '1 listing';
    return `${count.toLocaleString('en-US')} listings`;
  }
  if (count <= 0) return 'استكشف القسم';
  if (count === 1) return 'إعلان واحد';
  if (count === 2) return 'إعلانان';
  if (count >= 3 && count <= 10) return `${count.toLocaleString('en-US')} إعلانات`;
  return `${count.toLocaleString('en-US')} إعلان`;
}

export function MedallionLivestockIcon({
  kind,
  className = 'w-12 h-12 sm:w-14 sm:h-14',
}: {
  kind: MedallionEmblemKind;
  className?: string;
}) {
  const svgProps = {
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  if (kind === 'camel') {
    const bodyPath =
      'M 14.5 32 C 13.5 26.8, 15.8 22.8, 19.5 22.2 C 22 21.8, 23.8 13.8, 29 13.8 C 34 13.8, 35.5 22, 40 23.6 C 43 25.6, 45 25.8, 47 20.8 C 48 17.8, 49 13.8, 52 13.2 C 55 12.8, 57.5 14.8, 57 17.4 C 56.5 19.2, 54 19.8, 51.5 19.5 C 50 24.5, 47.4 32, 41.8 34.8 C 38.8 36.2, 33.2 36.8, 28 36.2 C 23.5 35.8, 18.8 36.2, 16.2 34.8 C 15.2 34.2, 14.8 33.2, 14.5 32 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.16" stroke="none" />
        <path d={bodyPath} />
        <path d="M 24.8 18.5 C 27.2 16, 30.4 16, 33 18.5" stroke="var(--color-gold)" strokeWidth="1.8" />
        <path d="M 50 14 L 48.2 11.2" />
        <path d="M 14.5 28 C 11.5 30, 11 35, 11.8 39" />
        <path d="M 21 35.8 L 22 43.8 L 21 50.5" opacity="0.6" />
        <path d="M 36.8 35.8 L 35.8 43.8 L 36.8 50.5" opacity="0.6" />
        <path d="M 17.2 35.2 L 16.2 43.8 L 17.2 51.5 H 19.2" />
        <path d="M 39.8 34.8 L 40.8 43.8 L 40.2 51.5 H 42.2" />
        <circle cx="53" cy="15.6" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'cattle') {
    const bodyPath =
      'M 13.5 35.5 C 12 33, 12 24, 15.2 21.5 C 17.8 20, 22.8 20, 29 20 L 39.2 20 C 42.2 20, 44.2 17.5, 46.8 16.5 C 49.8 15.5, 53.2 17, 54.8 20 C 55.8 22, 55 24.6, 52.6 25.6 C 50.2 26.2, 47.8 25.8, 46.2 25 C 45.2 29.6, 43.6 34.6, 40 36.6 C 35.5 38, 21.8 38, 16.2 37 C 14.8 36.6, 14 36.2, 13.5 35.5 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.16" stroke="none" />
        <path d={bodyPath} />
        <path
          d="M 47.2 16.5 C 46 12.2, 43 10.8, 40.4 11.8 M 49.8 16.2 C 51.2 12.6, 54 11.6, 55.5 12.8"
          stroke="var(--color-gold)"
          strokeWidth="1.9"
        />
        <path d="M 45.6 19 C 43.2 19, 41.8 20.5, 43 22" />
        <path d="M 13.2 24 C 10.2 26, 9.8 33, 10.8 39.5" />
        <path d="M 10.8 39.5 L 9.4 42.4 L 12.2 42.4 Z" fill="currentColor" stroke="none" />
        <path d="M 21.5 37.2 V 50.5" opacity="0.6" />
        <path d="M 35.5 37.2 V 50.5" opacity="0.6" />
        <path d="M 16.8 36.8 V 51.5 H 18.8" />
        <path d="M 39.2 36.5 V 51.5 H 41.2" />
        <circle cx="50.8" cy="19.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'naimi') {
    const fleeceFill =
      'M 17.8 38.5 C 13.8 38, 12.2 33.5, 13.8 29.5 C 13.2 25, 16.2 21.5, 20.8 21.5 C 23.2 18.5, 28.8 18.5, 31.8 21 C 35.2 18.5, 40.5 19.5, 42.5 23.5 L 42 35.5 C 40 38.5, 36 39.5, 32 39 C 27.5 40, 22 39.5, 17.8 38.5 Z';
    const headPath =
      'M 41.5 22.8 C 43 19.2, 47 18.5, 50.5 20.5 C 53.5 22, 55 24.5, 54.2 26.8 C 53.5 28.8, 50.5 29.2, 47.5 28.2 C 44.5 28.8, 42 27.2, 41.5 22.8 Z';
    return (
      <svg {...svgProps}>
        <path d={fleeceFill} fill="currentColor" fillOpacity="0.14" stroke="none" />
        <path d={headPath} fill="var(--color-gold)" fillOpacity="0.28" stroke="none" />
        <path d="M 41.8 22.5 C 39.8 19.2, 35 18.5, 32 21 C 29 18.5, 23.5 18.5, 21 21.5 C 16.5 21.5, 13.5 25, 14 29.5 C 12.5 33.5, 14 38, 18 38.5 C 22 39.5, 27.5 40, 32 39 C 36 39.5, 40.2 38.2, 42 35.5 C 43.2 33.5, 43.6 31, 43.2 28.5" />
        <path d="M 14.2 28.8 C 10.2 29.2, 9.2 34, 11.2 37.5 C 12.8 39.2, 15.2 38.4, 15.8 36.2" stroke="var(--color-gold)" strokeWidth="1.95" />
        <path d={headPath} />
        <path d="M 45.2 19.5 C 44.2 16.5, 40.8 16, 39.4 18.6" stroke="var(--color-gold)" strokeWidth="1.9" />
        <path d="M 24.5 39.2 V 50" opacity="0.6" />
        <path d="M 35 39 V 50" opacity="0.6" />
        <path d="M 19.5 38.8 L 18.5 51.2" />
        <path d="M 39.5 37.5 L 40.5 51.2" />
        <circle cx="50" cy="23.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'najdi') {
    const bodyPath =
      'M 15.5 34.5 C 13.5 32.8, 13.2 27.5, 15.2 23.5 C 16.8 21, 21.5 20.5, 27.5 20.5 L 38 20.5 C 40.5 18.5, 43 16, 46 15.5 C 49.5 15, 53 17.5, 54.5 21.5 C 55 23.5, 53.5 25, 51 24.5 C 48.5 24, 46.5 23, 44.5 24 C 44 28, 42.5 32.5, 39.5 34.5 C 34 36, 21 36, 15.5 34.5 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.24" stroke="none" />
        <path d={bodyPath} />
        <path d="M 47.5 16.6 C 50.5 17.3, 52.5 19.2, 53.5 21.8" stroke="var(--color-gold)" strokeWidth="2.1" />
        <path d="M 45.2 19 C 43 21.5, 42.2 26, 43.2 29.2" />
        <path d="M 14.2 25.5 C 12 28.5, 11.5 35, 12.5 41.2" />
        <path d="M 22 35.5 V 50.8" opacity="0.6" />
        <path d="M 35 35.5 V 50.8" opacity="0.6" />
        <path d="M 17.5 35 L 16 51.8" />
        <path d="M 38.8 34.5 L 40.2 51.8" />
        <circle cx="49.5" cy="19.6" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'harri' || kind === 'sawakni' || kind === 'slaughter' || kind === 'breeding' || kind === 'show') {
    const fleeceFill =
      'M 17.5 39 C 13.5 38.5, 12 34, 13.5 30 C 12.5 26, 15.5 22, 20 22 C 22.5 19, 28 19, 31 21.5 C 34.5 19, 39.5 20, 41.5 24 L 41.5 36 C 39.5 39, 35.5 39.8, 31.5 39.2 C 27.5 40.2, 22 39.8, 17.5 39 Z';
    const headPath =
      'M 41 24 C 42.5 20.5, 46.5 19.5, 50 21 C 53 22.2, 54.5 24.5, 53.8 26.8 C 53 28.5, 50 29, 47 28 C 44 28.5, 41.5 27, 41 24 Z';
    return (
      <svg {...svgProps}>
        <path d={fleeceFill} fill="currentColor" fillOpacity="0.12" stroke="none" />
        <path d={headPath} fill="currentColor" fillOpacity="0.12" stroke="none" />
        <path d="M 41.2 23.6 C 39 20, 34.2 19, 31 21.5 C 28 19, 22.5 19, 20 22 C 15.5 22, 12.5 26, 13.5 30 C 12 34, 13.5 38.5, 17.5 39 C 22 39.8, 27.5 40.2, 31.5 39.2 C 35.5 39.8, 39.5 39, 41.5 36 C 42.8 34, 43.2 31.2, 42.6 28.6" />
        <path d={headPath} />
        <path d="M 43.6 22.5 L 39.5 19.8 L 42 24.4" stroke="var(--color-gold)" strokeWidth="1.85" />
        <path d="M 13.2 31 C 11 32.5, 11 35.8, 13 37" />
        <path d="M 24 39.4 V 50" opacity="0.6" />
        <path d="M 34.8 39.2 V 50" opacity="0.6" />
        <path d="M 19.2 39 L 18.2 51" />
        <path d="M 38.8 38 L 39.8 51" />
        <circle cx="49.2" cy="24.2" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'goat' || kind === 'ardhi') {
    const bodyPath =
      'M 15.5 34.5 C 14 32, 14 25.5, 16 23 C 18 21.5, 22.5 21.5, 28 22 L 37.5 22 C 40 20, 42.5 16.5, 44.5 14 C 46.5 12, 50 12.5, 53 15 C 55 16.5, 55 19, 53 20 C 50.5 20.8, 48.2 20.2, 46.8 19.5 C 45.8 24.5, 44 31.5, 40.5 35 C 35.5 36.5, 22 36.5, 17 35.5 C 16 35.2, 15.7 35, 15.5 34.5 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.16" stroke="none" />
        <path d={bodyPath} />
        <path d="M 45.8 13 C 42.8 8.8, 37 8.5, 33.5 11.2 M 47.8 13 C 46 9.6, 42.5 8.5, 39 9.5" stroke="var(--color-gold)" strokeWidth="1.95" />
        <path d="M 45.5 17 C 43 20.5, 42.2 26, 43.8 29 C 45 28.5, 46.2 24.5, 46 20" fill="var(--color-gold)" fillOpacity="0.24" />
        <path d="M 51.2 20.2 L 49.5 24.5 L 47.8 20.8" />
        <path d="M 15.5 24 C 13 21.5, 12 19, 13.5 17" />
        <path d="M 21.5 35.8 L 22 50" opacity="0.6" />
        <path d="M 35 35.8 L 34.8 50" opacity="0.6" />
        <path d="M 17.5 35 L 16.8 51.2" />
        <path d="M 38.8 35 L 39.8 51.2" />
        <circle cx="50.2" cy="15.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'rams') {
    const bodyPath =
      'M 15.5 37.5 C 12.5 35.5, 12 29.8, 14.2 25.5 C 16.2 22, 21.5 21, 27.5 21.5 L 39 21.5 C 41.5 21.5, 43.5 24, 44 28 C 44.5 32.8, 42 37, 38 38.5 C 32 39.5, 21 39, 15.5 37.5 Z';
    const headPath =
      'M 41 21.8 C 43 17.8, 47.5 16.8, 51.5 18.8 C 54.5 20.2, 56 23.2, 55 25.5 C 54 27.5, 51 28, 48 26.8 C 45 26.5, 42.5 25, 41 21.8 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.16" stroke="none" />
        <path d={headPath} fill="currentColor" fillOpacity="0.16" stroke="none" />
        <path d="M 41.2 21.6 C 40 21.5, 39.2 21.5, 39 21.5 L 27.5 21.5 C 21.5 21, 16.2 22, 14.2 25.5 C 12 29.8, 12.5 35.5, 15.5 37.5 C 21 39, 32 39.5, 38 38.5 C 42 37, 44.5 32.8, 44 28 C 43.8 26.8, 43.5 25.6, 43 24.6" />
        <path d={headPath} />
        <path d="M 47 18.2 C 47.5 13.2, 42.8 11.2, 39.2 13.8 C 36.6 15.8, 37.2 20.5, 40.4 21.5 C 42.6 22, 44.2 20.5, 43.4 18.8" stroke="var(--color-gold)" strokeWidth="2.3" />
        <path d="M 13.8 28.2 C 11.2 29.8, 11 33.5, 13 35.5" />
        <path d="M 23.5 38.8 V 50.2" opacity="0.6" />
        <path d="M 35 38.8 V 50.2" opacity="0.6" />
        <path d="M 18 38.2 L 16.8 51.2" />
        <path d="M 39.2 37.8 L 40.8 51.2" />
        <circle cx="50.5" cy="21.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  const sheepWoolFill =
    'M 17.5 38.5 C 13.5 38, 12 34, 13.5 30 C 12 26.5, 14.5 22, 19 21.5 C 21.5 18.2, 27.5 18, 30.5 20.8 C 33.8 18, 39.5 19, 41.5 23 L 41.5 35.8 C 39.5 38.8, 35.5 39.8, 31.5 39 C 27 40, 21.5 39.8, 17.5 38.5 Z';
  const sheepHeadPath =
    'M 41 23 C 42.5 19.5, 46.5 18.5, 50 20.4 C 53 21.8, 54.5 24.2, 53.8 26.5 C 53 28.5, 50 29, 47 28.2 C 44 28.8, 41.5 27.2, 41 23 Z';
  return (
    <svg {...svgProps}>
      <path d={sheepWoolFill} fill="currentColor" fillOpacity="0.15" stroke="none" />
      <path d={sheepHeadPath} fill="var(--color-gold)" fillOpacity="0.22" stroke="none" />
      <path d="M 41.2 22.8 C 39 19, 33.6 18.2, 30.5 20.8 C 27.5 18, 21.5 18.2, 19 21.5 C 14.5 22, 12 26.5, 13.5 30 C 12 34, 13.5 38, 17.5 38.5 C 21.5 39.8, 27 40, 31.5 39 C 35.5 39.8, 39.5 38.8, 41.5 35.8 C 42.8 33.8, 43.2 31, 42.8 28.5" />
      <path d={sheepHeadPath} />
      <path d="M 44 23.2 C 41.5 24.2, 40.8 27, 42.2 28.8" />
      <path d="M 13 30.2 C 10.5 31.8, 10.5 35.2, 12.5 36.8" />
      <path d="M 24 39.2 V 50" opacity="0.6" />
      <path d="M 34.8 39 V 50" opacity="0.6" />
      <path d="M 19.2 38.8 L 18.2 51" />
      <path d="M 39.2 37.8 L 40.2 51" />
      <circle cx="49.5" cy="23.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ShowcaseArchVisual({
  kind,
  alt,
  className,
}: {
  kind: MedallionEmblemKind;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = SHOWCASE_ARCH_IMAGES[kind] || SHOWCASE_ARCH_IMAGES.sheep;

  if (failed) {
    return (
      <div className={`${className} flex items-center justify-center`}>
        <MedallionLivestockIcon
          kind={kind}
          className="w-24 h-24 text-[var(--color-green)] dark:text-[var(--color-ink)]"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain select-none`}
    />
  );
}

export function getEmblemKindForCategory(category: Category): MedallionEmblemKind {
  const id = category.id;
  const name = category.name.trim();
  if (id === 'cat_breeding' || category.slug === 'breeding-rams' || name.includes('فحول')) {
    return 'rams';
  }
  if (id === 'sub_slaughter' || name.includes('ذبائح')) return 'slaughter';
  if (id === 'sub_breeding' || name.includes('تربية')) return 'breeding';
  if (id === 'sub_show' || name.includes('عرض')) return 'show';
  if (name.includes('إبل') || name.includes('ابل') || name.includes('جمل')) return 'camel';
  if (name.includes('ماعز') || name.includes('تيس') || name.includes('عارضي')) return 'goat';
  if (name.includes('بقر') || name.includes('أبقار') || name.includes('عجل')) return 'cattle';
  return 'sheep';
}

export function getEmblemKindForBreed(breed: Breed): MedallionEmblemKind {
  const slug = breed.slug.toLowerCase();
  const name = breed.name.trim();
  if (breed.id === 'brd_naimi' || slug === 'naimi' || name.includes('نعيمي')) return 'naimi';
  if (breed.id === 'brd_najdi' || slug === 'najdi' || name.includes('نجدي')) return 'najdi';
  if (breed.id === 'brd_harri' || slug === 'harri' || name.includes('حري')) return 'harri';
  if (breed.id === 'brd_ardhi' || slug === 'ardhi' || name.includes('عارضي')) return 'ardhi';
  if (breed.id === 'brd_sawakni' || slug === 'sawakni' || name.includes('سواكني')) return 'sawakni';
  return 'sheep';
}

function getMainCategorySubtitle(
  category: Category,
  childNames: string[],
  lang: Language
): string {
  const isEn = lang === 'en';
  if (category.description?.trim()) return trCategoryDesc(category.description.trim(), lang);
  const name = category.name.trim();
  if (name.includes('فحول') || category.id === 'cat_breeding') {
    return isEn ? 'Pedigree rams & breeding sires' : 'فحول صنف وسلالات للإنتاج';
  }
  if (name.includes('أغنام') || name.includes('ضأن')) {
    return childNames.length > 0
      ? isEn
        ? `Naimi · Najdi · Harri · ${childNames[0]}`
        : `نعيمي · نجدي · حري · ${childNames[0]}`
      : isEn
      ? 'Naimi · Najdi · Harri · Sawakni'
      : 'نعيمي · نجدي · حري · سواكني';
  }
  if (name.includes('ماعز')) {
    return isEn ? 'Ardhi · Shami · Productive herds' : 'عارضي · شامي · سلالات منتجة';
  }
  if (childNames.length > 0) {
    return childNames.join(' · ');
  }
  return isEn ? 'Updated listings from breeders' : 'إعلانات محدثة من المربين';
}

function getBreedShortSubtitle(breed: Breed, lang: Language): string {
  const isEn = lang === 'en';
  if (breed.origin?.trim()) return trBreedOrigin(breed.origin.trim(), lang);
  const name = breed.name.trim();
  if (name.includes('نعيمي')) return isEn ? 'Najd & North · Top Demand' : 'نجد والشمال · الأكثر طلباً';
  if (name.includes('نجدي')) return isEn ? 'Central Saudi Heritage' : 'أصالة وسط المملكة';
  if (name.includes('حري')) return isEn ? 'Hijaz & Western Coast' : 'الحجاز والساحل الغربي';
  if (name.includes('عارضي')) return isEn ? 'Authentic Saudi Goat' : 'الماعز السعودي الأصيل';
  if (name.includes('سواكني')) return isEn ? 'Locally Raised for Feasts' : 'مربى محلياً للولائم';
  return isEn ? 'Purebred Line' : 'سلالة أصيلة';
}

export interface CategoryMedallionItem {
  id: string;
  name: string;
  capsuleLabel: string;
  subtitle: string;
  count: number;
  kind: MedallionEmblemKind;
  filterPatch: Partial<DirectoryFilters>;
}

export function HomeCategoriesSection({
  categories,
  breeds = [],
  publishedListings,
  onFilterListings,
  onBrowseAll,
}: HomeCategoriesSectionProps) {
  const { lang, isEn } = useI18n();
  const { config: siteConfig } = useSiteCustomization();
  const [activeTab, setActiveTab] = useState<CategoryShowcaseTab>('featured');
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const mainCategories = useMemo(
    () => categories.filter((c) => c.parentId === null),
    [categories]
  );

  const subCategories = useMemo(
    () => categories.filter((c) => c.parentId !== null),
    [categories]
  );

  const countByMainCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of publishedListings) {
      counts.set(listing.categoryId, (counts.get(listing.categoryId) || 0) + 1);
    }
    return counts;
  }, [publishedListings]);

  const countBySubCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of publishedListings) {
      if (listing.subCategoryId) {
        counts.set(listing.subCategoryId, (counts.get(listing.subCategoryId) || 0) + 1);
      }
    }
    return counts;
  }, [publishedListings]);

  const countByBreed = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of publishedListings) {
      if (listing.breedId) {
        counts.set(listing.breedId, (counts.get(listing.breedId) || 0) + 1);
      }
    }
    return counts;
  }, [publishedListings]);

  const featuredMedallions = useMemo<CategoryMedallionItem[]>(() => {
    return SAUDI_CATEGORY_TREE.map((cat) => {
      const catText = getSaudiCategoryText(cat, lang);
      const shortCapsule =
        cat.id === 'cat_breeding'
          ? isEn
            ? 'Breeding Rams'
            : 'فحول الإنتاج'
          : catText.name;
      return {
        id: cat.id,
        name: catText.name,
        capsuleLabel: shortCapsule,
        subtitle: catText.subtitle,
        count: countByMainCategory.get(cat.categoryId) || 0,
        kind: cat.emblem,
        filterPatch: cat.filterPatch,
      };
    });
  }, [countByMainCategory, lang, isEn]);

  const breedMedallions = useMemo<CategoryMedallionItem[]>(() => {
    return breeds.map((breed) => {
      const label = trBreedName(breed.name, lang);
      return {
        id: breed.id,
        name: label,
        capsuleLabel: label,
        subtitle: getBreedShortSubtitle(breed, lang),
        count: countByBreed.get(breed.id) || 0,
        kind: getEmblemKindForBreed(breed),
        filterPatch: { breedId: breed.id },
      };
    });
  }, [breeds, countByBreed, lang]);

  const purposeMedallions = useMemo<CategoryMedallionItem[]>(() => {
    const ramsMain = mainCategories.filter(
      (c) => c.id === 'cat_breeding' || c.slug === 'breeding-rams'
    );
    const items: CategoryMedallionItem[] = [];

    for (const sub of subCategories) {
      const label = trCategoryName(sub.name, lang);
      items.push({
        id: sub.id,
        name: label,
        capsuleLabel: label,
        subtitle:
          sub.id === 'sub_slaughter'
            ? isEn
              ? 'Ready for slaughter & feasts'
              : 'جاهزة للذبح والولائم'
            : sub.id === 'sub_breeding'
            ? isEn
              ? 'Pregnant & nursing breeding stock'
              : 'دفيع ومتابيع وقطيع إنتاج'
            : sub.id === 'sub_show'
            ? isEn
              ? 'Pedigree show livestock'
              : 'سلالات فاخرة للعرض'
            : trCategoryDesc(sub.description, lang) ||
              (isEn ? 'Quick livestock filter' : 'تصفية سريعة للإعلانات'),
        count: countBySubCategory.get(sub.id) || 0,
        kind: getEmblemKindForCategory(sub),
        filterPatch: {
          categoryId: 'all',
          subCategoryId: sub.id,
        },
      });
    }

    for (const cat of ramsMain) {
      const catMeta = mainCategories.find((m) => m.id === cat.id);
      const label = trCategoryName(cat.name, lang);
      items.push({
        id: `purpose_${cat.id}`,
        name: label,
        capsuleLabel: isEn ? 'Breeding Rams' : 'فحول الإنتاج',
        subtitle:
          getMainCategorySubtitle(catMeta || cat, [], lang) ||
          (isEn ? 'Pedigree breeding rams & sires' : 'فحول منتجة وسلالات أصيلة'),
        count: countByMainCategory.get(cat.id) || 0,
        kind: getEmblemKindForCategory(cat),
        filterPatch: { categoryId: cat.id },
      });
    }

    return items;
  }, [mainCategories, subCategories, countByMainCategory, countBySubCategory, lang, isEn]);

  const visibleMedallions = useMemo(() => {
    if (activeTab === 'breeds' && breedMedallions.length > 0) return breedMedallions;
    if (activeTab === 'purpose' && purposeMedallions.length > 0) return purposeMedallions;
    return featuredMedallions;
  }, [activeTab, breedMedallions, purposeMedallions, featuredMedallions]);

  if (featuredMedallions.length === 0 && breedMedallions.length === 0) {
    return null;
  }

  const availableTabs: Array<{ id: CategoryShowcaseTab; label: string }> = [
    { id: 'featured', label: isEn ? 'All Categories' : 'جميع الفئات' },
    ...(breedMedallions.length > 0
      ? [{ id: 'breeds' as const, label: isEn ? 'Pure Breeds' : 'السلالات الأصيلة' }]
      : []),
    ...(purposeMedallions.length > 0
      ? [{ id: 'purpose' as const, label: isEn ? 'By Purpose' : 'حسب الغرض' }]
      : []),
  ];

  const gridColsClass =
    visibleMedallions.length === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : visibleMedallions.length === 5
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  const hasOddMobileLast = visibleMedallions.length % 2 === 1;

  return (
    <section
      aria-labelledby="home-categories-heading"
      className="relative bg-[var(--color-canvas)] py-7 sm:py-9 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading + Tapered Divider + Tabs */}
        <div className="text-center max-w-3xl mx-auto">
          {!isEn && siteConfig.sections.categories.eyebrowAr && (
            <p className="mb-1 text-[11px] font-extrabold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
              {siteConfig.sections.categories.eyebrowAr}
            </p>
          )}
          <h2
            id="home-categories-heading"
            className="font-display text-xl sm:text-2xl lg:text-[1.9rem] font-extrabold text-[#3D2E20] dark:text-[var(--color-ink)] text-balance tracking-tight"
          >
            {isEn
              ? 'Browse Saudi Livestock Categories'
              : siteConfig.sections.categories.titleAr || 'تصفح الفئات والمواشي السعودية'}
          </h2>
          {!isEn && siteConfig.sections.categories.subtitleAr && (
            <p className="mt-1.5 text-xs sm:text-[13.5px] text-[var(--color-muted)]">
              {siteConfig.sections.categories.subtitleAr}
            </p>
          )}

          {/* Delicate tapered gold divider */}
          <div aria-hidden="true" className="mt-2 flex items-center justify-center gap-2">
            <span className="h-[1.5px] w-14 sm:w-20 bg-gradient-to-l from-[#C79A54]/80 to-transparent" />
            <span className="w-3 h-1 rounded-full bg-[#C79A54]" />
            <span className="h-[1.5px] w-14 sm:w-20 bg-gradient-to-r from-[#C79A54]/80 to-transparent" />
          </div>

          {/* Centered Interactive Tabs */}
          {availableTabs.length > 1 && (
            <div className="mt-3.5 flex justify-center">
              <div
                role="tablist"
                aria-label={isEn ? 'Category display filter' : 'تصنيف عرض الفئات'}
                className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs"
              >
                {availableTabs.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[34px] px-3.5 sm:px-4 py-1 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-green)] ${
                        selected
                          ? 'bg-[var(--color-green)] text-white shadow-xs'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-green)] dark:hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Circular Gold-Rimmed Medallions + Overlapping Espresso-Brown Capsule Buttons */}
        <div className={`mt-6 sm:mt-8 grid ${gridColsClass} gap-x-4 gap-y-6 sm:gap-x-5 sm:gap-y-7 max-w-5xl mx-auto`}>
          {visibleMedallions.map((item, idx) => {
            const isOddLastOnMobile =
              hasOddMobileLast && idx === visibleMedallions.length - 1;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterListings(item.filterPatch)}
                className={`group relative flex flex-col items-center text-center focus:outline-none cursor-pointer ${
                  isOddLastOnMobile ? 'col-span-2 sm:col-span-1 max-sm:max-w-[200px] max-sm:mx-auto max-sm:w-full' : 'w-full'
                }`}
              >
                {/* Gold-Bordered Circular Frame with Clean Transparent Livestock Illustration */}
                <div className="relative w-32 h-32 sm:w-38 sm:h-38 lg:w-42 lg:h-42 rounded-full border-[1.75px] border-[#C79A54] bg-transparent ring-1 ring-inset ring-white/45 dark:ring-white/5 shadow-[0_6px_18px_-10px_rgba(61,46,32,0.18)] overflow-hidden p-2.5 sm:p-3 flex items-center justify-center transition-all duration-200 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03] group-hover:border-[#9A7440] dark:group-hover:border-[#E6C891] group-hover:shadow-[0_12px_24px_-10px_rgba(199,154,84,0.35)]">
                  <ShowcaseArchVisual
                    kind={item.kind}
                    alt={item.name}
                    className="w-full h-full drop-shadow-[0_3px_8px_rgba(61,46,32,0.08)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
                  />
                </div>

                {/* Espresso-Brown & Gold-Rimmed Pill Capsule Overlapping Circle Bottom */}
                <span className="-mt-4 sm:-mt-4.5 relative z-10 inline-flex items-center justify-center min-w-[122px] sm:min-w-[138px] px-4 py-1.5 rounded-full bg-gradient-to-b from-[#3D2E20] to-[#261B12] group-hover:from-[#4E3B29] group-hover:to-[#2F2418] dark:from-[#5F4527] dark:to-[#3D2E20] dark:group-hover:from-[#70522F] dark:group-hover:to-[#4A3826] text-white shadow-[0_8px_16px_-6px_rgba(61,46,32,0.5)] border border-[#C79A54]/80 transition-[transform,box-shadow,background] duration-200 group-hover:shadow-[0_12px_20px_-6px_rgba(61,46,32,0.65)] group-focus-visible:ring-2 group-focus-visible:ring-[#C79A54]">
                  <span className="font-display text-[13.5px] sm:text-[14.5px] font-extrabold whitespace-nowrap">
                    {item.capsuleLabel}
                  </span>
                </span>

                {/* Quiet Unboxed Listing Count */}
                <span className="mt-1.5 text-[11px] font-semibold text-[var(--color-muted)] tabular-nums">
                  {formatArabicListingCount(item.count, lang)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Centered Browse-All Action */}
        <div className="mt-7 sm:mt-8 flex justify-center">
          <button
            type="button"
            onClick={onBrowseAll}
            className="min-h-[40px] px-6 py-2 rounded-full border border-[var(--color-green)]/25 dark:border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-green)] dark:hover:border-[var(--color-gold)] hover:bg-[var(--color-surface-warm)] text-xs sm:text-sm font-bold text-[var(--color-green)] dark:text-[var(--color-ink)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-green)] shadow-2xs"
          >
            <span>{isEn ? 'Browse All Categories' : 'استعراض جميع الفئات'}</span>
            <DirArrow size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
