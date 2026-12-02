/**
 * Golden tests for calculateShippingQuote().
 *
 * อ้างอิงนโยบายจากเอกสารต้นทางใน public/assets/aistudio/ (หน้า "ค่าขนส่ง" / "ราคาค่าจัดส่ง"):
 *   PMF: 1-10 กม. ครบ 1,500 ฟรี / ไม่ถึง 59 บาท · 11-25 กม. 159 บาท (ครบ 4,000 ฟรี)
 *        · เกิน 25 กม. กม. ละ 10 บาท + 159 บาท (เอกสารยกตัวอย่าง 30 กม. = 209 บาท)
 *        · เกิน 60 กม. รถห้องเย็น Inter Express 450 บาท/ชิ้น
 *   UB:  ส่งฟรีไม่เกิน 30 กม. · 31-40 กม. 200 บาท · ด่วนภายใน 2 ชม. เพิ่ม 200 บาท
 *        · เกิน 40.1 กม. Inter Express 200 บาท
 */

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { calculateShippingQuote } from './pdfData.ts';

type GoldenCase = {
  name: string;
  brand: 'PMF' | 'UB';
  distanceKm: number;
  orderTotal: number;
  express2h?: boolean;
  expectFee: number;
  expectFree: boolean;
  expectExpress2h?: boolean;
  /** คำที่ต้องปรากฏในช่องทางจัดส่ง (ถ้าไม่ระบุ = ไม่ตรวจ) */
  expectChannelIncludes?: string;
};

const GOLDEN_CASES: GoldenCase[] = [
  // ── PMF: 1–10 กม. ─────────────────────────────────────────────
  { name: 'PMF 10 กม. ยอด 1,500 บาท (ขอบช่วง + พอดีเกณฑ์) → ฟรี', brand: 'PMF', distanceKm: 10, orderTotal: 1500, expectFee: 0, expectFree: true },
  { name: 'PMF 5 กม. ยอด 1,499 บาท (ใต้เกณฑ์) → 59', brand: 'PMF', distanceKm: 5, orderTotal: 1499, expectFee: 59, expectFree: false },
  { name: 'PMF 10.5 กม. (ข้ามช่วง) → 159', brand: 'PMF', distanceKm: 10.5, orderTotal: 1000, expectFee: 159, expectFree: false },

  // ── PMF: 11–25 กม. ────────────────────────────────────────────
  { name: 'PMF 11 กม. ยอด 3,999 บาท → 159', brand: 'PMF', distanceKm: 11, orderTotal: 3999, expectFee: 159, expectFree: false },
  { name: 'PMF 25 กม. ยอด 4,000 บาท (ขอบช่วง + พอดีเกณฑ์) → ฟรี', brand: 'PMF', distanceKm: 25, orderTotal: 4000, expectFee: 0, expectFree: true },

  // ── PMF: เกิน 25 กม. = 159 + กม.ละ 10 (ปัดขึ้นเป็นกิโลเมตรเต็ม) ──
  { name: 'PMF 25.5 กม. → 169 (ปัดขึ้น 1 กม.)', brand: 'PMF', distanceKm: 25.5, orderTotal: 2000, expectFee: 169, expectFree: false },
  { name: 'PMF 30 กม. ยอด 2,000 บาท → 209 (ตัวอย่างในเอกสาร)', brand: 'PMF', distanceKm: 30, orderTotal: 2000, expectFee: 209, expectFree: false },
  { name: 'PMF 30 กม. ยอด 4,000 บาท → 50 (ฟรี 159 คิดเฉพาะส่วนเกิน)', brand: 'PMF', distanceKm: 30, orderTotal: 4000, expectFee: 50, expectFree: true },
  { name: 'PMF 60 กม. (ขอบบนมอเตอร์ไซค์) → 509', brand: 'PMF', distanceKm: 60, orderTotal: 1000, expectFee: 509, expectFree: false },

  // ── PMF: เกิน 60 กม. → Inter Express 450 (ไม่สนยอด) ───────────
  {
    name: 'PMF 60.1 กม. ยอด 5,000 บาท → 450 Inter Express',
    brand: 'PMF',
    distanceKm: 60.1,
    orderTotal: 5000,
    expectFee: 450,
    expectFree: false,
    expectChannelIncludes: 'Inter Express',
  },
  {
    name: 'PMF 5 กม. ระบุด่วน 2 ชม. → ยังคิด 59 และ express_2h=false (PMF ไม่มีบริการนี้)',
    brand: 'PMF',
    distanceKm: 5,
    orderTotal: 1000,
    express2h: true,
    expectFee: 59,
    expectFree: false,
    expectExpress2h: false,
  },

  // ── UB: ≤ 30 กม. ฟรี / ด่วน 2 ชม. เพิ่ม 200 ───────────────────
  { name: 'UB 30 กม. (ขอบบนช่วงฟรี) ยอด 0 บาท → ฟรี', brand: 'UB', distanceKm: 30, orderTotal: 0, expectFee: 0, expectFree: true },
  { name: 'UB 30 กม. + ด่วน 2 ชม. → 200', brand: 'UB', distanceKm: 30, orderTotal: 100, express2h: true, expectFee: 200, expectFree: false, expectExpress2h: true },

  // ── UB: 31–40 กม. 200 บาท / ด่วนรวม 400 ──────────────────────
  { name: 'UB 30.1 กม. (ข้ามช่วง) → 200', brand: 'UB', distanceKm: 30.1, orderTotal: 500, expectFee: 200, expectFree: false },
  { name: 'UB 35 กม. + ด่วน 2 ชม. → 400', brand: 'UB', distanceKm: 35, orderTotal: 1000, express2h: true, expectFee: 400, expectFree: false, expectExpress2h: true },

  // ── UB: 40.1–60 กม. ส่งในวัน 400 / ไม่งั้น Inter Express 200 ──
  { name: 'UB 40.1 กม. ขอส่งภายในวัน → 400', brand: 'UB', distanceKm: 40.1, orderTotal: 1000, express2h: true, expectFee: 400, expectFree: false, expectExpress2h: true },
  {
    name: 'UB 40.1 กม. ไม่ขอส่งภายในวัน → 200 Inter Express',
    brand: 'UB',
    distanceKm: 40.1,
    orderTotal: 1000,
    expectFee: 200,
    expectFree: false,
    expectChannelIncludes: 'Inter Express',
  },
  {
    name: 'UB 61 กม. ขอส่งภายในวัน → 200 Inter Express (ด่วนใช้ได้ถึง 60 กม.)',
    brand: 'UB',
    distanceKm: 61,
    orderTotal: 1000,
    express2h: true,
    expectFee: 200,
    expectFree: false,
    expectExpress2h: false,
    expectChannelIncludes: 'Inter Express',
  },
  {
    // เอกสารระบุ "ต่างจังหวัดไกล 450 บาท" แต่โค้ดปัจจุบันคิด 200 บาทในเส้นทางนี้
    // ล็อกพฤติกรรมจริงไว้ เพื่อให้การเปลี่ยนนโยบายในอนาคตเป็นการแก้ที่รู้ตัว
    name: 'UB 200 กม. → 200 ตามโค้ดปัจจุบัน (ยังไม่คิดเรตต่างจังหวัด 450)',
    brand: 'UB',
    distanceKm: 200,
    orderTotal: 1000,
    expectFee: 200,
    expectFree: false,
    expectChannelIncludes: 'Inter Express',
  },
];

