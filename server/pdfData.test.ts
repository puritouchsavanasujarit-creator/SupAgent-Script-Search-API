/**
 * Golden tests for calculateShippingQuote().
 *
 * อ้างอิงนโยบายจากเอกสารต้นทางใน public/assets/aistudio/ (หน้า "ค่าขนส่ง" / "ราคาค่าจัดส่ง"):
 *   PMF: 1-10 กม. ครบ 1,500 ฟรี / ไม่ถึง 59 บาท · 11-25 กม. 159 บาท (ครบ 4,000 ฟรี)
 *        · เกิน 25 กม. กม. ละ 10 บาท + 159 บาท (เอกสารยกตัวอย่าง 30 กม. = 209 บาท)
 *        · เกิน 60 กม. รถห้องเย็น Inter Express 450 บาท/ชิ้น
 *   UB:  ส่งฟรีไม่เกิน 30 กม. · 31-40 กม. 200 บาท · ด่วนภายใน 2 ชม. เพิ่ม 200 บาท
 *        · 40.1-60 กม. Inter Express 200 บาท · เกิน 60 กม. (ต่างจังหวัด) 450 บาท
 */

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { buildOrderReply, fillOrderReplyTemplate } from './orderReply.ts';
import { normalizeSearchText, ScriptDatabase } from './scriptDb.ts';
import {
  ORDER_SUMMARY_ASSUMPTIONS,
  PDF_SUPPLEMENTAL_SCRIPTS,
  POLICY_VERSION,
  calculateOrderSummary,
  calculateShippingQuote,
} from './pdfData.ts';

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
  { name: 'PMF 30 กม. ยอด 4,000 บาท → 50 (ฟรีเฉพาะ 159 ยังมีส่วนเกิน จึงไม่นับเป็นส่งฟรี)', brand: 'PMF', distanceKm: 30, orderTotal: 4000, expectFee: 50, expectFree: false },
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
    name: 'UB 60 กม. (ขอบบนที่ยังส่งภายในวันได้) + ด่วน → 400',
    brand: 'UB',
    distanceKm: 60,
    orderTotal: 1000,
    express2h: true,
    expectFee: 400,
    expectFree: false,
    expectExpress2h: true,
  },

  // ── UB: เกิน 60 กม. = ต่างจังหวัด Inter Express 450 ──────────
  {
    name: 'UB 60.1 กม. ไม่ขอส่งภายในวัน → 450 Inter Express',
    brand: 'UB',
    distanceKm: 60.1,
    orderTotal: 1000,
    expectFee: 450,
    expectFree: false,
    expectChannelIncludes: 'Inter Express',
  },
  {
    name: 'UB 200 กม. → 450 (เรตต่างจังหวัดตามเอกสาร)',
    brand: 'UB',
    distanceKm: 200,
    orderTotal: 1000,
    expectFee: 450,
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
            assert.equal(
              quote.free_shipping_applied,
              quote.shipping_fee === 0,
              `ธงส่งฟรีต้องตรงกับค่าส่ง: ${label}`,
            );
            assert.ok(quote.customer_script && quote.explanation && quote.estimated_eta, `ข้อความไม่ครบ: ${label}`);
          }
        }
      }
    }
  });
});

