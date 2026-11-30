import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Flag,
  Heart,
  Info,
  Layers,
  LogIn,
  MapPin,
  Maximize2,
  MessageSquare,
  Navigation,
  Pencil,
  Phone,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  ThumbsUp,
  User as UserIcon,
  UserPlus,
  Weight,
  Zap,
} from 'lucide-react';
import type {
  CommissionEligibility,
  CommissionSettings,
} from '../lib/commission';
import type {
  Breed,
  Category,
  Listing,
  Region,
  SellerProfile,
  User,
} from '../types/marketplace';
import { formatPriceSar, formatRelativeArabicTime, formatStatusLabel } from '../lib/format';
import {
  buildListingSharePayload,
  canUseNativeShare,
  copyTextWithFallback,
  triggerNativeShareWithFallback,
} from '../lib/share';
import { SafeImage } from './SafeImage';
import { Modal } from './Modal';
import { MarkSoldModal } from './MarkSoldModal';
import { ImageLightbox } from './ImageLightbox';
import { ListingCard } from './ListingCard';
import { ListingCommentsSection } from './ListingCommentsSection';
import { isSellerVerified, VerifiedSellerBadge } from './VerifiedSellerBadge';
import { buildSellerContactLinks, resolveListingStatusBadge } from '../lib/marketplace-helpers';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import type { AuthMode } from '../lib/router';

interface ListingDetailViewProps {
  listing: Listing;
  /** null for visitors who are not signed in. */
  currentUser: User | null;
  category?: Category;
  subCategory?: Category;
  breed?: Breed;
  region?: Region;
  seller?: SellerProfile;
  isFavorite: boolean;
  isLiked?: boolean;
  favoriteIds?: string[];
  likedListingIds?: string[];
  onBack: () => void;
  onGoHome?: () => void;
  onToggleFavorite: (listingId: string) => void;
  onToggleLike?: (listingId: string) => void;
  onStartConversation: (listingId: string, initialMessage: string) => Promise<void>;
  onReportListing: (listingId: string, reason: string, details: string) => Promise<void>;
  onOpenSellerProfile: (sellerId: string) => void;
  onNotify?: (message: string) => void;
  comparableListings: Listing[];
  allCategories: Category[];
  allBreeds: Breed[];
  allRegions: Region[];
  allSellers: SellerProfile[];
  onSelectListing: (listing: Listing) => void;
  onEditListing?: (listing: Listing) => void;
  onMarkSold?: (listingId: string) => Promise<void>;
  commissionSettings?: CommissionSettings | null;
  commissionEligibility?: CommissionEligibility | null;
  onRefreshData?: () => Promise<void>;
  commentRefreshSignal?: number;
  targetCommentId?: string | null;
  onRequireAuth?: (mode?: AuthMode) => void;
}

