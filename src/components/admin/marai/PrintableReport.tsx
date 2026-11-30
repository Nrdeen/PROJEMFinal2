import React from 'react';
import { CommissionTransaction, ListingItem } from './data/dashboardData';

interface PrintableReportProps {
  listings: ListingItem[];
  transactions: CommissionTransaction[];
  totalUsers: number;
  commissionRate: number;
}

export const PrintableReport: React.FC<PrintableReportProps> = ({
  listings,
  transactions,
  totalUsers,
  commissionRate,
}) => {
  const totalMarketValue = listings.reduce((sum, l) => sum + l.price, 0);
  const collectedCommissions = transactions
    .filter((t) => t.status === 'محصل')
    .reduce((sum, t) => sum + t.commissionAmount, 0);
  const approvedCount = listings.filter((l) => l.status === 'approved').length;

  return (
    <div dir="rtl" className="hidden print:block bg-white p-6 text-[#1A140D]">
      {/* Report Header */}
      <div className="flex items-center justify-between border-b-2 border-[#3D2E20] pb-4">
        <div>
          <h1 className="font-display text-xl font-extrabold text-[#1A140D]">
            مِرباح — التقرير التنفيذي لسوق المواشي السعودية
          </h1>
          <p className="mt-1 text-xs text-[#5C5348]">
            ملخص الإعلانات والسلالات والعمولات المالية بالريال السعودي
          </p>
        </div>
        <div className="text-left text-xs text-[#5C5348]">
          <p className="font-bold text-[#7A582B]">تاريخ التقرير</p>
          <p>الأحد، 29 نوفمبر 2026</p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="mt-5 grid grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#E7E2DB] p-3">
          <span className="text-[11px] font-bold text-[#5C5348]">المربون والمستخدمون</span>
          <p className="mt-1 text-lg font-extrabold text-[#1A140D] tabular-nums">{totalUsers}</p>
        </div>
        <div className="rounded-xl border border-[#E7E2DB] p-3">
          <span className="text-[11px] font-bold text-[#5C5348]">إجمالي الإعلانات</span>
          <p className="mt-1 text-lg font-extrabold text-[#1A140D] tabular-nums">
            {listings.length} ({approvedCount} معتمد)
          </p>
        </div>
        <div className="rounded-xl border border-[#E7E2DB] p-3">
          <span className="text-[11px] font-bold text-[#5C5348]">القيمة السوقية للعروض</span>
          <p className="mt-1 text-lg font-extrabold text-[#7A582B] tabular-nums">
            {totalMarketValue.toLocaleString('en-US')} ر.س
          </p>
        </div>
        <div className="rounded-xl border border-[#E7E2DB] p-3">
          <span className="text-[11px] font-bold text-[#5C5348]">
            العمولات المحصلة ({commissionRate}%)
          </span>
          <p className="mt-1 text-lg font-extrabold text-[#7A582B] tabular-nums">
            {collectedCommissions.toLocaleString('en-US')} ر.س
          </p>
        </div>
      </div>

      {/* Listings Table */}
      <div className="mt-6">
        <h2 className="mb-2 text-sm font-extrabold text-[#1A140D]">
          سجل إعلانات السوق ({listings.length})
        </h2>
        <table className="w-full border-collapse text-right text-[11px]">
          <thead>
            <tr className="border-b border-[#E7E2DB] bg-[#F5EFE4] text-[#3D2E20]">
              <th className="p-2">رمز السلالة</th>
              <th className="p-2">الإعلان</th>
              <th className="p-2">الفئة والسلالة</th>
              <th className="p-2">المربي</th>
              <th className="p-2">المدينة</th>
              <th className="p-2">السعر</th>
              <th className="p-2">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2DB]">
            {listings.map((item) => (
              <tr key={item.id}>
                <td className="p-2 font-mono-code font-bold text-[#7A582B]">
                  {item.pedigreeCode}
                </td>
                <td className="p-2 font-bold">{item.title}</td>
                <td className="p-2">
                  {item.category} · {item.breed}
                </td>
                <td className="p-2">{item.seller}</td>
                <td className="p-2">{item.city}</td>
                <td className="p-2 font-bold tabular-nums">
                  {item.price.toLocaleString('en-US')} ر.س
                </td>
                <td className="p-2">
                  {item.status === 'approved'
                    ? 'معتمد'
                    : item.status === 'pending'
                    ? 'مراجعة'
                    : 'مرفوض'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Commissions Table */}
      <div className="mt-6">
        <h2 className="mb-2 text-sm font-extrabold text-[#1A140D]">
          سجل العمولات والمدفوعات ({transactions.length})
        </h2>
        <table className="w-full border-collapse text-right text-[11px]">
          <thead>
            <tr className="border-b border-[#E7E2DB] bg-[#F5EFE4] text-[#3D2E20]">
              <th className="p-2">رقم العملية</th>
              <th className="p-2">الإعلان</th>
              <th className="p-2">المربي</th>
              <th className="p-2">قيمة الصفقة</th>
              <th className="p-2">العمولة</th>
              <th className="p-2">التاريخ</th>
              <th className="p-2">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2DB]">
            {transactions.map((trx) => (
              <tr key={trx.id}>
                <td className="p-2 font-mono-code font-bold text-[#7A582B]">{trx.id}</td>
                <td className="p-2 font-bold">{trx.listingTitle}</td>
                <td className="p-2">
                  {trx.breederName} · {trx.city}
                </td>
                <td className="p-2 tabular-nums">
                  {trx.saleAmount.toLocaleString('en-US')} ر.س
                </td>
                <td className="p-2 font-bold tabular-nums">
                  {trx.commissionAmount.toLocaleString('en-US')} ر.س
                </td>
                <td className="p-2 font-mono-code">{trx.date}</td>
                <td className="p-2">{trx.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