describe('calculateShippingQuote — Inter Express 450 บาทต่อชิ้น', () => {
  test('PMF 100 กม. 3 ชิ้น → 1,350 บาท', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 100, orderTotal: 2000, quantity: 3 });
    assert.equal(quote.shipping_fee, 1350);
    assert.match(quote.customer_script, /1,350 บาท/);
  });

  test('UB 200 กม. 2 ชิ้น → 900 บาท', () => {
    const quote = calculateShippingQuote({ brand: 'UB', distanceKm: 200, orderTotal: 2000, quantity: 2 });
    assert.equal(quote.shipping_fee, 900);
  });

  test('ไม่ระบุจำนวนชิ้น = 1 ชิ้น → 450 บาท', () => {
    const quote = calculateShippingQuote({ brand: 'UB', distanceKm: 200, orderTotal: 2000 });
    assert.equal(quote.shipping_fee, 450);
  });

  test('จำนวนชิ้น 0, ติดลบ หรือ NaN ถือเป็น 1 ชิ้น', () => {
    for (const quantity of [0, -3, Number.NaN]) {
      const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 100, orderTotal: 0, quantity });
      assert.equal(quote.shipping_fee, 450, `quantity=${quantity}`);
    }
  });

  test('จำนวนชิ้นทศนิยมปัดลง (2.7 → 2 ชิ้น = 900 บาท)', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 100, orderTotal: 0, quantity: 2.7 });
    assert.equal(quote.shipping_fee, 900);
  });
});
describe('calculateShippingQuote — ETA ตามเวลาตัดรอบ (Asia/Bangkok)', () => {
  /** เวลาออเดอร์แบบระบุ offset เวลาไทยชัดเจน จึงไม่ขึ้นกับ timezone ของเครื่องที่รันเทสต์ */
  const at = (hour: number, minute = 0) =>
    `2026-12-02T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+07:00`;

  test('PMF 10:00 (กลางวัน) → ETA ปกติ 2.30 - 3 ชม. ภายในวัน', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000, orderAt: at(10) });
    assert.equal(quote.estimated_eta, 'ภายใน 2.30 - 3 ชั่วโมงหลังชำระเงิน (ตามรอบเวลาทำการ)');
  });

  test('PMF 16:29 ยังทันรอบวันนี้ → ETA ปกติ 2.30 - 3 ชม.', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000, orderAt: at(16, 29) });
    assert.match(quote.estimated_eta, /2\.30 - 3 ชั่วโมง/);
  });

  test('PMF 16:30 (ขอบ) → เช้าวันถัดไป 11:00 น.', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000, orderAt: at(16, 30) });
    assert.equal(quote.estimated_eta, 'เช้าวันถัดไป 11:00 น.');
  });

  test('PMF 17:00 (ช่วง 16:30-18:00) → เช้าวันถัดไป 11:00 น.', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000, orderAt: at(17) });
    assert.equal(quote.estimated_eta, 'เช้าวันถัดไป 11:00 น.');
  });

  test('PMF 18:00 (ขอบ) → เช้าวันถัดไป 10:00 - 10:30 น.', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000, orderAt: at(18) });
    assert.equal(quote.estimated_eta, 'เช้าวันถัดไป 10:00 - 10:30 น.');
  });

  test('PMF 20:00 → เช้าวันถัดไป 10:00 - 10:30 น.', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000, orderAt: at(20) });
    assert.equal(quote.estimated_eta, 'เช้าวันถัดไป 10:00 - 10:30 น.');
  });

  test('PMF ไม่ระบุเวลา → ETA ปกติ 2.30 - 3 ชั่วโมง', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 5, orderTotal: 1000 });
    assert.match(quote.estimated_eta, /2\.30 - 3 ชั่วโมง/);
  });

  test('UB ไม่ระบุเวลา → 3 - 4 ชั่วโมงหลังชำระเงิน', () => {
    const quote = calculateShippingQuote({ brand: 'UB', distanceKm: 10, orderTotal: 1000 });
    assert.match(quote.estimated_eta, /3 - 4 ชั่วโมง/);
  });

  test('UB 10:00 (กลางวัน) → 3 - 4 ชั่วโมงภายในวัน', () => {
    const quote = calculateShippingQuote({ brand: 'UB', distanceKm: 10, orderTotal: 1000, orderAt: at(10) });
    assert.match(quote.estimated_eta, /3 - 4 ชั่วโมง/);
  });

  test('UB 20:00 แม้ขอส่งด่วน 2 ชม. → เลื่อนเป็นเช้าวันถัดไป 10:00 - 10:30 น.', () => {
    const quote = calculateShippingQuote({
      brand: 'UB',
      distanceKm: 10,
      orderTotal: 1000,
      express2h: true,
      orderAt: at(20),
    });
    assert.equal(quote.estimated_eta, 'เช้าวันถัดไป 10:00 - 10:30 น.');
    assert.equal(quote.shipping_fee, 200);
  });

  test('ตัดรอบด้วยเวลาไทย ไม่ใช่ UTC ของเครื่อง: 13:00Z = 20:00 ไทย → เช้าวันถัดไป', () => {
    const quote = calculateShippingQuote({
      brand: 'PMF',
      distanceKm: 5,
      orderTotal: 1000,
      orderAt: '2026-12-02T13:00:00Z',
    });
    assert.equal(quote.estimated_eta, 'เช้าวันถัดไป 10:00 - 10:30 น.');
  });

  test('ตัดรอบด้วยเวลาไทย: 03:00Z = 10:00 ไทย → ยังได้ ETA ปกติ', () => {
    const quote = calculateShippingQuote({
      brand: 'PMF',
      distanceKm: 5,
      orderTotal: 1000,
      orderAt: '2026-12-02T03:00:00Z',
    });
    assert.match(quote.estimated_eta, /2\.30 - 3 ชั่วโมง/);
  });

  test('Inter Express (เกิน 60 กม.) ไม่ขึ้นกับเวลาตัดรอบ → 2 - 3 วัน', () => {
    const quote = calculateShippingQuote({ brand: 'PMF', distanceKm: 100, orderTotal: 1000, orderAt: at(20) });
    assert.match(quote.estimated_eta, /2 - 3 วัน/);
  });

  test('เวลาที่ส่งมาไม่ถูกต้อง (ISO เพี้ยน) → ใช้ ETA ปกติ', () => {
    const quote = calculateShippingQuote({
      brand: 'PMF',
      distanceKm: 5,
      orderTotal: 1000,
      orderAt: 'not-a-date',
    });
    assert.match(quote.estimated_eta, /2\.30 - 3 ชั่วโมง/);
  });
});

