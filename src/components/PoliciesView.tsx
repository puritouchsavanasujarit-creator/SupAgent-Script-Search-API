import React, { useEffect, useState } from 'react';
import {
  Building2,
  Calculator,
  Check,
  Copy,
  MapPin,
  Phone,
  Search,
  Truck,
} from 'lucide-react';
import type {
  BrandProfile,
  HospitalRule,
  ShippingQuote,
} from '../types/script';

export const PoliciesView: React.FC = () => {
  const [brand, setBrand] = useState<'PMF' | 'UB'>('PMF');
  const [distanceKm, setDistanceKm] = useState<string>('12');
  const [orderTotal, setOrderTotal] = useState<string>('1990');
  const [express2h, setExpress2h] = useState<boolean>(false);
  const [quote, setQuote] = useState<ShippingQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [hospitalQuery, setHospitalQuery] = useState('');
  const [deliveryMode, setDeliveryMode] = useState('ALL');
  const [hospitals, setHospitals] = useState<HospitalRule[]>([]);
  const [hospitalsLoading, setHospitalsLoading] = useState(true);

  const [brands, setBrands] = useState<BrandProfile[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/policies/brands');
        const data = await res.json();
        setBrands(data.brands || []);
      } catch {
        // Ignore
      }
    })();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setQuoteLoading(true);
    const params = new URLSearchParams({
      brand,
      distanceKm: distanceKm || '0',
      orderTotal: orderTotal || '0',
      express2h: String(express2h),
    });
    fetch(`/api/policies/shipping?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data: ShippingQuote) => setQuote(data))
      .catch(() => {})
      .finally(() => setQuoteLoading(false));

    return () => controller.abort();
  }, [brand, distanceKm, orderTotal, express2h]);

  useEffect(() => {
    const controller = new AbortController();
    setHospitalsLoading(true);
    const params = new URLSearchParams();
    if (hospitalQuery.trim()) params.set('q', hospitalQuery.trim());
    if (deliveryMode !== 'ALL') params.set('deliveryMode', deliveryMode);

    fetch(`/api/policies/hospitals?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => setHospitals(data.hospitals || []))
      .catch(() => {})
      .finally(() => setHospitalsLoading(false));

    return () => controller.abort();
  }, [hospitalQuery, deliveryMode]);

  const copyValue = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((p) => (p === key ? null : p)), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Split: Shipping Calculator + Brand Profiles */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Shipping Calculator */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <Calculator className="h-5 w-5 text-emerald-700" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                คำนวณค่าจัดส่งอัตโนมัติ (PMF / UB)
              </h2>
              <p className="text-xs text-slate-500">
                อ้างอิงเกณฑ์ระยะทาง ยอดสั่งซื้อ และรถห้องเย็นจากคู่มือปฏิบัติงาน
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                แบรนด์
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                {(['PMF', 'UB'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(b)}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      brand === b
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                ระยะทาง (กม.)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                ยอดสั่งซื้อ (บาท)
              </label>
              <input
                type="number"
                min={0}
                step="50"
                value={orderTotal}
                onChange={(e) => setOrderTotal(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          {brand === 'UB' && (
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={express2h}
                onChange={(e) => setExpress2h(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
              />
              <span>จัดส่งด่วนภายใน 2 ชั่วโมง / รับภายในวัน (+200 บาท)</span>
            </label>
          )}

          {quote && (
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500">{quote.channel}</div>
                  <div className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
                    {quoteLoading ? '...' : `${quote.shipping_fee.toLocaleString('th-TH')} บาท`}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <div>{quote.estimated_eta}</div>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-600">{quote.explanation}</p>

              <div className="mt-3 border-t border-slate-200 pt-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs leading-relaxed text-slate-800">
                    {quote.customer_script}
                  </p>
                  <button
                    type="button"
                    onClick={() => void copyValue(quote.customer_script, 'quote')}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-700 whitespace-nowrap"
                  >
                    {copiedKey === 'quote' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        <span>คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>คัดลอกข้อความ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Brand Accounts & Store Reference */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <Truck className="h-5 w-5 text-emerald-700" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                ข้อมูลบัญชีชำระเงินและหน้าร้าน (PMF & UB)
              </h2>
              <p className="text-xs text-slate-500">
                คลิกคัดลอกเลขบัญชีหรือเวลาทำการเพื่อส่งให้ลูกค้าได้ทันที
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-200">
            {brands.map((b) => (
              <div key={b.code} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {b.code} · {b.name}
                    </div>
                    <div className="text-xs text-slate-500">{b.legal_name}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void copyValue(
                        `${b.bank_name} ${b.legal_name} เลขที่บัญชี ${b.account_number}`,
                        `acct-${b.code}`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-800 hover:border-emerald-700 hover:text-emerald-700 tabular-nums whitespace-nowrap"
                  >
                    {copiedKey === `acct-${b.code}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {b.bank_name} {b.account_number}
                    </span>
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="font-mono tabular-nums">{b.phone}</span>
                  </div>
                  <div>บัตรเครดิต: {b.credit_card_fee}</div>
                  <div className="sm:col-span-2">{b.hours_weekday} · {b.hours_weekend}</div>
                  <div className="sm:col-span-2 text-slate-500">
                    โปรสมาชิก: {b.first_time_member_promo}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Hospital Delivery Rules Directory */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-emerald-700" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                คู่มือการจัดส่งโรงพยาบาล ({hospitals.length} แห่ง)
              </h2>
              <p className="text-xs text-slate-500">
                ตรวจสอบจุดส่งสินค้า (Drop Point / ส่งถึงห้อง / ญาติลงมารับ) และข้อมูลผู้ป่วยที่ต้องขอจากลูกค้า
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={hospitalQuery}
                onChange={(e) => setHospitalQuery(e.target.value)}
                placeholder="ค้นหาชื่อโรงพยาบาล..."
                className="w-60 rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {[
                { key: 'ALL', label: 'ทั้งหมด' },
                { key: 'drop_point', label: 'Drop Point' },
                { key: 'room_allowed', label: 'ส่งถึงห้องได้' },
                { key: 'relative_pickup', label: 'ญาติ/พยาบาลรับ' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setDeliveryMode(tab.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    deliveryMode === tab.key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-3 font-semibold">โรงพยาบาล</th>
                <th className="px-4 py-3 font-semibold">เงื่อนไขการจัดส่ง</th>
                <th className="px-4 py-3 font-semibold">ข้อมูลที่ต้องขอจากลูกค้า</th>
                <th className="px-4 py-3 font-semibold">หมายเหตุ</th>
                <th className="px-6 py-3 text-right font-semibold">คัดลอกแจ้งลูกค้า</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hospitalsLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    กำลังโหลดข้อมูลโรงพยาบาล...
                  </td>
                </tr>
              ) : hospitals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    ไม่พบโรงพยาบาลที่ตรงกับคำค้นหา
                  </td>
                </tr>
              ) : (
                hospitals.map((h) => {
                  const customerMsg =
                    h.delivery_mode === 'room_allowed'
                      ? `สำหรับการจัดส่งที่ ${h.name} ทางร้านสามารถนำส่งถึงห้องผู้ป่วยได้ค่ะ รบกวนขอทราบ ${h.required_info} เพิ่มเติมนะคะ`
                      : h.delivery_mode === 'relative_pickup'
                        ? `ขออภัยค่ะคุณลูกค้า ${h.name} ไม่อนุญาตให้แมสเซนเจอร์นำส่งถึงห้องผู้ป่วยโดยตรงค่ะ ต้องให้ญาติ/พยาบาลลงมารับ ณ จุดรับสินค้า รบกวนขอ ${h.required_info} เพิ่มเติมนะคะ`
                        : `ขออภัยค่ะคุณลูกค้า ${h.name} ไม่อนุญาตให้แมสเซนเจอร์นำส่งถึงห้องผู้ป่วยโดยตรงค่ะ โดยเจ้าหน้าที่โรงพยาบาลจะนำส่งให้ตามรอบ รบกวนขอ ${h.required_info} เพิ่มเติมนะคะ`;

                  return (
                    <tr key={h.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 align-top">
                        <div className="font-medium text-slate-900">{h.name}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>{h.address}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            h.delivery_mode === 'room_allowed'
                              ? 'text-emerald-700'
                              : h.delivery_mode === 'relative_pickup'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {h.delivery_mode_label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-slate-700">
                        {h.required_info}
                      </td>
                      <td className="px-4 py-3.5 align-top text-slate-500">
                        {h.notes}
                      </td>
                      <td className="px-6 py-3.5 text-right align-top">
                        <button
                          type="button"
                          onClick={() => void copyValue(customerMsg, h.id)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-700 whitespace-nowrap"
                        >
                          {copiedKey === h.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-700" />
                              <span>คัดลอกแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>คัดลอก</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