describe('calculateShippingQuote — golden cases จากเอกสารนโยบาย', () => {
  for (const testCase of GOLDEN_CASES) {
    test(testCase.name, () => {
      const quote = calculateShippingQuote({
        brand: testCase.brand,
        distanceKm: testCase.distanceKm,
        orderTotal: testCase.orderTotal,
        express2h: testCase.express2h,
      });

      assert.equal(quote.shipping_fee, testCase.expectFee, 'shipping_fee');
      assert.equal(quote.free_shipping_applied, testCase.expectFree, 'free_shipping_applied');
      if (testCase.expectExpress2h !== undefined) {
        assert.equal(quote.express_2h, testCase.expectExpress2h, 'express_2h');
      }
      if (testCase.expectChannelIncludes) {
        assert.ok(
          quote.channel.includes(testCase.expectChannelIncludes),
          `channel ควรมี "${testCase.expectChannelIncludes}" แต่ได้ "${quote.channel}"`,
        );
      }
    });
  }
});

describe('calculateShippingQuote — เคสขอบของ input', () => {
  test('ระยะทางติดลบหรือ NaN ถูกปรับเป็น 0 กม.', () => {
    for (const distanceKm of [-5, Number.NaN]) {
      const quote = calculateShippingQuote({ brand: 'PMF', distanceKm, orderTotal: 1000 });
      assert.equal(quote.distance_km, 0);
      assert.equal(quote.shipping_fee, 59);
    }
  });

  test('ยอดสั่งซื้อติดลบหรือ NaN ถือเป็น 0 บาท (ไม่ได้สิทธิ์ส่งฟรี)', () => {
    for (const orderTotal of [-100, Number.NaN]) {
      const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal });
      assert.equal(quote.order_total, 0);
      assert.equal(quote.shipping_fee, 59);
      assert.equal(quote.free_shipping_applied, false);
    }
  });

  test('ทุกช่วงระยะทาง: ค่าส่งไม่ติดลบ/ไม่ NaN, ธงส่งฟรีสอดคล้อง, ข้อความครบ', () => {
    const distances = [0, 0.5, 1, 10, 10.1, 25, 25.1, 40, 40.1, 60, 60.1, 120];
    const totals = [0, 100, 1499, 1500, 3999, 4000, 9999];

    for (const brand of ['PMF', 'UB'] as const) {
      for (const distanceKm of distances) {
        for (const orderTotal of totals) {
          for (const express2h of [false, true]) {
            const quote = calculateShippingQuote({ brand, distanceKm, orderTotal, express2h });
            const label = `${brand} ${distanceKm} กม. ${orderTotal} บาท express=${express2h}`;

            assert.ok(
              Number.isFinite(quote.shipping_fee) && quote.shipping_fee >= 0,
              `ค่าส่งไม่ถูกต้อง: ${label} → ${quote.shipping_fee}`,
            );
            // หมายเหตุ: PMF เกิน 25 กม. ที่ยอดครบ 4,000 จะได้ธงฟรี = true แต่ยังคิดส่วนเกินกิโลเมตร
            // (ฟรีเฉพาะค่าพื้นฐาน 159) จึงตรวจได้แค่ว่า ค่าส่ง 0 ต้องมีธงฟรี และธง false ต้องมีค่าส่ง
            if (quote.shipping_fee === 0) {
              assert.ok(quote.free_shipping_applied, `ค่าส่ง 0 แต่ธงไม่ฟรี: ${label}`);
            }
            if (!quote.free_shipping_applied) {
              assert.ok(quote.shipping_fee > 0, `ธงไม่ฟรีแต่ค่าส่ง 0: ${label}`);
            }
            assert.ok(quote.customer_script && quote.explanation && quote.estimated_eta, `ข้อความไม่ครบ: ${label}`);
          }
        }
      }
    }
  });
});
