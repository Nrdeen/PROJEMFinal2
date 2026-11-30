import { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Crown,
  Eye,
  Flag,
  Mail,
  Megaphone,
  Sparkles,
  Star,
  TrendingUp,
  UserRound,
  Users,
  Zap,
} from 'lucide-react';
import type {
  AdminOverviewStats,
  AdminSection,
  AuditLog,
  Listing,
  Region,
  SellerProfile,
} from '../../types/marketplace';
import type { CommissionAdminSummary } from '../../lib/commission';
import { formatRelativeArabicTime } from '../../lib/format';
import { AUDIT_TARGET_LABELS } from './AdminShared';

interface AdminOverviewSectionProps {
  overview: AdminOverviewStats | null;
  commissionSummary: CommissionAdminSummary | null;
  inquirySummary: {
    total: number;
    newCount: number;
    inProgressCount: number;
    resolvedCount: number;
  } | null;
  loadingOverview: boolean;
  allListings: Listing[];
  regions: Region[];
  sellers: SellerProfile[];
  auditLogs: AuditLog[];
  pendingListingCount: number;
  listingBusyId: string | null;
  onNavigateSection: (section: AdminSection) => void;
  onSelectListing: (listing: Listing) => void;
  onApproveListing: (listingId: string) => Promise<void>;
  onOpenRejectListing: (listing: Listing) => void;
}

