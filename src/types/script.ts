export type ScriptReadiness =
  | 'ใช้เป็นต้นแบบได้'
  | 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง';

export type ScriptSource = 'CSV' | 'PDF' | 'CUSTOM' | 'TEMPLATE';

export type BrandTag = 'PMF' | 'UB' | 'PMF & UB';

export interface ScriptRecord {
  script_id: string;
  category: string;
  scenario: string;
  script: string;
  keywords: string[];
  secondary_categories: string[];
  content_type: string;
  readiness: ScriptReadiness;
  use_note: string;
  occurrences: number;
  source_dates: string;
  source_lines: string;
  brand: BrandTag;
  source: ScriptSource;
  updated_at?: string;
}

export interface CategorySummary {
  name: string;
  total: number;
  ready_count: number;
  verify_count: number;
}

export type HospitalDeliveryMode = 'drop_point' | 'room_allowed' | 'relative_pickup';

export interface HospitalRule {
  id: string;
  name: string;
  address: string;
  delivery_mode: HospitalDeliveryMode;
  delivery_mode_label: string;
  required_info: string;
  notes: string;
}

export interface BrandProfile {
  code: 'PMF' | 'UB';
  name: string;
  legal_name: string;
  bank_name: string;
  account_number: string;
  credit_card_fee: string;
  phone: string;
  address: string;
  hours_weekday: string;
  hours_weekend: string;
  first_time_member_promo: string;
  storage_note: string;
}

export interface ShippingQuote {
  brand: 'PMF' | 'UB';
  distance_km: number;
  order_total: number;
  express_2h: boolean;
  channel: string;
  shipping_fee: number;
  free_shipping_applied: boolean;
  estimated_eta: string;
  explanation: string;
  customer_script: string;
}

export interface CalendarEventItem {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: { dateTime?: string; date?: string; timeZone?: string };
  end: { dateTime?: string; date?: string; timeZone?: string };
  htmlLink?: string;
  status?: string;
}