export function ListingDetailView({
  listing,
  currentUser,
  category,
  subCategory,
  breed,
  region,
  seller,
  isFavorite,
  isLiked = false,
  favoriteIds = [],
  likedListingIds = [],
  onBack,
  onGoHome: _onGoHome,
  onToggleFavorite,
  onToggleLike,
  onStartConversation,
  onReportListing,
  onOpenSellerProfile,
  onNotify,
  comparableListings,
  allCategories,
  allBreeds,
  allRegions,
  allSellers,
  onSelectListing,
  onEditListing,
  onMarkSold,
  commissionSettings = null,
  commissionEligibility = null,
  onRefreshData,
  commentRefreshSignal = 0,
  targetCommentId = null,
  onRequireAuth,
}: ListingDetailViewProps) {
  const { lang, isEn } = useI18n();
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const zoomBtnRef = useRef<HTMLButtonElement | null>(null);
  const [messageText, setMessageText] = useState(
    `السلام عليكم، أستفسر عن إعلان: ${listing.title}`
  );
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgSuccess, setMsgSuccess] = useState(false);
  const [msgError, setMsgError] = useState('');

  // Report Modal State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('بيانات غير مطابقة');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [reportError, setReportError] = useState('');
  const [showPhone, setShowPhone] = useState(false);
  const [revealedContact, setRevealedContact] = useState<{
    phone?: string;
    whatsapp?: string;
  } | null>(null);
  const [revealingContact, setRevealingContact] = useState(false);
  const [contactError, setContactError] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [markingSold, setMarkingSold] = useState(false);
  const [markSoldOpen, setMarkSoldOpen] = useState(false);
  const [requestingFeature, setRequestingFeature] = useState(false);

  // Share Listing State
  const [copiedLink, setCopiedLink] = useState(false);
  const [manualShareUrlVisible, setManualShareUrlVisible] = useState(false);
  const [localToast, setLocalToast] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copyPhoneTimerRef = useRef<number | null>(null);
  const localToastTimerRef = useRef<number | null>(null);

  const directMsgRef = useRef<HTMLTextAreaElement | null>(null);
  const galleryTouchRef = useRef<{ x: number; y: number } | null>(null);
  const activeListingIdRef = useRef(listing.id);
  activeListingIdRef.current = listing.id;
  const reportCloseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (copyPhoneTimerRef.current !== null) window.clearTimeout(copyPhoneTimerRef.current);
      if (localToastTimerRef.current !== null) window.clearTimeout(localToastTimerRef.current);
      if (reportCloseTimerRef.current !== null) window.clearTimeout(reportCloseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (reportCloseTimerRef.current !== null) {
      window.clearTimeout(reportCloseTimerRef.current);
      reportCloseTimerRef.current = null;
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    if (copyPhoneTimerRef.current !== null) {
      window.clearTimeout(copyPhoneTimerRef.current);
      copyPhoneTimerRef.current = null;
    }
    if (localToastTimerRef.current !== null) {
      window.clearTimeout(localToastTimerRef.current);
      localToastTimerRef.current = null;
    }
    setActiveMediaIdx(0);
    setLightboxOpen(false);
    setManualShareUrlVisible(false);
    setCopiedLink(false);
    setCopiedPhone(false);
    setLocalToast(null);
    setShowPhone(false);
    setRevealedContact(null);
    setRevealingContact(false);
    setContactError('');
    setMessageText(`السلام عليكم، أستفسر عن إعلان: ${listing.title}`);
    setSendingMsg(false);
    setMsgSuccess(false);
    setMsgError('');
    setShowReportModal(false);
    setReportReason('بيانات غير مطابقة');
    setReportDetails('');
    setReportSent(false);
    setReportError('');
    setMarkingSold(false);
    setMarkSoldOpen(false);
    setRequestingFeature(false);
  }, [listing.id, listing.title]);

  const images = useMemo(
    () =>
      listing.images.length > 0
        ? [...listing.images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        : [{ id: 'default', url: breed?.imageUrl || '', position: 1 }],
    [listing.images, breed?.imageUrl]
  );

  const galleryItems = useMemo(() => {
    const items: Array<
      | { id: string; kind: 'image'; url: string }
      | { id: string; kind: 'video'; url: string; mimeType?: string }
    > = images.map((img) => ({ id: img.id, kind: 'image', url: img.url }));
    if (listing.video?.url) {
      items.push({
        id: listing.video.id || 'listing-video',
        kind: 'video',
        url: listing.video.url,
        mimeType: listing.video.mimeType,
      });
    }
    return items;
  }, [images, listing.video]);

  const safeMediaIdx = activeMediaIdx < galleryItems.length ? activeMediaIdx : 0;
  const activeMedia = galleryItems[safeMediaIdx] || galleryItems[0];
  const activeImageIndex = useMemo(() => {
    if (activeMedia?.kind !== 'image') return 0;
    const found = images.findIndex((img) => img.url === activeMedia.url);
    return found >= 0 ? found : 0;
  }, [activeMedia, images]);

  const isOwner = !!currentUser && currentUser.id === listing.sellerId;
  const totalHerdValue =
    listing.quantity > 1 ? listing.priceAmount * listing.quantity : null;
  const isPublished = listing.status === 'Published';
  const statusBadge = resolveListingStatusBadge(listing, { lang });
  const isNewListing = statusBadge?.kind === 'new';

  const relatedListings = useMemo(() => {
    const candidates = comparableListings.filter(
      (item) => item.id !== listing.id && item.status === 'Published'
    );
    if (candidates.length === 0) return [];
    const scored = candidates.map((item) => {
      let score = 0;
      if (item.breedId === listing.breedId) score += 4;
      if (item.categoryId === listing.categoryId) score += 2;
      if (item.regionId === listing.regionId) score += 1;
      return { item, score };
    });
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.item.publishedAt.localeCompare(a.item.publishedAt);
    });
    return scored.slice(0, 3).map((entry) => entry.item);
  }, [comparableListings, listing.id, listing.breedId, listing.categoryId, listing.regionId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    const targetListingId = listing.id;
    setSendingMsg(true);
    setMsgError('');
    setMsgSuccess(false);
    try {
      await onStartConversation(targetListingId, messageText.trim());
      if (activeListingIdRef.current !== targetListingId) return;
      setMsgSuccess(true);
    } catch (err: unknown) {
      if (activeListingIdRef.current !== targetListingId) return;
      setMsgError(err instanceof Error ? err.message : 'تعذر إرسال رسالتك، حاول مرة أخرى');
    } finally {
      if (activeListingIdRef.current === targetListingId) {
        setSendingMsg(false);
      }
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError('');
    const targetListingId = listing.id;
    try {
      await onReportListing(targetListingId, reportReason, reportDetails);
    } catch (err: unknown) {
      if (activeListingIdRef.current !== targetListingId) return;
      setReportError(err instanceof Error ? err.message : 'تعذر إرسال البلاغ، حاول مرة أخرى');
      return;
    }
    if (activeListingIdRef.current !== targetListingId) return;
    setReportSent(true);
    if (reportCloseTimerRef.current !== null) {
      window.clearTimeout(reportCloseTimerRef.current);
    }
    reportCloseTimerRef.current = window.setTimeout(() => {
      reportCloseTimerRef.current = null;
      if (activeListingIdRef.current !== targetListingId) return;
      setShowReportModal(false);
      setReportSent(false);
      setReportDetails('');
    }, 1200);
  };

  const sharePayload = useMemo(
    () =>
      buildListingSharePayload({
        listing,
        breedName: breed?.name,
        regionName: region?.name,
      }),
    [listing, breed?.name, region?.name]
  );
  const supportsNativeShare = canUseNativeShare();
  const likesCount = listing.likesCount ?? 0;
  const viewsCount = listing.viewsCount ?? 0;
  const likesEnabled = listing.status === 'Published';

  const contactLinks = useMemo(
    () =>
      buildSellerContactLinks({
        isSignedIn: Boolean(currentUser),
        isOwner,
        seller: revealedContact,
        listingTitle: listing.title,
      }),
    [currentUser, isOwner, revealedContact, listing.title]
  );

  const handleRevealContact = async () => {
    if (!currentUser || isOwner || revealingContact) return;
    if (listing.status !== 'Published') {
      setContactError('بيانات الاتصال المباشر متاحة فقط للإعلانات المنشورة');
      return;
    }
    const targetListingId = listing.id;
    setRevealingContact(true);
    setContactError('');
    try {
      const res = await api.revealListingContact(targetListingId);
      if (activeListingIdRef.current !== targetListingId) return;
      const nextContact = {
        phone: res.phone || undefined,
        whatsapp: res.whatsapp || undefined,
      };
      if (!nextContact.phone && !nextContact.whatsapp) {
        setContactError('لا تتوفر أرقام اتصال مباشر لهذا المربي، يمكنك المراسلة عبر المنصة أدناه.');
      } else {
        setRevealedContact(nextContact);
        setShowPhone(true);
      }
    } catch (err: unknown) {
      if (activeListingIdRef.current !== targetListingId) return;
      setContactError(
        err instanceof Error ? err.message : 'تعذر إظهار بيانات التواصل حالياً، حاول مرة أخرى'
      );
    } finally {
      if (activeListingIdRef.current === targetListingId) {
        setRevealingContact(false);
      }
    }
  };

  const handleCopyPhone = async () => {
    const rawPhone = contactLinks.phoneDisplay || revealedContact?.phone;
    if (!rawPhone) return;
    const copied = await copyTextWithFallback(rawPhone);
    if (copied) {
      setCopiedPhone(true);
      if (copyPhoneTimerRef.current !== null) window.clearTimeout(copyPhoneTimerRef.current);
      copyPhoneTimerRef.current = window.setTimeout(() => {
        setCopiedPhone(false);
        copyPhoneTimerRef.current = null;
      }, 2200);
      showToastNotification('تم نسخ رقم الجوال');
    }
  };

  const handleConfirmMarkSold = async () => {
    if (markingSold) return;
    setMarkSoldOpen(true);
  };

  const handleRequestFeatured = async () => {
    if (requestingFeature) return;
    setRequestingFeature(true);
    try {
      await api.requestListingFeatured(listing.id);
      await onRefreshData?.();
      onNotify?.('تم تسجيل طلب تمييز الإعلان؛ يمكنك تأكيد الحوالة من سجل العمولة في لوحة حسابي');
    } catch (err: unknown) {
      onNotify?.(err instanceof Error ? err.message : 'تعذر تسجيل طلب التمييز');
    } finally {
      setRequestingFeature(false);
    }
  };

  const showToastNotification = (message: string) => {
    if (onNotify) {
      onNotify(message);
      return;
    }
    setLocalToast(message);
    if (localToastTimerRef.current !== null) {
      window.clearTimeout(localToastTimerRef.current);
    }
    localToastTimerRef.current = window.setTimeout(() => {
      setLocalToast(null);
      localToastTimerRef.current = null;
    }, 3200);
  };

  const handleCopyShareLink = async () => {
    const copied = await copyTextWithFallback(sharePayload.url);
    if (copied) {
      setCopiedLink(true);
      setManualShareUrlVisible(false);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedLink(false);
        copyTimerRef.current = null;
      }, 2500);
      showToastNotification('تم نسخ رابط الإعلان إلى الحافظة');
    } else {
      setManualShareUrlVisible(true);
      showToastNotification('تعذر النسخ التلقائي، يمكنك نسخ الرابط الظاهر يدوياً');
    }
  };

  const handleNativeShare = async () => {
    await triggerNativeShareWithFallback({
      title: sharePayload.title,
      text: sharePayload.summary,
      url: sharePayload.url,
      onFallbackCopy: handleCopyShareLink,
    });
  };

  const focusDirectMessageForm = () => {
    directMsgRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      directMsgRef.current?.focus();
    }, 220);
  };

  const sellerInitials = (seller?.displayName || 'م')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();

  const locationSummary = [region?.name, listing.city].filter(Boolean).join('، ');
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [listing.city, region?.name, 'السعودية'].filter(Boolean).join(', ')
  )}`;

  const specCards: Array<{
    label: string;
    value: string;
    icon: typeof Tag;
    highlight?: boolean;
  }> = [
    {
      label: 'التصنيف / النوع',
      value: category?.name || 'أغنام',
      icon: Layers,
    },
    {
      label: 'السلالة',
      value: `${breed?.name || 'غير محدد'}${subCategory ? ` · ${subCategory.name}` : ''}`,
      icon: Sparkles,
    },
    {
      label: 'الجنس / الفئة',
      value: listing.sex || 'غير محدد',
      icon: Tag,
    },
    {
      label: 'العمر التقريبي',
      value: `${listing.ageMonths} أشهر`,
      icon: Clock,
    },
    {
      label: 'الوزن التقريبي',
      value: `${listing.weightKg} كجم`,
      icon: Weight,
    },
    {
      label: 'العدد المتاح',
      value: `${listing.quantity} رأس`,
      icon: CheckCircle2,
    },
    {
      label: 'التحصين البيطري',
      value: listing.vaccinated ? 'محصّن (دموي ومعوي)' : 'حسب المعاينة',
      icon: ShieldCheck,
      highlight: listing.vaccinated,
    },
    {
      label: 'المنطقة والمدينة',
      value: region?.name ? `${region.name} — ${listing.city}` : listing.city,
      icon: MapPin,
    },
  ];

  return (
    <section className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)] transition-colors overflow-x-clip">
      <div
        className={`mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 ${
          !isOwner && isPublished ? 'pb-24 lg:pb-16' : 'pb-16'
        }`}
      >
        {/* 1. Minimal Top Bar (Back + Quick Save/Share) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-bold text-[var(--color-ink)] hover:border-[#3D2E20] dark:hover:border-[#C79A54] hover:bg-[#FAF7F2] dark:hover:bg-[#2A1F15] transition-colors cursor-pointer shrink-0 shadow-2xs"
          >
            <ArrowRight size={14} aria-hidden="true" />
            <span>العودة إلى الإعلانات</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-bold text-[var(--color-ink)] hover:border-[#3D2E20] dark:hover:border-[#C79A54] transition-colors cursor-pointer shadow-2xs"
            >
              {copiedLink ? (
                <Check size={14} className="text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
              ) : (
                <Share2 size={14} className="text-[var(--color-muted)]" aria-hidden="true" />
              )}
              <span>{copiedLink ? 'تم النسخ' : 'مشاركة'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(listing.id)}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer shadow-2xs ${
                isFavorite
                  ? 'border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-red-400 hover:text-red-600'
              }`}
            >
              <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isFavorite ? 'محفوظ' : 'حفظ'}</span>
            </button>
          </div>
        </div>

        {/* Non-published Status Notice */}
        {!isPublished && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#C79A54]/45 bg-[#FAF2E1] dark:bg-[#2C2015] p-4 text-[var(--color-ink)]">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7440] dark:text-[#C79A54]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-sm font-extrabold">
                حالة هذا الإعلان: {formatStatusLabel(listing.status)}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                {listing.status === 'Sold'
                  ? 'تم إتمام بيع هذا العرض، لذلك تم إيقاف أزرار التواصل المباشر.'
                  : 'أزرار التواصل المباشر متاحة فقط للإعلانات المنشورة والنشطة في السوق.'}
              </p>
            </div>
          </div>
        )}

        {/* 2. Clean High-Contrast Editorial Header */}
        <header className="mb-6">
          <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
            <span className="text-xs font-extrabold tracking-wide text-[#7A582B] dark:text-[#C79A54]">
              {[category?.name, breed?.name, subCategory?.name].filter(Boolean).join(' · ')}
            </span>

            {listing.isFeatured && isPublished ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#C79A54]/45 bg-[#FAF2E1] dark:bg-[#332518] px-2.5 py-0.5 text-[11px] font-bold text-[#7A582B] dark:text-[#E6C891]">
                <Zap size={11} className="fill-current" aria-hidden="true" />
                <span>إعلان مميز</span>
              </span>
            ) : isNewListing && isPublished ? (
              <span className="rounded-md bg-[#3D2E20] dark:bg-[#C79A54] px-2.5 py-0.5 text-[11px] font-bold text-white dark:text-[#1A140D]">
                إعلان جديد
              </span>
            ) : !isPublished ? (
              <span className="rounded-md bg-[var(--color-ink)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-surface)]">
                {formatStatusLabel(listing.status)}
              </span>
            ) : null}

            {listing.vaccinated && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#A7F3D0] dark:border-[#059669]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/45 px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:text-[#34D399]">
                <ShieldCheck size={12} aria-hidden="true" />
                <span>محصّن بيطرياً</span>
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-[30px] lg:text-[34px] font-black text-[var(--color-ink)] leading-[1.24] text-balance max-w-4xl">
            {listing.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs sm:text-[13px] text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={14} className="text-[#8C6635] dark:text-[#C79A54] shrink-0" aria-hidden="true" />
              <strong className="font-bold text-[var(--color-ink)]">
                {locationSummary || 'المملكة العربية السعودية'}
              </strong>
            </span>
            <span className="opacity-35" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} className="text-[var(--color-muted)] shrink-0" aria-hidden="true" />
              <span>نُشر {formatRelativeArabicTime(listing.publishedAt)}</span>
            </span>
            <span className="opacity-35" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Eye size={14} className="text-[var(--color-muted)] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[var(--color-ink)]">{viewsCount.toLocaleString('en-US')}</strong> مشاهدة
              </span>
            </span>
            {likesEnabled && (
              <>
                <span className="opacity-35" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Heart size={14} className="text-[#C79A54] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[var(--color-ink)]">{likesCount}</strong> إعجاب
                  </span>
                </span>
              </>
            )}
            <span className="opacity-35 hidden sm:inline" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar size={14} className="text-[var(--color-muted)] shrink-0" aria-hidden="true" />
              <span>
                المرجع:{' '}
                <strong className="text-[var(--color-ink)]" dir="ltr">
                  {listing.id.slice(0, 10)}
                </strong>
              </span>
            </span>
          </div>
        </header>

        {/* 3. Asymmetric 2-Column Editorial Detail + Floating Conversion Dock */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_400px] gap-6 lg:gap-8 items-start">
          {/* MAIN READING COLUMN (Right in RTL) */}
          <div className="flex flex-col gap-5 min-w-0">
            {/* Classic Single-Stage Gallery + Horizontal Thumbnail Strip */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 sm:p-3 shadow-[0_2px_12px_rgba(26,20,13,0.04)]">
              <div
                className="relative aspect-[16/10] w-full max-h-[460px] overflow-hidden rounded-xl bg-[#F4EFE6] dark:bg-[#17110B] group touch-pan-y select-none"
                tabIndex={galleryItems.length > 1 ? 0 : undefined}
                aria-label={isEn ? 'Listing photo and video gallery' : 'معرض صور وفيديو الإعلان'}
                onTouchStart={(e) => {
                  if (galleryItems.length <= 1 || !e.touches[0]) return;
                  galleryTouchRef.current = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY,
                  };
                }}
                onTouchEnd={(e) => {
                  if (galleryItems.length <= 1 || !galleryTouchRef.current || !e.changedTouches[0]) {
                    galleryTouchRef.current = null;
                    return;
                  }
                  const dx = e.changedTouches[0].clientX - galleryTouchRef.current.x;
                  const dy = e.changedTouches[0].clientY - galleryTouchRef.current.y;
                  galleryTouchRef.current = null;
                  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
                  const moveNext = isEn ? dx < 0 : dx > 0;
                  setActiveMediaIdx((prev) =>
                    moveNext
                      ? (prev + 1) % galleryItems.length
                      : (prev - 1 + galleryItems.length) % galleryItems.length
                  );
                }}
                onKeyDown={(e) => {
                  if (galleryItems.length <= 1) return;
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setActiveMediaIdx((prev) =>
                      isEn
                        ? (prev - 1 + galleryItems.length) % galleryItems.length
                        : (prev + 1) % galleryItems.length
                    );
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setActiveMediaIdx((prev) =>
                      isEn
                        ? (prev + 1) % galleryItems.length
                        : (prev - 1 + galleryItems.length) % galleryItems.length
                    );
                  }
                }}
              >
                {activeMedia?.kind === 'video' ? (
                  <video
                    key={activeMedia.url}
                    src={activeMedia.url}
                    poster={images[0]?.url || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={isEn ? 'Enlarge image' : 'تكبير الصورة'}
                    className="relative w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-gold)]"
                  >
                    <SafeImage
                      src={activeMedia?.url}
                      alt={
                        isEn
                          ? `${listing.title} - Photo ${safeMediaIdx + 1}`
                          : `${listing.title} - صورة ${safeMediaIdx + 1}`
                      }
                      width={1080}
                      height={680}
                      loading="eager"
                      className="w-full h-full object-contain transition-transform duration-300"
                    />
                  </button>
                )}

                {/* Counter & Video Tag */}
                <div className="absolute top-3 start-3 z-20 flex items-center gap-2 pointer-events-none">
                  {galleryItems.length > 1 && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#1A140D]/75 backdrop-blur-xs text-[#FBFAF8] text-xs font-bold tabular-nums">
                      {safeMediaIdx + 1} / {galleryItems.length}
                    </span>
                  )}
                  {activeMedia?.kind === 'video' && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#3D2E20]/95 text-[#FBFAF8] text-xs font-bold inline-flex items-center gap-1">
                      <Play size={11} className="fill-[#E4D1AB] text-[#E4D1AB]" aria-hidden="true" />
                      <span>{isEn ? 'Video' : 'فيديو المعاينة'}</span>
                    </span>
                  )}
                </div>

                {/* Zoom Button */}
                {activeMedia?.kind === 'image' && (
                  <button
                    ref={zoomBtnRef}
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={isEn ? 'View fullscreen image' : 'عرض الصورة بالحجم الكامل'}
                    className="absolute bottom-3 end-3 z-20 h-9 px-3 rounded-xl bg-white/95 dark:bg-[#211810]/90 backdrop-blur-md border border-[var(--color-border)] text-[var(--color-ink)] hover:border-[#3D2E20] dark:hover:border-[#C79A54] shadow-md inline-flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Maximize2 size={13} aria-hidden="true" />
                    <span className="hidden sm:inline">معاينة مكبرة</span>
                  </button>
                )}

                {/* Prev / Next Navigation */}
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={isEn ? 'Previous media' : 'الوسيط السابق'}
                      onClick={() =>
                        setActiveMediaIdx(
                          (prev) => (prev - 1 + galleryItems.length) % galleryItems.length
                        )
                      }
                      className="absolute start-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#1A140D]/60 hover:bg-[#1A140D]/85 text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {isEn ? (
                        <ChevronLeft size={20} aria-hidden="true" />
                      ) : (
                        <ChevronRight size={20} aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={isEn ? 'Next media' : 'الوسيط التالي'}
                      onClick={() =>
                        setActiveMediaIdx((prev) => (prev + 1) % galleryItems.length)
                      }
                      className="absolute end-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#1A140D]/60 hover:bg-[#1A140D]/85 text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {isEn ? (
                        <ChevronRight size={20} aria-hidden="true" />
                      ) : (
                        <ChevronLeft size={20} aria-hidden="true" />
                      )}
                    </button>

                    {activeMedia?.kind !== 'video' && (
                      <div
                        aria-hidden="true"
                        className="sm:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1A140D]/55 backdrop-blur-xs pointer-events-none"
                      >
                        {galleryItems.map((item, idx) => (
                          <span
                            key={item.id}
                            className={`h-1.5 rounded-full transition-all ${
                              idx === safeMediaIdx ? 'w-5 bg-[#E4D1AB]' : 'w-1.5 bg-white/60'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Horizontal Thumbnail Strip */}
              {galleryItems.length > 1 && (
                <div className="mt-2.5 flex gap-2 overflow-x-auto pb-0.5">
                  {galleryItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMediaIdx(idx)}
                      aria-current={idx === safeMediaIdx ? 'true' : undefined}
                      aria-label={
                        item.kind === 'video'
                          ? isEn
                            ? 'Select listing video'
                            : 'تشغيل فيديو الإعلان'
                          : isEn
                          ? `${listing.title} - Photo ${idx + 1}`
                          : `${listing.title} - صورة ${idx + 1}`
                      }
                      className={`group/thumb w-[76px] h-[54px] rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer relative transition-all ${
                        idx === safeMediaIdx
                          ? 'border-[#3D2E20] dark:border-[#C79A54] ring-2 ring-[#C79A54]/30 opacity-100'
                          : 'border-[var(--color-border)] opacity-75 hover:opacity-100 hover:border-[#C79A54]/70'
                      }`}
                    >
                      {item.kind === 'video' ? (
                        <div className="relative w-full h-full bg-[#211810] overflow-hidden">
                          <video
                            src={`${item.url}#t=0.1`}
                            poster={images[0]?.url || undefined}
                            muted
                            playsInline
                            preload="metadata"
                            aria-hidden="true"
                            className="w-full h-full object-cover pointer-events-none"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-black/35 flex items-center justify-center"
                          >
                            <Play size={13} className="fill-[#E4D1AB] text-[#E4D1AB]" aria-hidden="true" />
                          </span>
                        </div>
                      ) : (
                        <SafeImage
                          src={item.url}
                          alt={
                            isEn
                              ? `${listing.title} - Thumbnail ${idx + 1}`
                              : `${listing.title} - مصغرة ${idx + 1}`
                          }
                          width={160}
                          height={120}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Breeder Spotlight Card */}
            {seller && (
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_2px_10px_rgba(26,20,13,0.03)]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenSellerProfile(seller.userId)}
                    aria-label={`عرض ملف المربي ${seller.displayName}`}
                    className="w-13 h-13 rounded-full bg-[#3D2E20] dark:bg-[#C79A54] border border-[#C79A54]/45 flex items-center justify-center text-base font-black text-[#E4D1AB] dark:text-[#1A140D] shrink-0 hover:scale-105 transition-transform cursor-pointer shadow-xs"
                  >
                    {sellerInitials || <UserIcon size={20} aria-hidden="true" />}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenSellerProfile(seller.userId)}
                        className="font-display text-base sm:text-lg font-extrabold text-[var(--color-ink)] hover:text-[#7A582B] dark:hover:text-[#E6C891] transition-colors cursor-pointer truncate"
                      >
                        معروض من قِبل {seller.displayName}
                      </button>
                      {isSellerVerified(seller) && <VerifiedSellerBadge variant="badge" />}
                    </div>
                    <p className="mt-1 text-xs sm:text-[13px] text-[var(--color-muted)]">
                      {seller.city} · خبرة {seller.yearsExperience} سنوات ·{' '}
                      <span className="font-bold text-[#047857] dark:text-[#34D399] tabular-nums">
                        {seller.totalSales} بيعة مكتملة
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenSellerProfile(seller.userId)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[#FAF7F2] dark:bg-[#2A1F15] px-3.5 py-2 text-xs font-bold text-[var(--color-ink)] hover:border-[#3D2E20] dark:hover:border-[#C79A54] hover:bg-white dark:hover:bg-[#332518] transition-colors cursor-pointer shrink-0"
                >
                  <span>ملف المربي</span>
                  <ArrowLeft size={13} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Key Facts 4-Metric Strip */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 grid grid-cols-2 sm:grid-cols-4 gap-5 shadow-[0_2px_10px_rgba(26,20,13,0.03)]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF2E1] dark:bg-[#332518] text-[#7A582B] dark:text-[#E6C891] flex items-center justify-center shrink-0">
                  <CheckCircle2 size={18} aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--color-muted)]">العدد المتاح</span>
                  <strong className="mt-0.5 block font-display text-base font-black text-[var(--color-ink)] tabular-nums">
                    {listing.quantity} رأس
                  </strong>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF2E1] dark:bg-[#332518] text-[#7A582B] dark:text-[#E6C891] flex items-center justify-center shrink-0">
                  <Weight size={18} aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--color-muted)]">الوزن التقديري</span>
                  <strong className="mt-0.5 block font-display text-base font-black text-[var(--color-ink)] tabular-nums">
                    {listing.weightKg > 0 ? `${listing.weightKg} كجم` : 'حسب المعاينة'}
                  </strong>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF2E1] dark:bg-[#332518] text-[#7A582B] dark:text-[#E6C891] flex items-center justify-center shrink-0">
                  <Clock size={18} aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--color-muted)]">العمر التقريبي</span>
                  <strong className="mt-0.5 block font-display text-base font-black text-[var(--color-ink)] tabular-nums">
                    {listing.ageMonths} أشهر
                  </strong>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    listing.vaccinated
                      ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#047857] dark:text-[#34D399]'
                      : 'bg-[#FAF2E1] dark:bg-[#332518] text-[#7A582B] dark:text-[#E6C891]'
                  }`}
                >
                  <ShieldCheck size={18} aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold text-[var(--color-muted)]">الحالة الصحية</span>
                  <strong
                    className={`mt-0.5 block font-display text-sm font-black ${
                      listing.vaccinated
                        ? 'text-[#047857] dark:text-[#34D399]'
                        : 'text-[var(--color-ink)]'
                    }`}
                  >
                    {listing.vaccinated ? 'محصّن ومفحوص' : 'حسب المعاينة'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Editorial Description Card */}
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[0_2px_10px_rgba(26,20,13,0.03)]">
              <div className="mb-3.5 pb-3 border-b border-[var(--color-border)]">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--color-ink)]">
                  وصف الإعلان وتفاصيل المربي
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  المعلومات والملاحظات المرفقة من صاحب الإعلان
                </p>
              </div>
              <div className="max-w-[68ch] text-[15.5px] text-[var(--color-ink)]/95 leading-[1.9] whitespace-pre-line break-words">
                {listing.description}
              </div>
            </section>

            {/* Architectural Specifications Card */}
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[0_2px_10px_rgba(26,20,13,0.03)]">
              <div className="mb-5 pb-3 border-b border-[var(--color-border)]">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--color-ink)]">
                  المواصفات التفصيلية للعرض
                </h2>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  البيانات الأساسية الموثقة من المربي لهذا الإعلان
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {specCards.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-3 pb-3.5 border-b border-[var(--color-border)]/75"
                    >
                      <dt className="flex items-center gap-3 text-xs font-semibold text-[var(--color-muted)] min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[#FAF7F2] dark:bg-[#2A1F15] border border-[var(--color-border)] flex items-center justify-center shrink-0">
                          <Icon
                            className="h-4 w-4 text-[#8C6635] dark:text-[#C79A54]"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="truncate">{spec.label}</span>
                      </dt>
                      <dd
                        className={`text-sm font-bold text-end break-words ${
                          spec.highlight
                            ? 'text-[#047857] dark:text-[#34D399]'
                            : 'text-[var(--color-ink)]'
                        }`}
                      >
                        {spec.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>

            {/* Geographic Location & Cartographic Card (Strictly On-Brand Heritage Palette) */}
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[0_2px_10px_rgba(26,20,13,0.03)]">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-[var(--color-ink)]">
                    الموقع الجغرافي
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    نطاق تواجد الحلال والمعاينة الميدانية
                  </p>
                </div>
                <a
                  href={mapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A582B] dark:text-[#E6C891] hover:underline"
                >
                  <Navigation size={13} aria-hidden="true" />
                  <span>فتح في خرائط Google</span>
                </a>
              </div>

              <div className="rounded-2xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-surface)]">
                <div className="relative h-[180px] sm:h-[205px] bg-[#F7F3EA] dark:bg-[#1E160F] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
                  <svg
                    className="absolute inset-0 w-full h-full opacity-25 text-[#8C6635] dark:text-[#C79A54] pointer-events-none"
                    aria-hidden="true"
                  >
                    <defs>
                      <pattern id="souq-map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                        <path
                          d="M 32 0 L 0 0 0 32"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="0.6"
                        />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#souq-map-grid)" />
                  </svg>

                  {/* Concentric Range Rings */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-48 h-48 rounded-full border border-[#C79A54]/25 bg-[#C79A54]/5"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-28 h-28 rounded-full border border-[#C79A54]/35 bg-[#C79A54]/10"
                  />

                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-[#3D2E20] dark:bg-[#C79A54] text-[#FBFAF8] dark:text-[#1A140D] shadow-md border-2 border-[var(--color-surface)] flex items-center justify-center">
                      <MapPin size={22} aria-hidden="true" />
                    </div>
                    <p className="font-display text-sm sm:text-base font-extrabold text-[var(--color-ink)]">
                      {locationSummary || 'المملكة العربية السعودية'}
                    </p>
                    <a
                      href={mapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-bold text-[#7A582B] dark:text-[#E6C891] hover:border-[#3D2E20] hover:bg-[#3D2E20] hover:text-white dark:hover:border-[#C79A54] dark:hover:bg-[#C79A54] dark:hover:text-[#1A140D] transition-colors shadow-xs"
                    >
                      <Navigation size={13} aria-hidden="true" />
                      <span>عرض النطاق التقريبي على الخريطة</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-[var(--color-border)] divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[var(--color-border)]">
                  <div className="flex min-w-0 items-start gap-2.5 p-3.5 sm:p-4">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6635] dark:text-[#C79A54]" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-[10.5px] font-semibold text-[var(--color-muted)]">
                        المنطقة
                      </span>
                      <strong className="mt-0.5 block truncate text-[13px] font-bold text-[var(--color-ink)]">
                        {region?.name || 'غير محدد'}
                      </strong>
                    </span>
                  </div>

                  <div className="flex min-w-0 items-start gap-2.5 p-3.5 sm:p-4">
                    <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6635] dark:text-[#C79A54]" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-[10.5px] font-semibold text-[var(--color-muted)]">
                        المدينة / المحافظة
                      </span>
                      <strong className="mt-0.5 block truncate text-[13px] font-bold text-[var(--color-ink)]">
                        {listing.city || 'غير محدد'}
                      </strong>
                    </span>
                  </div>

                  <div className="flex min-w-0 items-start gap-2.5 p-3.5 sm:p-4">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-[10.5px] font-semibold text-[var(--color-muted)]">
                        المعاينة والاستلام
                      </span>
                      <strong className="mt-0.5 block truncate text-[13px] font-bold text-[var(--color-ink)]">
                        معاينة مباشرة بالموقع
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Inline Share & Report Bar */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 shadow-[0_2px_10px_rgba(26,20,13,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[var(--color-ink)] inline-flex items-center gap-1.5 me-1">
                    <Share2 size={14} className="text-[#8C6635] dark:text-[#C79A54]" aria-hidden="true" />
                    <span>مشاركة الإعلان:</span>
                  </span>

                  {supportsNativeShare && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="h-9 px-3 rounded-xl bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] text-white dark:text-[#1A140D] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Share2 size={13} aria-hidden="true" />
                      <span>مشاركة</span>
                    </button>
                  )}

                  <a
                    href={sharePayload.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="مشاركة الإعلان عبر واتساب"
                    className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[#FAF7F2] dark:bg-[#2A1F15] hover:border-[#15803D] hover:text-[#15803D] dark:hover:text-[#4ADE80] text-xs font-bold text-[var(--color-ink)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M12.04 2a9.93 9.93 0 0 0-8.5 15.05L2 22l5.1-1.34A9.93 9.93 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.32-1.65-.62-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .9 2.14.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.3.38-.44.51-.14.15-.3.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.15.27.1 1.68.8 1.97.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
                    </svg>
                    <span>واتساب</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      copiedLink
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/45 border-[#A7F3D0] dark:border-[#059669]/40 text-[#047857] dark:text-[#34D399]'
                        : 'bg-[#FAF7F2] dark:bg-[#2A1F15] border-[var(--color-border)] text-[var(--color-ink)] hover:border-[#3D2E20] dark:hover:border-[#C79A54]'
                    }`}
                  >
                    {copiedLink ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    <span>{copiedLink ? 'تم نسخ الرابط' : 'نسخ الرابط'}</span>
                  </button>

                  <a
                    href={sharePayload.twitterHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="مشاركة الإعلان عبر منصة X"
                    className="h-9 px-3 rounded-xl border border-[var(--color-border)] bg-[#FAF7F2] dark:bg-[#2A1F15] hover:border-[#3D2E20] dark:hover:border-[#C79A54] text-xs font-bold text-[var(--color-ink)] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>إكس (X)</span>
                  </a>
                </div>

                {!isOwner && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        onRequireAuth?.('login');
                        return;
                      }
                      setReportError('');
                      setShowReportModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-muted)] transition hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Flag size={13} aria-hidden="true" />
                    <span>إبلاغ عن مخالفة</span>
                  </button>
                )}
              </div>

              {manualShareUrlVisible && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={sharePayload.url}
                    aria-label="رابط الإعلان للنسخ اليدوي"
                    onFocus={(e) => e.currentTarget.select()}
                    dir="ltr"
                    className="flex-1 h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[#FAF7F2] dark:bg-[#1A140D] text-xs text-[var(--color-ink)] tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setManualShareUrlVisible(false)}
                    className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* FLOATING STICKY CONVERSION CARD (Left in RTL — Site Heritage Palette) */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-24 min-w-0">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_14px_36px_-14px_rgba(26,20,13,0.12)] dark:shadow-[0_20px_44px_-18px_rgba(0,0,0,0.55)] p-5 sm:p-6">
              {/* Crisp Price Summary */}
              <div className="pb-5 border-b border-[var(--color-border)]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-[var(--color-muted)]">
                    السعر المطلوب للرأس
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ECFDF5] dark:bg-[#064E3B]/45 px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:text-[#34D399] tabular-nums">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                    <span>{listing.quantity} رأس متاح</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-[32px] sm:text-[36px] font-black leading-none tracking-tight text-[var(--color-ink)] tabular-nums">
                    {formatPriceSar(listing.priceAmount)}
                  </span>
                  <span className="text-sm font-bold text-[#7A582B] dark:text-[#C79A54]">/ للرأس</span>
                </div>

                {totalHerdValue !== null && (
                  <div className="mt-4 rounded-xl bg-[#FAF7F2] dark:bg-[#2A1F15] border border-[var(--color-border)] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--color-muted)]">
                      إجمالي قيمة القطيع ({listing.quantity} رأس)
                    </span>
                    <strong className="font-display font-black text-[var(--color-ink)] tabular-nums">
                      {formatPriceSar(totalHerdValue)}
                    </strong>
                  </div>
                )}

                <ul className="mt-4 space-y-1.5 text-[11.5px] text-[var(--color-muted)]">
                  <li className="flex items-center gap-2">
                    <Check size={13} className="text-[#047857] dark:text-[#34D399] shrink-0" aria-hidden="true" />
                    <span>المعاينة والفحص الميداني متاحان قبل إتمام البيع</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={13} className="text-[#047857] dark:text-[#34D399] shrink-0" aria-hidden="true" />
                    <span>تواصل مباشر مع المربي بدون رسوم وساطة إضافية</span>
                  </li>
                </ul>
              </div>

              {/* Owner Management Controls */}
              {isOwner && (
                <div className="py-5 border-b border-[var(--color-border)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-extrabold text-[var(--color-ink)]">
                      إدارة إعلانك
                    </p>
                    <span className="rounded-md bg-[#FAF2E1] dark:bg-[#332518] px-2 py-0.5 text-[11px] font-bold text-[#7A582B] dark:text-[#E6C891]">
                      {formatStatusLabel(listing.status)}
                    </span>
                  </div>

                  {listing.rejectionReason && (
                    <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-2.5">
                      سبب الرفض: {listing.rejectionReason}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {onEditListing && (
                      <button
                        type="button"
                        onClick={() => onEditListing(listing)}
                        className="flex-1 min-w-[120px] min-h-[44px] px-3.5 rounded-xl bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] text-white dark:text-[#1A140D] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>تعديل الإعلان</span>
                      </button>
                    )}
                    {isOwner && isPublished && (
                      <button
                        type="button"
                        disabled={markingSold}
                        onClick={handleConfirmMarkSold}
                        className="flex-1 min-w-[120px] min-h-[44px] px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[#047857] hover:text-[#047857] dark:hover:text-[#34D399] text-[var(--color-ink)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>{markingSold ? 'جاري التحديث...' : 'تحديد كمباع'}</span>
                      </button>
                    )}
                  </div>

                  {!listing.isFeatured &&
                    (listing.status === 'Published' || listing.status === 'Pending') && (
                      <div className="pt-2.5 border-t border-[var(--color-border)] space-y-2 text-xs">
                        {listing.featuredRequested ? (
                          <span className="text-[#7A582B] dark:text-[#E6C891] font-bold inline-flex items-center gap-1.5">
                            <Sparkles size={14} className="text-[#C79A54] shrink-0" aria-hidden="true" />
                            <span>طلب تمييز الإعلان مسجل — أكمل الحوالة من لوحة حسابي</span>
                          </span>
                        ) : (
                          <>
                            <p className="text-[var(--color-muted)]">
                              تمييز وتثبيت الإعلان ({formatPriceSar(commissionSettings?.featuredWeeklyPriceSar ?? 35)} / أسبوع):
                            </p>
                            <button
                              type="button"
                              disabled={requestingFeature}
                              onClick={handleRequestFeatured}
                              className="w-full min-h-[40px] px-3 rounded-xl border border-[#C79A54]/50 bg-[#FAF2E1] hover:bg-[#F3E8D3] dark:bg-[#332518] dark:hover:bg-[#42301F] text-xs font-bold text-[#7A582B] dark:text-[#E6C891] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                              <Sparkles size={13} className="text-[#C79A54]" aria-hidden="true" />
                              <span>{requestingFeature ? 'جاري الطلب...' : 'طلب تمييز الإعلان'}</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                </div>
              )}

              {/* Direct Contact Actions */}
              {!isOwner && (
                <div className="pt-5 space-y-4">
                  {!currentUser && (
                    <div className="space-y-3">
                      <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#2A1F15] border border-[var(--color-border)] p-3.5">
                        <p className="text-xs font-bold text-[var(--color-ink)]">
                          سجّل الدخول لإظهار رقم البائع والواتساب
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--color-muted)] leading-relaxed">
                          تظهر أرقام التواصل المباشر للأعضاء المسجلين فقط حفاظاً على خصوصية المربّين.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onRequireAuth?.('login')}
                          className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] text-white dark:text-[#1A140D] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
                        >
                          <LogIn size={15} aria-hidden="true" />
                          <span>تسجيل الدخول للتواصل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequireAuth?.('register')}
                          className="min-h-[46px] px-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[#3D2E20] dark:hover:border-[#C79A54] text-[var(--color-ink)] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <UserPlus size={14} aria-hidden="true" />
                          <span>جديد</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {currentUser && !isOwner && (
                    <div className="flex flex-col gap-2.5">
                      {!isPublished ? (
                        <div className="bg-[#FAF7F2] dark:bg-[#2A1F15] border border-[var(--color-border)] rounded-xl p-3 text-center">
                          <p className="text-xs font-semibold text-[var(--color-muted)]">
                            بيانات الاتصال المباشر متاحة فقط للإعلانات المنشورة.
                          </p>
                        </div>
                      ) : seller?.contactAvailable === false ? (
                        <div className="bg-[#FAF7F2] dark:bg-[#2A1F15] border border-[var(--color-border)] rounded-xl p-3 text-center">
                          <p className="text-xs font-semibold text-[var(--color-muted)]">
                            فضّل البائع التواصل عبر رسائل المنصة الداخلية أدناه.
                          </p>
                        </div>
                      ) : !revealedContact ? (
                        <>
                          <button
                            type="button"
                            disabled={revealingContact}
                            onClick={handleRevealContact}
                            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] px-4 py-3 text-sm font-bold text-white dark:text-[#1A140D] transition-colors cursor-pointer disabled:opacity-60 shadow-xs"
                          >
                            <Phone size={16} aria-hidden="true" />
                            <span>
                              {revealingContact ? 'جاري التحقق وإظهار الرقم...' : 'إظهار رقم البائع والواتساب'}
                            </span>
                          </button>
                          {contactError && (
                            <p
                              role="alert"
                              className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
                            >
                              {contactError}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          {contactLinks.whatsappHref && (
                            <a
                              href={contactLinks.whatsappHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`مراسلة البائع ${seller?.displayName || 'المربي'} عبر واتساب`}
                              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#166534] shadow-xs"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className="w-4 h-4 fill-current shrink-0"
                                aria-hidden="true"
                              >
                                <path d="M12.04 2a9.93 9.93 0 0 0-8.5 15.05L2 22l5.1-1.34A9.93 9.93 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.32-1.65-.62-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .9 2.14.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.3.38-.44.51-.14.15-.3.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.15.27.1 1.68.8 1.97.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
                              </svg>
                              <span>تواصل عبر واتساب</span>
                            </a>
                          )}

                          {contactLinks.phoneDisplay && (
                            <>
                              <button
                                type="button"
                                onClick={() => setShowPhone((p) => !p)}
                                aria-expanded={showPhone}
                                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[#FAF7F2] dark:bg-[#2A1F15] px-4 py-2.5 text-sm font-bold text-[var(--color-ink)] transition-colors hover:border-[#3D2E20] dark:hover:border-[#C79A54] cursor-pointer"
                              >
                                <Phone size={15} aria-hidden="true" />
                                <span>{showPhone ? 'إخفاء رقم الجوال' : 'عرض رقم الجوال'}</span>
                              </button>

                              {showPhone && (
                                <div className="bg-[#FAF2E1]/80 dark:bg-[#2A1F15] border border-dashed border-[#C79A54]/60 rounded-xl p-3 text-center">
                                  <a
                                    href={contactLinks.telHref || '#'}
                                    dir="ltr"
                                    className="block text-lg font-black text-[var(--color-ink)] tracking-wider tabular-nums hover:text-[#7A582B] dark:hover:text-[#E6C891]"
                                  >
                                    {contactLinks.phoneDisplay}
                                  </a>
                                  <button
                                    type="button"
                                    onClick={handleCopyPhone}
                                    className="text-[11px] text-[#7A582B] dark:text-[#E6C891] font-bold mt-1 hover:underline cursor-pointer"
                                  >
                                    {copiedPhone ? 'تم النسخ ✓' : 'نسخ الرقم'}
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* Integrated Direct Message Form */}
                  <div className="pt-4 border-t border-[var(--color-border)]">
                    {currentUser && !isOwner ? (
                      <form onSubmit={handleSendMessage} className="space-y-2.5">
                        <label
                          htmlFor="direct-msg"
                          className="flex items-center gap-2 text-xs font-extrabold text-[var(--color-ink)]"
                        >
                          <MessageSquare size={14} className="text-[#8C6635] dark:text-[#C79A54]" aria-hidden="true" />
                          <span>أرسل استفساراً مباشراً للمربي</span>
                        </label>
                        <textarea
                          ref={directMsgRef}
                          id="direct-msg"
                          rows={2}
                          value={messageText}
                          onChange={(e) => {
                            setMessageText(e.target.value);
                            if (msgError) setMsgError('');
                          }}
                          className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[#FAF7F2] dark:bg-[#1A140D] text-xs sm:text-sm text-[var(--color-ink)] focus:outline-none focus:border-[#C79A54]"
                        />
                        <button
                          type="submit"
                          disabled={sendingMsg}
                          className="w-full min-h-[44px] rounded-xl border border-[#3D2E20] bg-[var(--color-surface)] text-[#3D2E20] hover:bg-[#3D2E20] hover:text-white dark:border-[#C79A54] dark:bg-transparent dark:text-[#E6C891] dark:hover:bg-[#C79A54] dark:hover:text-[#1A140D] px-4 py-2.5 text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          <MessageSquare size={15} aria-hidden="true" />
                          <span>{sendingMsg ? 'جاري الإرسال...' : 'إرسال رسالة للبائع'}</span>
                        </button>
                        {msgError && (
                          <p
                            role="alert"
                            className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
                          >
                            {msgError}
                          </p>
                        )}
                        {msgSuccess && (
                          <p className="text-xs font-semibold text-[#047857] dark:text-[#34D399]">
                            تم إرسال رسالتك بنجاح. تابع الرد من تبويب «المحادثات» في حسابي.
                          </p>
                        )}
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequireAuth?.('login')}
                        className="w-full min-h-[44px] rounded-xl border border-[#3D2E20] bg-[var(--color-surface)] text-[#3D2E20] hover:bg-[#3D2E20] hover:text-white dark:border-[#C79A54] dark:bg-transparent dark:text-[#E6C891] dark:hover:bg-[#C79A54] dark:hover:text-[#1A140D] px-4 py-2.5 text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageSquare size={15} aria-hidden="true" />
                        <span>سجّل الدخول لمراسلة البائع</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Quick Engagement Footer */}
              <div className="mt-5 pt-4 border-t border-[var(--color-border)] grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!likesEnabled || !onToggleLike}
                  aria-pressed={isLiked}
                  onClick={() => onToggleLike?.(listing.id)}
                  className={`h-10 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 ${
                    isLiked
                      ? 'bg-[#FAF2E1] dark:bg-[#332518] border-[#C79A54]/60 text-[#7A582B] dark:text-[#E6C891]'
                      : 'bg-[#FAF7F2] dark:bg-[#2A1F15] border-[var(--color-border)] text-[var(--color-ink)] hover:border-[#C79A54]'
                  }`}
                >
                  <ThumbsUp
                    size={14}
                    aria-hidden="true"
                    className={isLiked ? 'fill-[#C79A54] text-[#7A582B] dark:text-[#E6C891]' : ''}
                  />
                  <span>{isLiked ? 'أعجبني' : 'إعجاب'}</span>
                  <span className="tabular-nums">({likesCount})</span>
                </button>

                <button
                  type="button"
                  aria-pressed={isFavorite}
                  onClick={() => onToggleFavorite(listing.id)}
                  className={`h-10 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isFavorite
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-300'
                      : 'bg-[#FAF7F2] dark:bg-[#2A1F15] border-[var(--color-border)] text-[var(--color-ink)] hover:border-red-300'
                  }`}
                >
                  <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                  <span>{isFavorite ? 'في المفضلة' : 'حفظ العرض'}</span>
                </button>
              </div>
            </div>

            {/* Subtle Buyer Safety Note */}
            <p className="px-2 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
              لا تقم بالتحويل المالي قبل المعاينة المباشرة للحلال والتحقق من المواصفات والبيانات.
            </p>
          </aside>
        </div>

        {/* Public Questions & Comments Section */}
        <div className="mt-10 pt-8 border-t border-[var(--color-border)]">
          <ListingCommentsSection
            listing={listing}
            currentUser={currentUser}
            refreshSignal={commentRefreshSignal}
            targetCommentId={targetCommentId}
            onRequireAuth={() => onRequireAuth?.('login')}
            onNotify={onNotify}
          />
        </div>

        {/* Related Listings */}
        {relatedListings.length > 0 && (
          <section
            aria-labelledby="related-listings-heading"
            className="mt-10 pt-8 border-t border-[var(--color-border)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2
                  id="related-listings-heading"
                  className="font-display text-xl sm:text-2xl font-extrabold text-[var(--color-ink)]"
                >
                  إعلانات مشابهة قد تهمك
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[var(--color-muted)]">
                  إعلانات متاحة من نفس السلالة أو التصنيف للمقارنة والشراء المباشر
                </p>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="text-xs sm:text-sm font-bold text-[#7A582B] dark:text-[#E6C891] hover:underline cursor-pointer self-start sm:self-auto"
              >
                تصفح جميع الإعلانات
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedListings.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  variant="showcase"
                  currentUserId={currentUser?.id ?? null}
                  category={allCategories.find((c) => c.id === item.categoryId)}
                  breed={allBreeds.find((b) => b.id === item.breedId)}
                  subCategory={allCategories.find((c) => c.id === item.subCategoryId)}
                  region={allRegions.find((r) => r.id === item.regionId)}
                  seller={allSellers.find((s) => s.userId === item.sellerId)}
                  isFavorite={favoriteIds.includes(item.id)}
                  isLiked={likedListingIds.includes(item.id)}
                  onSelect={onSelectListing}
                  onSelectSeller={onOpenSellerProfile}
                  onToggleFavorite={onToggleFavorite}
                  onToggleLike={onToggleLike}
                />
              ))}
            </div>
          </section>
        )}

        {/* Compact Mobile Sticky Action Bar */}
        {!isOwner && isPublished && (
          <div
            className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(26,20,13,0.1)] p-3"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
            aria-label="إجراءات التواصل السريعة"
          >
            <div className="flex items-center gap-2.5 max-w-[600px] mx-auto">
              <div className="flex-1 min-w-0">
                <p className="font-display text-lg font-black text-[var(--color-ink)] leading-none tabular-nums truncate">
                  {formatPriceSar(listing.priceAmount)}
                </p>
                <p className="text-[11px] font-semibold text-[var(--color-muted)] truncate mt-1 tabular-nums">
                  للرأس · {listing.quantity} رأس
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!currentUser ? (
                  <button
                    type="button"
                    onClick={() => onRequireAuth?.('login')}
                    className="min-h-[44px] px-4 rounded-xl bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] text-white dark:text-[#1A140D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <LogIn size={14} aria-hidden="true" />
                    <span>تسجيل الدخول للتواصل</span>
                  </button>
                ) : (
                  <>
                    {contactLinks.telHref ? (
                      <a
                        href={contactLinks.telHref}
                        aria-label="اتصال هاتفي بالبائع"
                        className="w-[44px] h-[44px] rounded-xl bg-[#FAF2E1] dark:bg-[#332518] text-[#7A582B] dark:text-[#E6C891] border border-[#C79A54]/45 flex items-center justify-center shrink-0"
                      >
                        <Phone size={18} aria-hidden="true" />
                      </a>
                    ) : seller?.contactAvailable !== false && !revealedContact ? (
                      <button
                        type="button"
                        disabled={revealingContact}
                        onClick={handleRevealContact}
                        aria-label="إظهار رقم البائع"
                        className="w-[44px] h-[44px] rounded-xl bg-[#FAF2E1] dark:bg-[#332518] text-[#7A582B] dark:text-[#E6C891] border border-[#C79A54]/45 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-60"
                      >
                        <Phone size={18} aria-hidden="true" />
                      </button>
                    ) : null}

                    {contactLinks.whatsappHref ? (
                      <a
                        href={contactLinks.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                          <path d="M12.04 2a9.93 9.93 0 0 0-8.5 15.05L2 22l5.1-1.34A9.93 9.93 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.32-1.65-.62-2.9-1.25-4.79-4.18-4.93-4.37-.14-.2-1.18-1.57-1.18-3 0-1.42.74-2.12 1-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .9 2.14.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.3.38-.44.51-.14.15-.3.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.15.27.1 1.68.8 1.97.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
                        </svg>
                        <span>واتساب</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={focusDirectMessageForm}
                        className="min-h-[44px] px-4 rounded-xl bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] text-white dark:text-[#1A140D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <MessageSquare size={14} aria-hidden="true" />
                        <span>مراسلة</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Report Modal */}
        <Modal
          open={showReportModal}
          onClose={() => setShowReportModal(false)}
          title="إبلاغ عن مخالفة"
          subtitle="يتم مراجعة البلاغات من قِبل فريق الإشراف للحفاظ على جودة ومصداقية السوق."
          size="md"
        >
          {reportSent ? (
            <div className="p-4 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-sm font-medium text-[#047857] dark:text-[#34D399]">
              تم استلام بلاغك بنجاح وسيتم مراجعته من قِبل المشرفين.
            </div>
          ) : (
            <form onSubmit={handleReportSubmit} className="space-y-4">
              {reportError && (
                <p
                  role="alert"
                  className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
                >
                  {reportError}
                </p>
              )}
              <div>
                <label
                  htmlFor="rep-reason"
                  className="block text-xs font-medium text-[var(--color-muted)] mb-1"
                >
                  سبب البلاغ
                </label>
                <select
                  id="rep-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-[var(--color-ink)]"
                >
                  <option value="بيانات غير مطابقة">بيانات أو صور غير مطابقة</option>
                  <option value="سعر وهمي أو مضلل">سعر وهمي أو مضلل</option>
                  <option value="إعلان مكرر">إعلان مكرر</option>
                  <option value="مخالفة لشروط السوق">مخالفة لشروط السوق</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rep-details"
                  className="block text-xs font-medium text-[var(--color-muted)] mb-1"
                >
                  تفاصيل إضافية
                </label>
                <textarea
                  id="rep-details"
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="اكتب ملاحظتك لمشرفي المنصة..."
                  className="w-full p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/75"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-muted)] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#3D2E20] hover:bg-[#2F2418] dark:bg-[#C79A54] dark:hover:bg-[#D4AA68] text-white dark:text-[#1A140D] text-sm font-semibold cursor-pointer"
                >
                  إرسال البلاغ
                </button>
              </div>
            </form>
          )}
        </Modal>

        {/* Fullscreen Accessible Lightbox Modal for Photo Inspection */}
        <ImageLightbox
          open={lightboxOpen && activeMedia?.kind === 'image'}
          images={images}
          currentIndex={activeImageIndex}
          title={listing.title}
          onClose={() => setLightboxOpen(false)}
          onChangeIndex={(nextImgIdx) => {
            const targetUrl = images[nextImgIdx]?.url;
            const mappedIdx = galleryItems.findIndex(
              (g) => g.kind === 'image' && g.url === targetUrl
            );
            setActiveMediaIdx(mappedIdx >= 0 ? mappedIdx : nextImgIdx);
          }}
          returnFocusRef={zoomBtnRef}
        />

        <MarkSoldModal
          open={markSoldOpen}
          onClose={() => setMarkSoldOpen(false)}
          listing={listing}
          commissionSettings={commissionSettings}
          commissionEligibility={commissionEligibility}
          onSoldComplete={async () => {
            await onRefreshData?.();
          }}
          onTransferSubmitted={async () => {
            await onRefreshData?.();
          }}
          onNotify={onNotify}
        />

        {localToast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-50 bg-[#3D2E20] text-white dark:bg-[#C79A54] dark:text-[#1A140D] px-5 py-3 rounded-xl shadow-lg text-sm font-medium border border-[var(--color-border)]/50 text-center sm:text-right"
          >
            {localToast}
          </div>
        )}
      </div>
    </section>
  );
}