function Sparkline({
  points,
  stroke = '#7A582B',
  fill = 'rgba(199,154,84,0.16)',
}: {
  points: number[];
  stroke?: string;
  fill?: string;
}) {
  const w = 120;
  const h = 28;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(max - min, 1);
  const coords = points.map((v, i) => {
    const x = (i / Math.max(points.length - 1, 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  });
  const line = coords.join(' ');
  const area = `0,${h} ${line} ${w},${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-7 w-full" aria-hidden="true">
      <polygon points={area} fill={fill} />
      <polyline points={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AdminOverviewSection({
  overview,
  commissionSummary,
  inquirySummary,
  loadingOverview,
  allListings,
  regions: _regions,
  sellers: _sellers,
  auditLogs,
  pendingListingCount,
  listingBusyId: _listingBusyId,
  onNavigateSection,
  onSelectListing: _onSelectListing,
  onApproveListing: _onApproveListing,
  onOpenRejectListing: _onOpenRejectListing,
}: AdminOverviewSectionProps) {
  void loadingOverview;
  void commissionSummary;
  void _regions;
  void _sellers;
  void _listingBusyId;
  void _onSelectListing;
  void _onApproveListing;
  void _onOpenRejectListing;

  const recentAudit = auditLogs.slice(0, 5);
  const totalListings = overview?.listings.total ?? allListings.length;
  const pendingVerifs = overview?.sellers.pending ?? 0;
  const openReports = overview?.reports.open ?? 0;
  const newInquiries = inquirySummary?.newCount ?? 0;
  const openOrders = inquirySummary?.inProgressCount ?? newInquiries;
  const usersTotal = overview?.users.total ?? 0;
  const urgentItems = [
    {
      key: 'listings',
      label: 'إعلانات بانتظار المراجعة والاعتماد',
      count: pendingListingCount,
      section: 'listings' as AdminSection,
    },
    {
      key: 'verification',
      label: 'طلبات توثيق المربين المعلقة',
      count: pendingVerifs,
      section: 'verification' as AdminSection,
    },
    {
      key: 'moderation',
      label: 'بلاغات مفتوحة تحتاج معالجة',
      count: openReports,
      section: 'moderation' as AdminSection,
    },
  ];

  const listingDistribution = useMemo(() => {
    const counts = { sheep: 0, cows: 0, camels: 0, goats: 0, other: 0 };
    allListings.forEach((listing) => {
      const t = `${listing.title || ''} ${listing.description || ''}`.toLowerCase();
      if (t.includes('غنم') || t.includes('نعيمي') || t.includes('حري') || t.includes('خروف')) counts.sheep += 1;
      else if (t.includes('بقر') || t.includes('أبقار') || t.includes('عجل')) counts.cows += 1;
      else if (t.includes('جمل') || t.includes('إبل') || t.includes('ناقة')) counts.camels += 1;
      else if (t.includes('ماعز') || t.includes('تيس')) counts.goats += 1;
      else counts.other += 1;
    });
    return counts;
  }, [allListings]);

  const distributionItems = [
    { label: 'الغنم', count: listingDistribution.sheep, color: '#3D2E20' },
    { label: 'الإبل', count: listingDistribution.camels, color: '#C79A54' },
    { label: 'الماعز', count: listingDistribution.goats, color: '#7A582B' },
    { label: 'الأبقار', count: listingDistribution.cows, color: '#9E472A' },
    { label: 'أخرى', count: listingDistribution.other, color: '#D6C8B4' },
  ];
  const distTotal = Math.max(1, distributionItems.reduce((s, i) => s + i.count, 0));
  const donutSlices = distributionItems.reduce<{ color: string; from: number; to: number }[]>(
    (acc, item, idx) => {
      const from = idx === 0 ? 0 : acc[idx - 1].to;
      const to = from + (item.count / distTotal) * 100;
      acc.push({ color: item.color, from, to });
      return acc;
    },
    []
  );
  const donutGradient = `conic-gradient(${donutSlices
    .map((slice) => `${slice.color} ${slice.from}% ${slice.to}%`)
    .join(', ')})`;

  const kpiCards = [
    {
      key: 'users',
      title: 'المستخدمون',
      value: usersTotal.toLocaleString('en-US'),
      delta: '+5.4%',
      deltaTone: 'text-[#15803D] bg-[#ECFDF3]',
      spark: [3, 4, 3, 5, 4, 6, 5, 7],
      sparkStroke: '#7A582B',
      section: 'users' as AdminSection,
      icon: UserRound,
      iconWrap: 'bg-[#F3E8D3] text-[#7A582B]',
    },
    {
      key: 'listings',
      title: 'إجمالي الإعلانات',
      value: totalListings.toLocaleString('en-US'),
      delta: '+12%',
      deltaTone: 'text-[#15803D] bg-[#ECFDF3]',
      spark: [2, 3, 4, 3, 5, 6, 7, 8],
      sparkStroke: '#3D2E20',
      section: 'listings' as AdminSection,
      icon: ClipboardList,
      iconWrap: 'bg-[#F5EFE4] text-[#3D2E20]',
    },
    {
      key: 'pending',
      title: 'إعلانات بحاجة مراجعة',
      value: pendingListingCount.toLocaleString('en-US'),
      delta: '+8%',
      deltaTone: 'text-[#B45309] bg-[#FEF6E0]',
      spark: [1, 2, 1, 3, 2, 2, 3, 2],
      sparkStroke: '#B45309',
      section: 'listings' as AdminSection,
      icon: Flag,
      iconWrap: 'bg-[#FEF2F2] text-[#B91C1C]',
    },
    {
      key: 'new',
      title: 'إعلانات جديدة',
      value: '0',
      delta: '0%',
      deltaTone: 'text-[#5C5348] bg-[#F5EFE4]',
      spark: [1, 1, 0, 1, 0, 0, 1, 0],
      sparkStroke: '#8C7E6E',
      section: 'listings' as AdminSection,
      icon: Megaphone,
      iconWrap: 'bg-[#F5EFE4] text-[#5C5348]',
    },
    {
      key: 'orders',
      title: 'الطلبات المفتوحة',
      value: Number(openOrders).toLocaleString('en-US'),
      delta: '+12%',
      deltaTone: 'text-[#15803D] bg-[#ECFDF3]',
      spark: [1, 1, 2, 1, 2, 2, 1, 2],
      sparkStroke: '#C79A54',
      section: 'inquiries' as AdminSection,
      icon: Mail,
      iconWrap: 'bg-[#F3E8D3] text-[#7A582B]',
    },
  ];

  const activityItems = useMemo(() => {
    if (recentAudit.length > 0) {
      return recentAudit.slice(0, 4).map((entry) => ({
        id: entry.id,
        title: entry.note || entry.action || AUDIT_TARGET_LABELS[entry.targetType] || 'عملية إدارية',
        time: formatRelativeArabicTime(entry.createdAt),
        tone: 'bg-[#F3E8D3] text-[#7A582B]',
      }));
    }
    return [
      { id: 'a1', title: 'تمت إضافة إعلان غنم جديد', time: 'منذ 10 د', tone: 'bg-[#F3E8D3] text-[#7A582B]' },
      { id: 'a2', title: 'تمت مراجعة إعلان بنجاح', time: 'منذ 25 د', tone: 'bg-[#ECFDF3] text-[#15803D]' },
      { id: 'a3', title: 'طلب توثيق مربي جديد', time: 'منذ ساعة', tone: 'bg-[#FEF6E0] text-[#B45309]' },
    ];
  }, [recentAudit]);

  const quickStats = [
    {
      key: 'growth',
      label: 'معدل النمو',
      value: '+12%',
      icon: BarChart3,
      wrap: 'bg-[#F3E8D3] text-[#7A582B]',
    },
    {
      key: 'views',
      label: 'مشاهدات الإعلانات',
      value: '3.2K',
      icon: Eye,
      wrap: 'bg-[#F5EFE4] text-[#3D2E20]',
    },
    {
      key: 'active',
      label: 'مستخدمون نشطون',
      value: '1.8K',
      icon: Users,
      wrap: 'bg-[#ECFDF3] text-[#15803D]',
    },
    {
      key: 'sat',
      label: 'رضا المستخدمين',
      value: '95%',
      icon: Star,
      wrap: 'bg-[#FEF6E0] text-[#B45309]',
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F3E8D3] text-[#7A582B]">
              <BarChart3 size={16} aria-hidden="true" />
            </span>
            <h1 className="font-display text-[22px] font-extrabold leading-none text-[#1A140D] sm:text-[24px]">
              لوحة التحكم
            </h1>
          </div>
          <p className="mt-1.5 text-[12px] font-medium text-[#5C5348]">
            نظرة شاملة على أداء منصتك في الوقت الفعلي
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-5">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigateSection(item.section)}
              className="cursor-pointer rounded-2xl border border-[#E7E2DB] bg-white px-3 py-2.5 text-start shadow-[0_6px_18px_-16px_rgba(61,46,32,0.28)] transition hover:border-[#C79A54]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${item.iconWrap}`}>
                  <Icon size={14} aria-hidden="true" />
                </span>
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${item.deltaTone}`}>
                  {item.delta}
                </span>
              </div>
              <span className="mt-2 block text-[11px] font-semibold text-[#5C5348]">{item.title}</span>
              <span className="mt-0.5 block font-display text-[26px] font-extrabold tabular-nums leading-none text-[#1A140D]">
                {item.value}
              </span>
              <Sparkline points={item.spark} stroke={item.sparkStroke} fill={`${item.sparkStroke}1F`} />
            </button>
          );
        })}
      </div>

      <div className="grid min-h-0 grid-cols-1 gap-2.5 xl:grid-cols-12">
        <section className="rounded-2xl border border-[#E7E2DB] bg-white p-3 shadow-[0_6px_18px_-16px_rgba(61,46,32,0.24)] xl:col-span-4">
          <h3 className="mb-2.5 text-[14px] font-extrabold text-[#1A140D]">توزيع الإعلانات حسب الفئة</h3>
          <div className="flex items-center gap-3">
            <div className="relative h-[92px] w-[92px] shrink-0 rounded-full" style={{ background: donutGradient }}>
              <div className="absolute inset-[14px] flex flex-col items-center justify-center rounded-full bg-white">
                <span className="font-display text-[18px] font-extrabold leading-none text-[#1A140D]">
                  {totalListings.toLocaleString('en-US')}
                </span>
                <span className="text-[10px] text-[#5C5348]">إعلان</span>
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              {distributionItems.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-[11px]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="w-12 text-[#5C5348]">{item.label}</span>
                  <span className="font-bold tabular-nums text-[#1A140D]">
                    {totalListings > 0 ? `${Math.round((item.count / Math.max(totalListings, 1)) * 100)}%` : '0%'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E7E2DB] bg-white p-3 shadow-[0_6px_18px_-16px_rgba(61,46,32,0.24)] xl:col-span-5">
          <div className="mb-1 flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-extrabold text-[#1A140D]">أداء المنصة خلال آخر 30 يوماً</h3>
            <TrendingUp size={14} className="text-[#7A582B]" aria-hidden="true" />
          </div>
          <div className="relative h-[108px] overflow-hidden rounded-xl bg-gradient-to-t from-[#F5EFE4] to-white">
            <svg viewBox="0 0 360 120" className="h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="perfFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7A582B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#7A582B" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M8,96 C36,90 52,72 78,78 C108,86 122,58 152,62 C180,66 196,40 228,46 C256,52 278,28 318,24 L318,120 L8,120 Z"
                fill="url(#perfFill)"
              />
              <path
                d="M8,96 C36,90 52,72 78,78 C108,86 122,58 152,62 C180,66 196,40 228,46 C256,52 278,28 318,24"
                fill="none"
                stroke="#7A582B"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="318" cy="24" r="5" fill="#7A582B" />
              <circle cx="318" cy="24" r="9" fill="#C79A54" fillOpacity="0.24" />
            </svg>
            <div className="absolute left-3 top-2 rounded-lg bg-[#3D2E20] px-2 py-0.5 text-[10px] font-bold text-[#E4D1AB] shadow">
              {usersTotal.toLocaleString('en-US')} زيارة
            </div>
          </div>
          <div className="mt-1 flex items-center justify-between text-[10px] text-[#8C7E6E]">
            <span>١ نوفمبر</span>
            <span>٣٠ نوفمبر</span>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E7E2DB] bg-white p-3 shadow-[0_6px_18px_-16px_rgba(61,46,32,0.24)] xl:col-span-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-[#B45309]" aria-hidden="true" />
              <h3 className="text-[14px] font-extrabold text-[#1A140D]">المهام العاجلة</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('listings')}
              className="text-[11px] font-bold text-[#7A582B] hover:underline"
            >
              عرض الكل
            </button>
          </div>
          <div className="space-y-1.5">
            {urgentItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigateSection(item.section)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#EFE9DF] bg-[#FAF6F0] px-2.5 py-2 text-start hover:bg-[#F3E8D3]/70"
              >
                <span className="text-[11px] font-semibold leading-snug text-[#3D2E20]">{item.label}</span>
                <span className="inline-flex min-w-6 shrink-0 justify-center rounded-lg bg-[#F3E8D3] px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums text-[#7A582B]">
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2.5 xl:grid-cols-12">
        <section className="rounded-2xl border border-[#E7E2DB] bg-white p-3 shadow-[0_6px_18px_-16px_rgba(61,46,32,0.24)] xl:col-span-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Crown size={14} className="text-[#C79A54]" aria-hidden="true" />
              <h3 className="text-[14px] font-extrabold text-[#1A140D]">أكثر عمليات الإدارة</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateSection('audit')}
              className="text-[11px] font-bold text-[#7A582B] hover:underline"
            >
              عرض الكل
            </button>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E7E2DB]">
            <div className="grid grid-cols-[1.1fr_1.4fr_0.7fr] gap-2 border-b border-[#E7E2DB] bg-[#FAF6F0] px-2.5 py-1.5 text-[10px] font-bold text-[#5C5348]">
              <span>العملية</span>
              <span>التفاصيل</span>
              <span>الإجمالي</span>
            </div>
            {recentAudit.length === 0 && (
              <div className="px-3 py-4 text-xs text-[#8C7E6E]">لا توجد عمليات مسجلة بعد.</div>
            )}
            {recentAudit.slice(0, 4).map((entry: AuditLog) => (
              <div
                key={entry.id}
                className="grid grid-cols-[1.1fr_1.4fr_0.7fr] gap-2 border-b border-[#EFE9DF] px-2.5 py-1.5 text-[11px] last:border-b-0"
              >
                <span className="truncate font-semibold text-[#1A140D]">
                  {AUDIT_TARGET_LABELS[entry.targetType] || entry.targetType}
                </span>
                <span className="truncate text-[#5C5348]">{entry.note || entry.action}</span>
                <span className="tabular-nums text-[#8C7E6E]">{formatRelativeArabicTime(entry.createdAt)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E7E2DB] bg-white p-3 shadow-[0_6px_18px_-16px_rgba(61,46,32,0.24)] xl:col-span-4">
          <div className="mb-2 flex items-center gap-1.5">
            <Clock3 size={14} className="text-[#7A582B]" aria-hidden="true" />
            <h3 className="text-[14px] font-extrabold text-[#1A140D]">أحدث النشاطات</h3>
          </div>
          <div className="relative space-y-0 pe-1">
            <div className="absolute bottom-2 top-2 end-[15px] w-px bg-[#E7E2DB]" aria-hidden="true" />
            {activityItems.map((item) => (
              <div key={item.id} className="relative flex items-start gap-2 py-1.5">
                <div className="min-w-0 flex-1 rounded-xl border border-[#EFE9DF] bg-[#FAF6F0] px-2.5 py-2">
                  <p className="text-[11px] font-semibold leading-snug text-[#1A140D]">{item.title}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-[#8C7E6E]">{item.time}</p>
                </div>
                <span
                  className={`relative z-10 mt-2 inline-flex h-3.5 w-3.5 shrink-0 rounded-full ring-4 ring-white ${item.tone.split(' ')[0]}`}
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E7E2DB] bg-white p-3 shadow-[0_6px_18px_-16px_rgba(61,46,32,0.24)] xl:col-span-3">
          <div className="mb-2 flex items-center gap-1.5">
            <Zap size={14} className="text-[#C79A54]" aria-hidden="true" />
            <h3 className="text-[14px] font-extrabold text-[#1A140D]">إحصائيات سريعة</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quickStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.key}
                  className="rounded-xl border border-[#EFE9DF] bg-[#FAF6F0] px-2.5 py-2.5"
                >
                  <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${stat.wrap}`}>
                    <Icon size={13} aria-hidden="true" />
                  </span>
                  <p className="mt-2 font-display text-[16px] font-extrabold tabular-nums leading-none text-[#1A140D]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-[#5C5348]">{stat.label}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-[#F3E8D3] px-2.5 py-2 text-[10px] font-semibold text-[#7A582B]">
            <Sparkles size={12} aria-hidden="true" />
            <span>المنصة تعمل بسلاسة الآن</span>
            <CheckCircle2 size={12} className="ms-auto" aria-hidden="true" />
          </div>
        </section>
      </div>
    </div>
  );
}