describe('calculateOrderSummary — สรุปยอดชำระ', () => {
  test('ตัวอย่างใน PDF: UB 1,150 + บัตรเครดิต 3% + ค่าส่ง 200 = 1,384.5', () => {
    const summary = calculateOrderSummary({
      brand: 'UB',
      productTotal: 1150,
      distanceKm: 35, // 31–40 กม. = 200 บาท
      paymentMethod: 'credit_card',
    });

    assert.equal(summary.shipping_fee, 200);
    assert.equal(summary.credit_card_fee, 34.5);
    assert.equal(summary.total, 1384.5);
    assert.match(summary.breakdown.join(' | '), /ยอดชำระรวม 1,384.5 บาท/);
  });

  test('ค่าธรรมเนียมบัตรคิดเฉพาะยอดสินค้า ไม่รวมค่าส่ง', () => {
    const summary = calculateOrderSummary({
      brand: 'UB',
      productTotal: 1000,
      distanceKm: 35, // 31–40 กม. = 200 บาท (UB ส่งฟรีเฉพาะ ≤30 กม.)
      paymentMethod: 'credit_card',
    });

    assert.equal(summary.shipping_fee, 200);
    assert.equal(summary.credit_card_fee, 30); // 3% ของ 1,000 ไม่ใช่ 3% ของ 1,200
    assert.equal(summary.total, 1230);
  });

  test('PMF ไม่มีค่าธรรมเนียมบัตรเครดิต', () => {
    const summary = calculateOrderSummary({
      brand: 'PMF',
      productTotal: 2000,
      distanceKm: 5,
      paymentMethod: 'credit_card',
    });

    assert.equal(summary.credit_card_fee, 0);
    assert.equal(summary.shipping_fee, 0);
    assert.equal(summary.total, 2000);
  });

  test('โอนเงินไม่คิดค่าธรรมเนียมบัตร', () => {
    const summary = calculateOrderSummary({ brand: 'UB', productTotal: 1150, distanceKm: 35 });
    assert.equal(summary.payment_method, 'transfer');
    assert.equal(summary.credit_card_fee, 0);
    assert.equal(summary.total, 1350);
  });

  test('โปรสมาชิกครั้งแรก PMF: 1,000→50 / 1,500→100 / 2,000→150 / 999→0', () => {
    const cases: Array<[number, number]> = [
      [999, 0],
      [1000, 50],
      [1499, 50],
      [1500, 100],
      [1999, 100],
      [2000, 150],
      [5000, 150],
    ];
    for (const [productTotal, expectedDiscount] of cases) {
      const summary = calculateOrderSummary({
        brand: 'PMF',
        productTotal,
        distanceKm: 0,
        express2h: false,
        firstTimeMember: true,
      });
      assert.equal(summary.first_time_member_discount, expectedDiscount, `ยอด ${productTotal}`);
    }
  });

  test('โปรสมาชิกครั้งแรก UB: 1,290→100 / 1,289→0', () => {
    const at1290 = calculateOrderSummary({ brand: 'UB', productTotal: 1290, distanceKm: 5, firstTimeMember: true });
    const at1289 = calculateOrderSummary({ brand: 'UB', productTotal: 1289, distanceKm: 5, firstTimeMember: true });

    assert.equal(at1290.first_time_member_discount, 100);
    assert.equal(at1289.first_time_member_discount, 0);
  });

  test('ไม่ใช่สมาชิกครั้งแรก (firstTimeMember ไม่ได้ส่ง) → ไม่มีส่วนลด', () => {
    const summary = calculateOrderSummary({ brand: 'PMF', productTotal: 2500, distanceKm: 5 });
    assert.equal(summary.first_time_member_discount, 0);
    assert.equal(summary.total, 2500);
  });

  test('ส่วนลดหักจากยอดสินค้า และค่าธรรมเนียมบัตรคิดจากยอดหลังหักส่วนลด', () => {
    const summary = calculateOrderSummary({
      brand: 'UB',
      productTotal: 1290,
      distanceKm: 5,
      paymentMethod: 'credit_card',
      firstTimeMember: true,
    });

    assert.equal(summary.first_time_member_discount, 100);
    assert.equal(summary.discounted_product_total, 1190);
    assert.equal(summary.credit_card_fee, 35.7); // 3% ของ 1,190
    assert.equal(summary.total, 1225.7);
  });

  test('เกณฑ์ส่งฟรีคิดจากยอดสินค้าก่อนหักส่วนลด', () => {
    const summary = calculateOrderSummary({
      brand: 'PMF',
      productTotal: 1500,
      distanceKm: 5,
      firstTimeMember: true,
    });

    // ยอด 1,500 ครบเกณฑ์ส่งฟรี และได้ส่วนลด 100 → จ่าย 1,400
    assert.equal(summary.first_time_member_discount, 100);
    assert.equal(summary.shipping_fee, 0);
    assert.equal(summary.total, 1400);
  });

  test('ส่งต่อจำนวนชิ้นให้ค่าส่ง Inter Express (100 กม. 2 ชิ้น = 900)', () => {
    const summary = calculateOrderSummary({ brand: 'PMF', productTotal: 3000, distanceKm: 100, quantity: 2 });
    assert.equal(summary.shipping_fee, 900);
    assert.equal(summary.total, 3900);
  });

  test('โบว์ UB ตัวอย่างในสคริปต์ SA-048: 990 + โบว์ 150 = 1,140 (ส่งฟรีใน 30 กม.)', () => {
    const summary = calculateOrderSummary({ brand: 'UB', productTotal: 990, distanceKm: 5, bow: true });

    assert.equal(summary.bow_fee, 150);
    assert.equal(summary.shipping_fee, 0);
    assert.equal(summary.total, 1140);
    assert.match(summary.breakdown.join(' | '), /โบว์สี 150 บาท/);
  });

  test('PMF ขอโบว์ได้แต่ไม่มีค่าใช้จ่ายเพิ่ม (เอกสาร UB เท่านั้นที่ +150)', () => {
    const summary = calculateOrderSummary({ brand: 'PMF', productTotal: 1000, distanceKm: 5, bow: true });

    assert.equal(summary.bow_fee, 0);
    assert.equal(summary.total, 1000 + summary.shipping_fee);
    // ไม่มีค่าใช้จ่ายเพิ่ม → ไม่มีบรรทัดโบว์ในสรุปยอด
    assert.doesNotMatch(summary.breakdown.join(' | '), /โบว์สี/);
  });

  test('ไม่ขอโบว์ → bow_fee 0 และยอดรวมเท่าเดิม', () => {
    const summary = calculateOrderSummary({ brand: 'UB', productTotal: 990, distanceKm: 5 });

    assert.equal(summary.bow_fee, 0);
    assert.equal(summary.total, 990);
    assert.doesNotMatch(summary.breakdown.join(' | '), /โบว์สี/);
    assert.doesNotMatch(summary.breakdown.join(' | '), /การ์ดอวยพร/);
  });

  test('ค่าโบว์ไม่ถูกคิดค่าธรรมเนียมบัตร 3% และไม่ถูกหักส่วนลดสมาชิก', () => {
    const summary = calculateOrderSummary({
      brand: 'UB',
      productTotal: 1290,
      distanceKm: 5,
      paymentMethod: 'credit_card',
      firstTimeMember: true,
      bow: true,
    });

    // 1,290 - 100 (สมาชิกครั้งแรก) + 150 (โบว์) + 0 (ส่งฟรี) + 35.7 (3% ของ 1,190)
    assert.equal(summary.discounted_product_total, 1190);
    assert.equal(summary.bow_fee, 150);
    assert.equal(summary.credit_card_fee, 35.7);
    assert.equal(summary.total, 1375.7);
  });

  test('ยอดติดลบ/NaN ถือเป็น 0 และยอดรวมไม่ติดลบ', () => {
    for (const productTotal of [-500, Number.NaN]) {
      const summary = calculateOrderSummary({ brand: 'UB', productTotal, distanceKm: 5, paymentMethod: 'credit_card' });
      assert.equal(summary.product_total, 0);
      assert.ok(summary.total >= 0);
    }
  });

  test('ยอดรวม = ยอดหลังหักส่วนลด + ค่าส่ง + ค่าธรรมเนียมบัตร เสมอ', () => {
    for (const brand of ['PMF', 'UB'] as const) {
      for (const productTotal of [0, 999, 1290, 1500, 2000, 3500]) {
        for (const distanceKm of [0, 10, 20, 35, 100]) {
          for (const paymentMethod of ['transfer', 'credit_card'] as const) {
            for (const bow of [false, true]) {
              const summary = calculateOrderSummary({
                brand,
                productTotal,
                distanceKm,
                paymentMethod,
                firstTimeMember: true,
                bow,
              });
              assert.equal(
                summary.total,
                Math.round(
                  (summary.discounted_product_total +
                    summary.bow_fee +
                    summary.shipping_fee +
                    summary.credit_card_fee) *
                    100,
                ) / 100,
                `${brand} ${productTotal} บาท ${distanceKm} กม. ${paymentMethod} bow=${bow}`,
              );
              assert.ok(summary.breakdown.length >= 2);
            }
          }
        }
      }
    }
  });
});

