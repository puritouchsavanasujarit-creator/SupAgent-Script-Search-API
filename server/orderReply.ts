import type { ScriptRecord } from '../src/types/script.ts';
import { formatBaht, type OrderSummary } from './pdfData.ts';

/**
 * สคริปต์สรุปยอดพร้อมส่ง — ดึงเทมเพลตจากคลังสคริปต์ตามแบรนด์ แล้วเติมค่าจริงลงช่อง {{...}}
 *
 * เทมเพลตเก็บอยู่ในคลังสคริปต์ (TPL-001 = PMF, TPL-002 = UB) เพื่อให้แอดมินแก้ถ้อยคำ
 * ผ่าน PATCH /api/scripts/:id ได้โดยไม่ต้องแก้โค้ด — โอเวอร์ไรด์ที่บันทึกไว้จะถูกใช้ทันที
 */
export const ORDER_REPLY_TEMPLATE_IDS = { PMF: 'TPL-001', UB: 'TPL-002' } as const;

/** เฉพาะ method ที่โมดูลนี้ต้องใช้ — รับ stub ได้ในเทสต์ */
export interface ScriptLookup {
  getScriptById(id: string): ScriptRecord | undefined;
}

const PLACEHOLDER_RE = /\{\{(\w+)\}\}/g;

/**
 * ค่าที่เติมลงเทมเพลต — ช่องที่เป็น '' หมายถึง "ไม่ต้องมีบรรทัดนี้"
 * (เช่น ไม่ขอโบว์/ไม่มีส่วนลด/โอนเงิน) แล้วตัวเติมจะตัดทั้งบรรทัดทิ้ง
 */
export function buildOrderReplyValues(summary: OrderSummary): Record<string, string> {
  return {
    product_total: formatBaht(summary.product_total),
    discount_line:
      summary.first_time_member_discount > 0
        ? `ส่วนลดสมาชิกครั้งแรก ${formatBaht(summary.first_time_member_discount)} บาท`
        : '',
    bow_line: summary.bow_fee > 0 ? `โบว์สี ${formatBaht(summary.bow_fee)} บาท` : '',
    shipping_line:
      summary.shipping_fee > 0
        ? `ค่าจัดส่ง ${formatBaht(summary.shipping_fee)} บาท`
        : 'ค่าจัดส่ง 0 บาท (ส่งฟรี)',
    fee_line:
      summary.credit_card_fee > 0
        ? `ค่าธรรมเนียมบัตรเครดิต 3% = ${formatBaht(summary.credit_card_fee)} บาท`
        : '',
    total: formatBaht(summary.total),
    eta: summary.estimated_eta,
    policy_version: summary.policy_version,
  };
}

/**
 * เติมค่าและตัดบรรทัดที่ว่างออก:
 * - ช่องที่รู้จักแต่ค่าเป็น '' → ตัดทั้งบรรทัด
 * - ช่องที่ไม่รู้จัก (พิมพ์ผิดในเทมเพลต) → คงข้อความ {{...}} ไว้ ให้เห็นว่าต้องแก้ ไม่กลืนหาย
 */
export function fillOrderReplyTemplate(template: string, summary: OrderSummary): string {
  const values = buildOrderReplyValues(summary);

  return template
    .split(/\r?\n/)
    .map((line) => {
      let dropLine = false;
      const filled = line.replace(PLACEHOLDER_RE, (token, key: string) => {
        if (!(key in values)) return token;
        const value = values[key];
        if (!value) {
          dropLine = true;
          return '';
        }
        return value;
      });
      return dropLine ? null : filled;
    })
    .filter((line): line is string => line !== null)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** เลือกเทมเพลตตามแบรนด์แล้วเติมค่า — คืน null เมื่อไม่พบเทมเพลต (API ยังตอบยอดได้ปกติ) */
export function buildOrderReply(
  db: ScriptLookup,
  summary: OrderSummary,
): { reply_script: string | null; reply_template_id: string | null } {
  const templateId = ORDER_REPLY_TEMPLATE_IDS[summary.brand];
  const template = db.getScriptById(templateId);
  if (!template) {
    return { reply_script: null, reply_template_id: null };
  }
  return {
    reply_script: fillOrderReplyTemplate(template.script, summary),
    reply_template_id: templateId,
  };
}