describe('buildOrderReply — สคริปต์สรุปยอดพร้อมส่ง + policy_version/assumptions', () => {
  // ใช้เทมเพลตจริงจากคลัง (ไม่แตะ data/ ที่อาจมี override ในเครื่อง)
  const templates = new Map(PDF_SUPPLEMENTAL_SCRIPTS.map((s) => [s.script_id, s]));
  const stubDb = { getScriptById: (id: string) => templates.get(id) };

  test('คลังสคริปต์มีเทมเพลตสรุปยอดของทั้งสองแบรนด์', () => {
    for (const id of ['TPL-001', 'TPL-002']) {
      const tpl = templates.get(id);
      assert.ok(tpl, `ไม่พบเทมเพลต ${id}`);
      assert.equal(tpl.source, 'TEMPLATE');
      assert.match(tpl.script, /\{\{total\}\}/);
    }
  });

  test('PMF: เติมยอดจริงและตัดบรรทัดส่วนลด/ค่าส่งตามเคส', () => {
    const summary = calculateOrderSummary({
      brand: 'PMF',
      productTotal: 1500,
      distanceKm: 5,
      firstTimeMember: true,
    });
    const reply = buildOrderReply(stubDb, summary);

    assert.equal(reply.reply_template_id, 'TPL-001');
    assert.ok(reply.reply_script);
    assert.match(reply.reply_script, /ยอดสินค้า 1,500 บาท/);
    assert.match(reply.reply_script, /ส่วนลดสมาชิกครั้งแรก 100 บาท/);
    assert.match(reply.reply_script, /ค่าจัดส่ง 0 บาท \(ส่งฟรี\)/);
    assert.match(reply.reply_script, /ยอดชำระรวม 1,400 บาท/);
    assert.match(reply.reply_script, /2\.30 - 3 ชั่วโมง/);
    assert.match(reply.reply_script, new RegExp(POLICY_VERSION.replace(/\./g, '\\.')));
    assert.doesNotMatch(reply.reply_script, /\{\{/);
    assert.doesNotMatch(reply.reply_script, /โบว์สี/);
    assert.doesNotMatch(reply.reply_script, /ค่าธรรมเนียมบัตร/);
  });

  test('UB: โบว์ 150 + ค่าธรรมเนียมบัตร 3% เข้าไปในข้อความพร้อมยอดรวมถูกต้อง', () => {
    const summary = calculateOrderSummary({
      brand: 'UB',
      productTotal: 1150,
      distanceKm: 35,
      paymentMethod: 'credit_card',
      bow: true,
    });
    const reply = buildOrderReply(stubDb, summary);

    assert.equal(reply.reply_template_id, 'TPL-002');
    assert.ok(reply.reply_script);
    assert.match(reply.reply_script, /โบว์สี 150 บาท/);
    assert.match(reply.reply_script, /ค่าธรรมเนียมบัตรเครดิต 3% = 34\.5 บาท/);
    assert.match(reply.reply_script, /ค่าจัดส่ง 200 บาท/);
    assert.match(reply.reply_script, /ยอดชำระรวม 1,534\.5 บาท/);
    assert.doesNotMatch(reply.reply_script, /\{\{/);
  });

  test('ไม่พบเทมเพลต → คืน null โดยไม่ทำให้ยอดหาย', () => {
    const summary = calculateOrderSummary({ brand: 'PMF', productTotal: 1000, distanceKm: 5 });
    const reply = buildOrderReply({ getScriptById: () => undefined }, summary);

    assert.deepEqual(reply, { reply_script: null, reply_template_id: null });
  });

  test('ช่องที่พิมพ์ผิดในเทมเพลตถูกคงไว้ ไม่กลืนหาย', () => {
    const summary = calculateOrderSummary({ brand: 'PMF', productTotal: 1000, distanceKm: 5 });
    assert.equal(fillOrderReplyTemplate('ทดสอบ {{unknown_field}} ค่ะ', summary), 'ทดสอบ {{unknown_field}} ค่ะ');
  });

  test('policy_version + assumptions ติดมากับทุกผลลัพธ์ของ calculateOrderSummary', () => {
    const summary = calculateOrderSummary({ brand: 'UB', productTotal: 990, distanceKm: 5 });

    assert.equal(summary.policy_version, POLICY_VERSION);
    assert.match(summary.policy_version, /^\d{4}\.\d{2}\.\d{2}$/);
    assert.deepEqual(summary.assumptions, ORDER_SUMMARY_ASSUMPTIONS);
    const text = summary.assumptions.join(' | ');
    assert.match(text, /ค่าธรรมเนียมบัตรเครดิต 3%/);
    assert.match(text, /เกณฑ์ส่งฟรี/);
    assert.match(text, /การ์ดอวยพรฟรี/);
  });
});

describe('remaining_to_free_shipping — เกณฑ์ส่งฟรีตามแบรนด์/ช่วงระยะทาง', () => {
  test('PMF 1–10 กม. เกณฑ์ 1,500: 1,000 → อีก 500 / 1,499.5 → อีก 0.5 / 1,500 → 0', () => {
    const cases: Array<[number, number]> = [
      [1000, 500],
      [1499.5, 0.5],
      [1500, 0],
      [2000, 0],
    ];
    for (const [productTotal, expected] of cases) {
      const summary = calculateOrderSummary({ brand: 'PMF', productTotal, distanceKm: 5 });
      assert.equal(summary.free_shipping_threshold, 1500, `ยอด ${productTotal}`);
      assert.equal(summary.remaining_to_free_shipping, expected, `ยอด ${productTotal}`);
    }
  });

  test('PMF 11–25 กม. เกณฑ์ 4,000: 3,500 → อีก 500 / 3,999 → อีก 1 / 4,000 → 0', () => {
    const cases: Array<[number, number]> = [
      [3500, 500],
      [3999, 1],
      [4000, 0],
    ];
    for (const [productTotal, expected] of cases) {
      const summary = calculateOrderSummary({ brand: 'PMF', productTotal, distanceKm: 20 });
      assert.equal(summary.free_shipping_threshold, 4000, `ยอด ${productTotal}`);
      assert.equal(summary.remaining_to_free_shipping, expected, `ยอด ${productTotal}`);
    }
  });

  test('PMF 26–60 กม. ครบ 4,000 ฟรีเฉพาะค่าส่งพื้นฐาน ยังเก็บส่วนเกิน กม. → ไม่มีเกณฑ์ให้ไปถึง', () => {
    for (const productTotal of [1000, 4000, 9000]) {
      const summary = calculateOrderSummary({ brand: 'PMF', productTotal, distanceKm: 30 });
      assert.equal(summary.free_shipping_threshold, null, `ยอด ${productTotal}`);
      assert.equal(summary.remaining_to_free_shipping, null, `ยอด ${productTotal}`);
    }
  });

  test('PMF เกิน 60 กม. (คิดต่อชิ้น) ไม่มีเกณฑ์ส่งฟรี', () => {
    const summary = calculateOrderSummary({ brand: 'PMF', productTotal: 5000, distanceKm: 100, quantity: 2 });
    assert.equal(summary.free_shipping_threshold, null);
    assert.equal(summary.remaining_to_free_shipping, null);
  });

  test('UB ไม่เกิน 30 กม. ส่งฟรีอยู่แล้ว → remaining 0 โดยไม่มีเกณฑ์ค้ำยอด', () => {
    const summary = calculateOrderSummary({ brand: 'UB', productTotal: 300, distanceKm: 5 });
    assert.equal(summary.free_shipping_threshold, null);
    assert.equal(summary.remaining_to_free_shipping, 0);
  });

  test('UB ด่วน 2 ชม. และ UB เกิน 30 กม. ไม่มีเกณฑ์ส่งฟรี', () => {
    const express = calculateOrderSummary({
      brand: 'UB',
      productTotal: 5000,
      distanceKm: 5,
      express2h: true,
    });
    assert.equal(express.free_shipping_threshold, null);
    assert.equal(express.remaining_to_free_shipping, null);

    for (const distanceKm of [35, 50, 100]) {
      const far = calculateOrderSummary({ brand: 'UB', productTotal: 5000, distanceKm });
      assert.equal(far.free_shipping_threshold, null, `${distanceKm} กม.`);
      assert.equal(far.remaining_to_free_shipping, null, `${distanceKm} กม.`);
    }
  });

  test('นับจากยอดสินค้าก่อนหักส่วนลด และไม่นับค่าโบว์', () => {
    // PMF 1,200 ได้ส่วนลด 50 → ยอดจ่าย 1,150 แต่เกณฑ์ยังนับ 1,200 จึงขาดอีก 300
    const discounted = calculateOrderSummary({
      brand: 'PMF',
      productTotal: 1200,
      distanceKm: 5,
      firstTimeMember: true,
    });
    assert.equal(discounted.first_time_member_discount, 50);
    assert.equal(discounted.discounted_product_total, 1150);
    assert.equal(discounted.remaining_to_free_shipping, 300);

    // UB ส่งฟรีอยู่แล้ว ค่าโบว์ไม่เปลี่ยนสถานะ
    const withBow = calculateOrderSummary({ brand: 'UB', productTotal: 990, distanceKm: 5, bow: true });
    assert.equal(withBow.remaining_to_free_shipping, 0);
    assert.equal(withBow.total, 1140);
  });

  test('สอดคล้องกับค่าส่งจริง: ถึงเกณฑ์เมื่อไร ค่าส่งต้องเป็น 0 (เฉพาะช่วงที่มีเกณฑ์)', () => {
    for (const distanceKm of [3, 10, 15, 20, 25]) {
      for (const productTotal of [0, 1400, 1500, 1599, 3999, 4000, 4500]) {
        const summary = calculateOrderSummary({ brand: 'PMF', productTotal, distanceKm });
        if (summary.remaining_to_free_shipping === 0 && summary.free_shipping_threshold !== null) {
          assert.equal(summary.shipping_fee, 0, `${distanceKm} กม. ยอด ${productTotal}`);
        }
        if (summary.remaining_to_free_shipping !== null) {
          assert.ok(summary.remaining_to_free_shipping >= 0);
        }
      }
    }
  });
});

describe('normalizeSearchText — คำค้นไทยทนการพิมพ์', () => {
  test('เลขไทย ๐-๙ เท่ากับเลขอาหรับ', () => {
    assert.equal(normalizeSearchText('๑๒๙๐'), '1290');
    assert.equal(normalizeSearchText('๐'), '0');
    assert.equal(normalizeSearchText('1290'), '1290');
  });

  test('ตัดวรรณยุกต์/ทัณฑฆาต ทำให้คำที่วรรณยุกต์คลาดเคลื่อนเท่ากัน', () => {
    assert.equal(normalizeSearchText('ค่าส่ง'), 'คาสง');
    assert.equal(normalizeSearchText('ค้าส่ง'), 'คาสง');
    assert.equal(normalizeSearchText('คาส่ง'), 'คาสง');
  });

  test('รวมหน่วยระยะทาง กม./ก.ม./กิโล/กิโลเมตร/km เป็น กม', () => {
    for (const q of ['30 กม.', '30 ก.ม.', '30 กิโล', '30 กิโลเมตร', '30km', '30 KM']) {
      assert.equal(normalizeSearchText(q), '30กม', q);
    }
  });

  test('ตัดช่องว่างและตัวคั่น แต่ไม่แตะคำละติน/รหัส', () => {
    assert.equal(normalizeSearchText('ค่าจัดส่ง : 0 บาท'), normalizeSearchText('ค่าจัดส่ง0บาท'));
    assert.equal(normalizeSearchText('SA-048'), 'sa048');
    assert.equal(normalizeSearchText('refund'), 'refund');
  });
});

describe('queryScripts — ค้นคำไทยไม่มีวรรค/เลขไทย/หน่วยระยะทาง', () => {
  const db = new ScriptDatabase();
  const ids = (q: string): string[] =>
    db.queryScripts({ q, limit: 500 }).scripts.map((s) => s.script_id);
  const idSet = (q: string): string[] => [...ids(q)].sort();

  test('วรรณยุกต์คลาดเคลื่อนได้ผลชุดเดียวกัน (ก่อน normalize ต้องเจอ)', () => {
    const exact = idSet('ค่าจัดส่ง');
    assert.ok(exact.length > 0, 'คำว่า ค่าจัดส่ง ต้องมีในคลัง');
    assert.deepEqual(idSet('คาจัดส่ง'), exact);
    assert.deepEqual(idSet('ค้าจัดส่ง'), exact);
  });

  test('คำไทยที่พิมพ์ติดกัน (ไม่มีวรรค) เจอเคสที่ข้อมูลมีช่องว่าง/จุดคั่น', () => {
    const found = ids('ค่าจัดส่ง0บาท');
    assert.ok(found.includes('SA-048'), `ได้: ${found.join(', ')}`);
    // ต้องเป็นเซตย่อยของกรณีเว้นวรรค ไม่ใช่ผลเพี้ยนเพิ่มขึ้น
    const spaced = new Set(ids('ค่าจัดส่ง 0 บาท'));
    for (const id of found) assert.ok(spaced.has(id), `${id} ไม่อยู่ในผลของคำค้นแบบเว้นวรรค`);
  });

  test('เลขไทย ๐-๙ ให้ผลเท่ากับเลขอาหรับ', () => {
    const arabic = idSet('1290');
    assert.ok(arabic.length > 0, 'เลข 1290 ต้องมีในคลัง');
    assert.deepEqual(idSet('๑๒๙๐'), arabic);
  });

  test('กม./กิโล/km ให้ผลชุดเดียวกัน', () => {
    const km = idSet('30 กม');
    assert.ok(km.length > 0, '30 กม. ต้องมีในคลัง');
    assert.deepEqual(idSet('30 กิโล'), km);
    assert.deepEqual(idSet('30 กิโลเมตร'), km);
    // '30km' เป็นคำเดียว (ไม่มีวรรค) จึงเป็นการค้นวลีที่เข้มกว่า — ต้องเป็นเซตย่อยของ '30 กม' ไม่ใช่ผลเพี้ยนเพิ่ม
    const glued = ids('30km');
    assert.ok(glued.length > 0, '30km ต้องเจอบ้าง');
    for (const id of glued) assert.ok(km.includes(id), `${id} ไม่อยู่ในผลของ 30 กม`);
  });

  test('คำละติน/รหัสสคริปต์ไม่เพี้ยน: SA-048 ต้องอยู่อันดับแรก', () => {
    assert.equal(ids('SA-048')[0], 'SA-048');
    assert.equal(ids('sa-048')[0], 'SA-048');
    assert.equal(ids('SA048')[0], 'SA-048');
  });

  test('คำค้นที่ไม่มีในคลังยังคืน 0 รายการ (ไม่กลายเป็นค้นทั้งหมด)', () => {
    assert.equal(db.queryScripts({ q: '۞۞' }).total, 0);
  });
});
