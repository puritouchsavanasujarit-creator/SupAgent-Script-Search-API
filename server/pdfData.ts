import type {
  BrandProfile,
  HospitalRule,
  ScriptRecord,
  ShippingQuote,
} from '../src/types/script.ts';

export const BRAND_PROFILES: BrandProfile[] = [
  {
    code: 'PMF',
    name: 'Premium Fruit Delivery',
    legal_name: 'บจก.พรีเมี่ยมฟรุ๊ตคอร์ปอเรชั่น',
    bank_name: 'ธนาคารกสิกรไทย',
    account_number: '011-8-19-118-8',
    credit_card_fee: '0% (ไม่มีค่าธรรมเนียม)',
    phone: '091-890-8188',
    address: '84 ซอยจรัญสนิทวงศ์ 59 แขวงบางบำหรุ เขตบางพลัด กรุงเทพมหานคร 10700',
    hours_weekday: 'จันทร์–ศุกร์ 08:00 - 20:00 น. (ออเดอร์สุดท้าย 19:30 น.)',
    hours_weekend: 'เสาร์–อาทิตย์ 08:00 - 17:00 น. (ออเดอร์สุดท้าย 16:45 น.)',
    first_time_member_promo:
      'สมัครสมาชิกครั้งแรกฟรี ส่วนลดสูงสุด 150 บาท (ครบ 1,000 ลด 50 / ครบ 1,500 ลด 100 / ครบ 2,000 ลด 150 ไม่รวมค่าจัดส่ง)',
    storage_note:
      'เก็บในตู้เย็น 1-5 องศาเซลเซียส ไม่วางในห้องแอร์เกิน 1-2 ชม. (หรือ 3-4 ชม. ตามเงื่อนไขชุดสินค้า)',
  },
  {
    code: 'UB',
    name: 'UncleBen',
    legal_name: 'บจก.เดอะ นีด เนอเชอรัล',
    bank_name: 'ธนาคารกรุงเทพ',
    account_number: '137-4-04033-3',
    credit_card_fee: '3% (ส่งลิงก์ชำระผ่านบัตรเครดิต)',
    phone: '092-664-4044',
    address: '84 ซอยจรัญสนิทวงศ์ 59 แขวงบางบำหรุ เขตบางพลัด กรุงเทพมหานคร 10700',
    hours_weekday: 'จันทร์–ศุกร์ 08:00 - 20:00 น.',
    hours_weekend: 'เสาร์–อาทิตย์ 08:00 - 17:00 น.',
    first_time_member_promo:
      'สมัครสมาชิกครั้งแรก ส่วนลด 100 บาท เมื่อมียอดสั่งซื้อขั้นต่ำ 1,290 บาท',
    storage_note: 'แอดมินแนะนำการเก็บรักษาในตู้เย็น ไม่เกิน 1-2 วันค่ะ',
  },
];

export const HOSPITAL_RULES: HospitalRule[] = [
  {
    id: 'HSP-01',
    name: 'โรงพยาบาลตำรวจ',
    address: '492/1 ถนนพระรามที่ 1 แขวงปทุมวัน เขตปทุมวัน',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'ชื่อตึก / อาคารทุกครั้ง, ชื่อ-นามสกุลผู้ป่วย, เบอร์ผู้รับ',
    notes: 'มีมากกว่า 1 ตึก ต้องถามชื่อตึกทุกครั้ง',
  },
  {
    id: 'HSP-02',
    name: 'โรงพยาบาลวิภาวดี',
    address: '51/3 ถนนงามวงศ์วาน แขวงลาดยาว เขตจตุจักร',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'ชื่อ-นามสกุลผู้รับ, เบอร์ติดต่อ',
    notes: 'นำส่งที่จุด Drop Point ของโรงพยาบาล',
  },
  {
    id: 'HSP-03',
    name: 'โรงพยาบาลปิยะเวท',
    address: '998 ถนนริมคลองสามเสน แขวงบางกะปิ เขตห้วยขวาง',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย',
    notes: 'ส่งที่ Drop Point แล้วแจ้งข้อมูลผู้ป่วย',
  },
  {
    id: 'HSP-04',
    name: 'โรงพยาบาลรามคำแหง',
    address: '436 ถนนรามคำแหง แขวงหัวหมาก เขตบางกะปิ',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'ชื่อตึก / อาคาร, ชื่อผู้ป่วย, เบอร์ติดต่อ',
    notes: 'ต้องถามชื่อตึกทุกครั้ง',
  },
  {
    id: 'HSP-05',
    name: 'โรงพยาบาลศิริราช',
    address: '2 ถนนวังหลัง แขวงศิริราช เขตบางกอกน้อย',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'ชื่อตึก / อาคารทุกครั้ง, ชื่อ-นามสกุลผู้ป่วย, เบอร์ติดต่อ',
    notes: 'ตึก 84 ปี ขึ้นไม่ได้ ต้องถามชื่อตึกทุกครั้ง',
  },
  {
    id: 'HSP-06',
    name: 'โรงพยาบาลสินแพทย์',
    address: '508 ถนนรามอินทรา แขวงรามอินทรา เขตคันนายาว',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย',
    notes: 'ต้องวางสินค้าให้ถูกชั้นตามเลขห้องผู้ป่วย',
  },
  {
    id: 'HSP-07',
    name: 'โรงพยาบาลเจ้าพระยา',
    address: 'ถนนบรมราชชนนี แขวงอรุณอมรินทร์ เขตบางกอกน้อย',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย',
    notes: 'ส่งที่จุดรับสินค้า พร้อมระบุชื่อและเลขห้อง',
  },
  {
    id: 'HSP-08',
    name: 'โรงพยาบาลกรุงเทพคริสเตียน',
    address: 'ถนนสีลม แขวงสุริยวงศ์ เขตบางรัก',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'ชื่อ-นามสกุลจริงผู้ป่วย, เลขห้อง, เบอร์ติดต่อ',
    notes: 'พยาบาล/เจ้าหน้าที่ รพ. นำส่งถึงห้องผู้รับตามรอบ',
  },
  {
    id: 'HSP-09',
    name: 'โรงพยาบาลนวเวช',
    address: 'ถนนรัชดา-รามอินทรา แขวงนวลจันทร์ เขตบึงกุ่ม',
    delivery_mode: 'relative_pickup',
    delivery_mode_label: 'แจ้งพยาบาล/ญาติลงมารับ',
    required_info: 'เบอร์คนไข้หรือญาติ, ชื่อ-นามสกุลผู้ป่วย, เลขห้อง',
    notes: 'ขอเบอร์คนไข้หรือญาติ เพราะต้องแจ้งพยาบาลลงมารับสินค้า',
  },
  {
    id: 'HSP-10',
    name: 'โรงพยาบาลเปาโล รังสิต',
    address: 'ตำบลประชาธิปัตย์ อำเภอธัญบุรี ปทุมธานี',
    delivery_mode: 'relative_pickup',
    delivery_mode_label: 'แจ้งพยาบาล/ญาติลงมารับ',
    required_info: 'เบอร์คนไข้หรือญาติ, ชื่อ-นามสกุลผู้ป่วย, เลขห้อง',
    notes: 'ขอเบอร์คนไข้หรือญาติ เพราะต้องแจ้งพยาบาลลงมารับสินค้า',
  },
  {
    id: 'HSP-11',
    name: 'โรงพยาบาลสมิติเวช ศรีนครินทร์',
    address: 'ถนนศรีนครินทร์ แขวงสวนหลวง เขตสวนหลวง',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (ระบุตึกเด็ก / ตึกผู้ใหญ่)',
    required_info: 'ระบุตึกเด็กหรือตึกผู้ใหญ่, ชื่อ-นามสกุลผู้ป่วย, เลขห้อง',
    notes: 'แยกตึกเด็กกับตึกผู้ใหญ่ ต้องยืนยันตึกก่อนจัดส่ง',
  },
  {
    id: 'HSP-12',
    name: 'โรงพยาบาลพระรามเก้า',
    address: '99 ถนนพระราม 9 แขวงบางกะปิ เขตห้วยขวาง',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (ระบุตึก A / B)',
    required_info: 'ระบุตึก A หรือ ตึก B, ชื่อ-นามสกุลผู้ป่วย, เลขห้อง',
    notes: 'แยกส่งตึก A และตึก B',
  },
  {
    id: 'HSP-13',
    name: 'โรงพยาบาลบีเอ็นเอช (BNH)',
    address: '9/1 ถนนคอนแวนต์ แขวงสีลม เขตบางรัก กรุงเทพมหานคร 10500',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย',
    notes: 'แจ้งชื่อผู้ป่วยและเลขห้องให้ครบถ้วน',
  },
  {
    id: 'HSP-14',
    name: 'โรงพยาบาลมงกุฎวัฒนะ',
    address: '34, 40 ถนนแจ้งวัฒนะ แขวงทุ่งสองห้อง เขตหลักสี่',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (เวรเปลนำส่ง)',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย',
    notes: 'เวรเปลของโรงพยาบาลเป็นผู้ดำเนินการนำส่งต่อให้ผู้ป่วย',
  },
  {
    id: 'HSP-15',
    name: 'โรงพยาบาลจุฬาลงกรณ์ สภากาชาดไทย',
    address: '1873 ถนนพระรามที่ 4 แขวงปทุมวัน เขตปทุมวัน',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (จุดรับสินค้า รพ.)',
    required_info: 'เลขห้อง, ชื่อตึก, ชื่อ-นามสกุลผู้ป่วย',
    notes: 'ขอชื่อตึกและเลขห้องผู้ป่วยให้ชัดเจน',
  },
  {
    id: 'HSP-16',
    name: 'โรงพยาบาลหัวเฉียว',
    address: '665 ถนนบำรุงเมือง แขวงคลองมหานาค',
    delivery_mode: 'room_allowed',
    delivery_mode_label: 'นำส่งถึงห้องได้โดยตรง',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย, เบอร์ติดต่อ',
    notes: 'แมสเซนเจอร์สามารถนำส่งที่ห้องผู้ป่วยได้เลย',
  },
  {
    id: 'HSP-17',
    name: 'โรงพยาบาลพระปิ่นเกล้า',
    address: 'ถนนสมเด็จพระเจ้าตากสิน เขตธนบุรี',
    delivery_mode: 'room_allowed',
    delivery_mode_label: 'นำส่งถึงห้องได้โดยตรง',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย, เบอร์ติดต่อ',
    notes: 'แมสเซนเจอร์สามารถนำส่งที่ห้องผู้ป่วยได้เลย',
  },
  {
    id: 'HSP-18',
    name: 'โรงพยาบาลจุฬารัตน์ 9',
    address: 'ถนนกิ่งแก้ว อำเภอบางพลี สมุทรปราการ',
    delivery_mode: 'room_allowed',
    delivery_mode_label: 'นำส่งถึงห้องได้โดยตรง',
    required_info: 'เลขห้อง, ชื่อ-นามสกุลผู้ป่วย, เบอร์ติดต่อ',
    notes: 'แมสเซนเจอร์สามารถนำส่งที่ห้องผู้ป่วยได้เลย',
  },
  {
    id: 'HSP-19',
    name: 'โรงพยาบาลรามาธิบดี / รามา พระเทพ',
    address: 'ถนนพระรามที่ 6 แขวงทุ่งพญาไท เขตราชเทวี',
    delivery_mode: 'relative_pickup',
    delivery_mode_label: 'ญาติผู้ป่วยลงมารับเท่านั้น',
    required_info: 'ชื่อ-เบอร์ญาติผู้รับที่จะลงมารับสินค้า',
    notes: 'รพ. ไม่อนุญาตให้นำส่งถึงห้อง ต้องให้ญาติลงมารับ ณ จุดรับสินค้าด้วยตนเอง',
  },
  {
    id: 'HSP-20',
    name: 'โรงพยาบาลพญาไท 2 / โรงพยาบาลธนบุรี',
    address: 'กรุงเทพมหานคร',
    delivery_mode: 'drop_point',
    delivery_mode_label: 'Drop Point (เจ้าหน้าที่ รพ. นำส่ง)',
    required_info: 'ชื่อ-นามสกุลจริงผู้ป่วย, เลขห้อง, เบอร์ติดต่อ',
    notes: 'เจ้าหน้าที่พยาบาล/โรงพยาบาลนำส่งสินค้าให้ถึงห้องผู้รับตามรอบ',
  },
];

export const PDF_SUPPLEMENTAL_SCRIPTS: ScriptRecord[] = [
  // ── เทมเพลตสรุปยอด: ใช้โดย /api/orders/summary (เติมค่าจริงใน server/orderReply.ts) ──
  {
    script_id: 'TPL-001',
    category: 'สรุปยอดและยืนยันคำสั่งซื้อ',
    scenario: 'เทมเพลตสรุปยอดอัตโนมัติ (PMF)',
    script:
      'ทางร้านขอสรุปยอดนะคะ\nยอดสินค้า {{product_total}} บาท\n{{discount_line}}\n{{bow_line}}\n{{shipping_line}}\n{{fee_line}}\nยอดชำระรวม {{total}} บาท\nระยะเวลาจัดส่ง: {{eta}}\nยอดนี้คิดตามนโยบายราคาและค่าจัดส่ง เวอร์ชัน {{policy_version}} ค่ะ หากต้องการปรับรายการแจ้งแอดมินได้เลยนะคะ',
    keywords: ['สรุปยอด', 'เทมเพลต', 'ยอดชำระ', 'อัตโนมัติ'],
    secondary_categories: ['การชำระเงินและคืนเงิน'],
    content_type: 'เทมเพลตข้อความ/เติมค่าอัตโนมัติ',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note:
      'ใช้โดย GET /api/orders/summary (brand=PMF) — แก้ถ้อยคำได้ด้วย PATCH /api/scripts/TPL-001 โดยคง {{...}} ไว้',
    occurrences: 1,
    source_dates: 'App Template',
    source_lines: 'Order Summary Template',
    brand: 'PMF',
    source: 'TEMPLATE',
  },
  {
    script_id: 'TPL-002',
    category: 'สรุปยอดและยืนยันคำสั่งซื้อ',
    scenario: 'เทมเพลตสรุปยอดอัตโนมัติ (UB)',
    script:
      'แอดขอสรุปยอดให้นะคะ\nยอดสินค้า {{product_total}} บาท\n{{discount_line}}\n{{bow_line}}\n{{shipping_line}}\n{{fee_line}}\nยอดชำระรวม {{total}} บาท\nระยะเวลาจัดส่ง: {{eta}}\nยอดนี้คิดตามนโยบายราคาและค่าจัดส่ง เวอร์ชัน {{policy_version}} ค่ะ สะดวกยืนยันรายการแล้วแจ้งแอดมินได้เลยนะคะ',
    keywords: ['สรุปยอด', 'เทมเพลต', 'ยอดชำระ', 'อัตโนมัติ', 'ปิ่นโต'],
    secondary_categories: ['การชำระเงินและคืนเงิน'],
    content_type: 'เทมเพลตข้อความ/เติมค่าอัตโนมัติ',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note:
      'ใช้โดย GET /api/orders/summary (brand=UB) — แก้ถ้อยคำได้ด้วย PATCH /api/scripts/TPL-002 โดยคง {{...}} ไว้',
    occurrences: 1,
    source_dates: 'App Template',
    source_lines: 'Order Summary Template',
    brand: 'UB',
    source: 'TEMPLATE',
  },
  {
    script_id: 'PDF-001',
    category: 'แนะนำสินค้าและขายเพิ่ม (Upsell)',
    scenario: 'ทักทายลูกค้า UB และถามโอกาสใช้งาน',
    script:
      'สวัสดีค่ะ คุณลูกค้าสนใจผลไม้ทานเองหรือนำไปมอบให้ในโอกาสพิเศษอะไรไหมคะ แอดมินช่วยแนะนำให้ค่ะ',
    keywords: ['ทักทาย', 'UB', 'UncleBen', 'ทานเอง', 'ของขวัญ'],
    secondary_categories: ['บริการทั่วไปและปิดการขาย'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ใช้ทักทายลูกค้า UB เมื่อลูกค้าทักเข้ามาสอบถามทั่วไป',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Playbook p.1',
    brand: 'UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-002',
    category: 'บริการทั่วไปและปิดการขาย',
    scenario: 'ลูกค้าสอบถามว่ามีประกันความสดของสินค้าหรือไม่',
    script: 'รับประกันคุณภาพสินค้าค่ะ หากพบว่าผลไม้ไม่สดทางร้านยินดีเปลี่ยนให้ค่ะ',
    keywords: ['รับประกัน', 'คุณภาพ', 'ความสด', 'เปลี่ยนสินค้า'],
    secondary_categories: ['การเก็บรักษาและคุณภาพสินค้า'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ใช้ยืนยันการรับประกันความสดของผลไม้',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-003',
    category: 'การเก็บรักษาและคุณภาพสินค้า',
    scenario: 'ลูกค้าสอบถามความสะอาดของผลไม้พร้อมทาน',
    script: 'สะอาดค่ะ ทางร้านคัดกรองและล้างทำความสะอาดมาเป็นอย่างดี ลูกค้าไม่ต้องเป็นกังวลใจนะคะ',
    keywords: ['ความสะอาด', 'ล้าง', 'พร้อมทาน', 'คัดกรอง'],
    secondary_categories: [],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ใช้สร้างความมั่นใจด้านความสะอาดและมาตรฐานการจัดเตรียม',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-004',
    category: 'การจัดส่งและติดตามสถานะ',
    scenario: 'ลูกค้ากังวลเรื่องคุณภาพผลไม้เมื่อจัดส่งด้วยรถจักรยานยนต์',
    script:
      'การจัดส่งผลไม้โดยรถจักรยานยนต์ไม่มีผลต่อคุณภาพของสินค้าค่ะ เนื่องจากทางร้านมีกระบวนการบรรจุและแพ็กสินค้าอย่างรัดกุม เพื่อป้องกันการกระแทกและความเสียหายระหว่างการขนส่งค่ะ',
    keywords: ['มอเตอร์ไซค์', 'จักรยานยนต์', 'กระแทก', 'คุณภาพ', 'แพ็กสินค้า'],
    secondary_categories: ['การเก็บรักษาและคุณภาพสินค้า'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ตอบข้อกังวลกรณีจัดส่งด้วยแมสเซนเจอร์มอเตอร์ไซค์',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Script Sheet p.1',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-005',
    category: 'การจัดส่งและติดตามสถานะ',
    scenario: 'ลูกค้ากังวลเรื่องคุณภาพสินค้าเมื่อส่งรถเย็นต่างจังหวัด Inter Express',
    script:
      'เบื้องต้นทางร้านจัดส่งเป็นรถเย็นควบคุมอุณหภูมิให้ลูกค้าค่ะ ลูกค้าไม่ต้องกังวลใจไป ผลไม้ยังคงสภาพความสดไว้แน่นอนค่ะ',
    keywords: ['Inter Express', 'รถเย็น', 'ต่างจังหวัด', 'ควบคุมอุณหภูมิ'],
    secondary_categories: ['การเก็บรักษาและคุณภาพสินค้า'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ตอบข้อกังวลเมื่อส่งต่างจังหวัดผ่านรถห้องเย็น Inter Express',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-006',
    category: 'การจัดส่งและติดตามสถานะ',
    scenario: 'กรณีจัดส่งโรงพยาบาลรามาธิบดี / รามา พระเทพ (ต้องให้ญาติลงมารับ)',
    script:
      'ทางโรงพยาบาลไม่อนุญาตให้ทางแมสนำส่งถึงห้องผู้รับได้โดยตรงค่ะ ทางโรงพยาบาลได้จัดเตรียมพื้นที่สำหรับรับสินค้าไว้ให้ญาติของผู้รับลงมารับสินค้าด้วยตนเอง ณ จุดรับสินค้าดังกล่าว ลูกค้าสะดวกไหมคะ',
    keywords: ['โรงพยาบาล', 'รามา', 'รามาพระเทพ', 'ญาติลงมารับ', 'จุดรับสินค้า'],
    secondary_categories: [],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'ใช้เฉพาะ รพ.รามา / รพ.นวเวช / รพ.เปาโล ที่ต้องให้ญาติหรือพยาบาลลงมารับ',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Hospital Rules p.1',
    brand: 'PMF',
    source: 'PDF',
  },
  {
    script_id: 'PDF-007',
    category: 'การจัดส่งและติดตามสถานะ',
    scenario: 'แจ้งความล่าช้าเนื่องจากฝนตก',
    script:
      'คุณลูกค้าคะ เนื่องจากฝนตกอาจจะส่งผลกระทบให้การจัดส่งล่าช้าประมาณ 30 นาที จากเวลาที่นัดหมายไว้ แอดมินต้องขออภัยในความไม่สะดวกด้วยนะคะ ตอนนี้แอดมินกำลังประสานงานกับทีมจัดส่งให้ค่ะ',
    keywords: ['ฝนตก', 'ล่าช้า', 'จัดส่งช้า', 'ขออภัย', '30 นาที'],
    secondary_categories: ['ข้อร้องเรียนและการขออภัย'],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'แจ้งลูกค้าทันทีเมื่อสภาพอากาศกระทบเวลาจัดส่ง',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-008',
    category: 'การจัดส่งและติดตามสถานะ',
    scenario: 'แจ้งรอบจัดส่งด่วนภายในวัน / เช้าสุดวันถัดไป',
    script:
      'สั่งล่วงหน้าประมาณ 1-2 วันได้เลยค่ะ กรณีเร่งด่วน (08:00-17:00 น.) สามารถจัดส่งถึงปลายทางหลังลูกค้าคอนเฟิร์มการชำระเงินภายใน 2.30-3 ชั่วโมงค่ะ หากสั่งล่วงหน้าก่อน 16:30 น. สามารถจัดส่งเช้าวันถัดไป 07:00 น. ได้เลยค่ะ',
    keywords: ['ส่งด่วน', 'เช้าสุด', 'ล่วงหน้า', 'รอบส่ง', 'วันนี้'],
    secondary_categories: ['รับคำสั่งซื้อและเก็บรายละเอียด'],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'ตรวจสอบคิวทีมจัดส่งกับ Operation ก่อนยืนยันเวลาทุกครั้ง',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF',
    source: 'PDF',
  },
  {
    script_id: 'PDF-009',
    category: 'การชำระเงินและคืนเงิน',
    scenario: 'แจ้งเลขบัญชีโอนเงินบริษัท (PMF & UB)',
    script:
      'วิธีการชำระเงิน : โอนชำระเข้าบัญชีบริษัท\n• Premium Fruit (PMF) : ธนาคารกสิกรไทย บจก.พรีเมี่ยมฟรุ๊ตคอร์ปอเรชั่น เลขที่บัญชี 011-8-19-118-8\n• UncleBen (UB) : ธนาคารกรุงเทพ บจก.เดอะ นีด เนอเชอรัล เลขที่บัญชี 137-4-04033-3\nหากโอนเรียบร้อยแล้วสามารถส่งสลิปยืนยันกับทางแอดมินได้เลยนะคะ',
    keywords: ['เลขบัญชี', 'โอนเงิน', 'กสิกรไทย', 'กรุงเทพ', 'PMF', 'UB'],
    secondary_categories: ['สรุปยอดและยืนยันคำสั่งซื้อ'],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'เลือกส่งเฉพาะบัญชีของแบรนด์ที่ลูกค้าสั่งซื้อ (PMF หรือ UB)',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Payment Guide',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-010',
    category: 'การชำระเงินและคืนเงิน',
    scenario: 'ลูกค้าขอโอนมัดจำ / โอนครึ่งหนึ่งก่อน หรือสอบถามบัตรเครดิต UB',
    script:
      'ลูกค้าคะ ต้องขออภัยด้วยนะคะ ทางร้านรบกวนเป็นการชำระแบบโอนเต็มจำนวนหรือชำระผ่านบัตรเครดิตได้ค่ะ (สำหรับ UB ชำระผ่านบัตรเครดิตจะมีค่าธรรมเนียม 3% ค่ะ ลูกค้าสะดวกไหมคะ)',
    keywords: ['โอนครึ่งนึง', 'มัดจำ', 'บัตรเครดิต', 'ค่าธรรมเนียม 3%'],
    secondary_categories: [],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'PMF บัตรเครดิต 0% / UB บัตรเครดิต 3% (ส่งลิงก์ชำระให้ลูกค้า)',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-011',
    category: 'การชำระเงินและคืนเงิน',
    scenario: 'กรณีลูกค้าขอคืนเงินจากตู้กดน้ำปั่น UB ขัดข้อง',
    script:
      'สวัสดีค่ะคุณลูกค้า 😊 สำหรับการดำเนินการโอนเงินคืน รบกวนขอข้อมูลเพิ่มเติมดังนี้นะคะ\n1. สาขาที่ใช้บริการ\n2. สลิปการชำระเงิน\n3. เลขบัญชีและชื่อบัญชีสำหรับรับเงินคืน\nหลังจากทางร้านตรวจสอบข้อมูลเรียบร้อยแล้ว จะรีบดำเนินการโอนคืนภายใน 2-3 วัน พร้อมส่งสลิปยืนยันให้ทันทีค่ะ ทางร้านต้องขออภัยในความไม่สะดวกมา ณ ที่นี้ด้วยนะคะ 🙏',
    keywords: ['ตู้กดน้ำ', 'ตู้น้ำปั่น', 'คืนเงิน', 'UB', 'สลิป', 'สาขา'],
    secondary_categories: ['ข้อร้องเรียนและการขออภัย'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'เมื่อได้ข้อมูลครบให้ส่งต่อทีม Inbound (@คุณบลู) ดำเนินการโอนคืน',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'UB Refund Guide',
    brand: 'UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-012',
    category: 'การชำระเงินและคืนเงิน',
    scenario: 'กรณีลูกค้าโอนเงินเกินมา',
    script:
      'พอดีมียอดโอนเกินเข้ามาค่ะ คุณลูกค้าสะดวกให้แอดมินเพิ่มผลไม้ในเซต หรือโอนส่วนต่างคืนดีคะ',
    keywords: ['โอนเกิน', 'ส่วนต่าง', 'คืนเงิน', 'เพิ่มผลไม้'],
    secondary_categories: ['ข้อร้องเรียนและการขออภัย'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'แจ้งคุณบลูช่วยตรวจสอบยอดก่อนโอนส่วนต่างคืน',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Master Sheet p.1',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-013',
    category: 'รับคำสั่งซื้อและเก็บรายละเอียด',
    scenario: 'ถามรวบ: ขอรายละเอียดการจัดส่งทั้งหมด (สำหรับ PMF / UB)',
    script:
      'แอดมินรบกวนขอรายละเอียดสำหรับการจัดส่งเพิ่มเติมดังนี้นะคะ\n1. ชื่อ-เบอร์โทร ผู้สั่งสินค้า :\n2. ชื่อ-เบอร์โทร ผู้รับสินค้า :\n3. ที่อยู่สำหรับจัดส่ง :\n4. วันเวลาที่ต้องการจัดส่ง :\n5. สีโบว์ที่ต้องการ (เส้นใหญ่ / เส้นเล็ก) :\n6. ข้อความการ์ด (ฟรี / หากต้องการให้ลงชื่อผู้สั่งแจ้งได้เลยนะคะ จาก...) :\n7. ต้องการใบเสร็จรับเงินหรือไม่ (รับบิล / ไม่รับบิล) :\n📌 กรณีจัดส่งโรงพยาบาล รบกวนแจ้งชื่อ-นามสกุลจริงผู้ป่วย ชื่ออาคาร และเลขห้องเพิ่มเติมนะคะ',
    keywords: ['ขอรายละเอียด', 'ถามรวบ', 'ข้อมูลจัดส่ง', 'สีโบว์', 'การ์ด', 'โรงพยาบาล'],
    secondary_categories: ['สรุปยอดและยืนยันคำสั่งซื้อ'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'หมายเหตุ UB: เพิ่มโบว์ +150 บาท / PMF: ใช้เก็บข้อมูลหลังลูกค้าชำระเงินแล้ว',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Order Form Guide',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-014',
    category: 'สินค้าหมดและการเปลี่ยนสินค้า',
    scenario: 'แจ้งผลไม้ในเซตจัดโปรไม่สามารถเปลี่ยนได้ หรือฐานเค้กเปลี่ยนได้เฉพาะแตงโม/แก้วมังกร',
    script:
      'เซตนี้เป็นเซตจัดโปร ไม่สามารถเปลี่ยนผลไม้ได้ แอดมินต้องขออภัยในความไม่สะดวกด้วยนะคะ (สำหรับเซตเค้กผลไม้ ฐานล่างลูกค้าสามารถเลือกได้ว่าจะรับเป็นแตงโมล้วนหรือแก้วมังกรล้วนค่ะ)',
    keywords: ['เซตจัดโปร', 'เปลี่ยนผลไม้ไม่ได้', 'ฐานเค้ก', 'แตงโม', 'แก้วมังกร'],
    secondary_categories: ['โปรโมชั่นและสิทธิพิเศษ'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'เลือกใช้ท่อนที่ตรงกับเคส (เซตจัดโปร หรือ เค้กผลไม้)',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF',
    source: 'PDF',
  },
  {
    script_id: 'PDF-015',
    category: 'แนะนำสินค้าและขายเพิ่ม (Upsell)',
    scenario: 'Upsell รังนกแท้สูตรหวานน้อย (เยี่ยมผู้ป่วย / กระเช้าของขวัญ)',
    script:
      'ทางร้านมีโปรแลกซื้อรังนกแท้สูตรหวานน้อย ช่วยเสริมภูมิคุ้มกันให้ร่างกายได้เป็นอย่างดีค่ะ เหมาะสำหรับเยี่ยมไข้และเพิ่มความพิเศษให้กระเช้าของขวัญ 2 ขวดในราคาเพียง 200 บาทค่ะ สามารถใส่เพิ่มในเซตได้ค่ะ ลูกค้าสนใจรับเพิ่มไหมคะ',
    keywords: ['รังนก', 'Upsell', 'เยี่ยมไข้', 'เยี่ยมผู้ป่วย', '200 บาท'],
    secondary_categories: ['โปรโมชั่นและสิทธิพิเศษ'],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'ตรวจสอบโปรแลกซื้อรังนกล่าสุดและราคาเซตรวมก่อนแจ้งลูกค้า',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'Upsell Sheet p.2',
    brand: 'PMF',
    source: 'PDF',
  },
  {
    script_id: 'PDF-016',
    category: 'แนะนำสินค้าและขายเพิ่ม (Upsell)',
    scenario: 'แนะนำชุดเยี่ยมผู้ป่วย บำรุงสุขภาพ / วิตามินซีสูง (UB)',
    script:
      'ลูกค้าต้องการเยี่ยมไข้โรคไหนเป็นพิเศษไหมคะ แอดขอแนะนำ "ชุดเยี่ยมผู้ป่วย บำรุงสุขภาพ / วิตามินซีสูง" รวมผลไม้ถึง 4 ชนิด เพิ่มความสดชื่น เสริมระบบภูมิคุ้มกัน เหมาะสำหรับการเยี่ยมไข้ค่ะ พิเศษ! สั่งซื้อวันนี้ ฟรีค่าจัดส่ง สำหรับระยะทางไม่เกิน 30 กม. ค่ะ ลูกค้าสนใจแอดช่วยจัดเตรียมให้ได้นะคะ',
    keywords: ['เยี่ยมผู้ป่วย', 'เยี่ยมไข้', 'วิตามินซี', 'บำรุงสุขภาพ', 'UB'],
    secondary_categories: ['ข้อมูลสินค้าและรายละเอียด'],
    content_type: 'ตัวอย่างมีข้อมูลเฉพาะ/เปลี่ยนแปลงได้',
    readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
    use_note: 'สอบถามโรคผู้ป่วยก่อนเสมอเพื่อเลี่ยงผลไม้ต้องห้าม',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'UB Playbook p.4',
    brand: 'UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-017',
    category: 'บริการทั่วไปและปิดการขาย',
    scenario: 'ข้ามวันแล้วลูกค้ายังไม่ตอบกลับ / ลูกค้าเปลี่ยนใจ / แจ้งรับสายไม่ได้',
    script:
      'สวัสดีค่ะคุณลูกค้า ลูกค้ายังมีแพลนใช้สินค้าเนื่องในโอกาสพิเศษๆ อยู่อีกไหมคะ แอดมินช่วยดูแลให้ค่ะ (กรณีลูกค้าโทรเข้า: ทางแอดมินจะไม่สามารถรับสายได้ค่ะ ขออภัยด้วยนะคะ สามารถพิมพ์แจ้งรายละเอียดทางแชทได้เลยค่ะ)',
    keywords: ['ไม่ตอบกลับ', 'ข้ามวัน', 'ติดตาม', 'รับสายไม่ได้', 'เปลี่ยนใจ'],
    secondary_categories: [],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ใช้ติดตามลูกค้าที่เงียบข้ามวัน หรือแจ้งเมื่อลูกค้าโทรเข้าทางแชท',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
  {
    script_id: 'PDF-018',
    category: 'ข้อร้องเรียนและการขออภัย',
    scenario: 'ลูกค้ายกเลิกหรือเปลี่ยนใจไม่ใช้บริการ (สอบถามฟีดแบ็ก)',
    script:
      'รบกวนสอบถามเพิ่มเติมได้ไหมคะ ไม่ทราบว่ารอบนี้ลูกค้าเปลี่ยนใจไม่เลือกใช้บริการกับทางร้านเพราะเหตุผลไหนคะ ทางร้านอยากนำมาปรับแก้ไขและพัฒนาบริการให้ดียิ่งขึ้นค่ะ',
    keywords: ['เปลี่ยนใจ', 'ยกเลิก', 'เหตุผล', 'พัฒนาบริการ', 'ฟีดแบ็ก'],
    secondary_categories: ['บริการทั่วไปและปิดการขาย'],
    content_type: 'ข้อความตอบลูกค้า/ต้นแบบ',
    readiness: 'ใช้เป็นต้นแบบได้',
    use_note: 'ใช้สอบถามเหตุผลอย่างสุภาพเมื่อลูกค้าขอยกเลิก',
    occurrences: 1,
    source_dates: 'PDF Reference',
    source_lines: 'FAQ Playbook',
    brand: 'PMF & UB',
    source: 'PDF',
  },
];

const BANGKOK_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Bangkok',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** เวลาเป็นนาทีของวันตามเวลาไทย ไม่ขึ้นกับ timezone ของเครื่องที่รัน */
function bangkokMinutesOfDay(date: Date): number {
  const parts = BANGKOK_CLOCK.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0');
  return ((hour % 24) * 60 + minute) % (24 * 60);
}

/**
 * เงื่อนไขเวลาตัดรอบจากเอกสารต้นทาง (เวลาไทย):
 * - ก่อน 16:30 → ยังทันรอบวันนี้ ใช้ ETA ปกติ (PMF 2.30–3 ชม. / UB 3–4 ชม.)
 * - 16:30–18:00 → ออเดอร์หลังรอบ ออกเช้าวันถัดไป 11:00 น.
 * - 18:00–22:00 → ออกเช้าวันถัดไป 10:00–10:30 น.
 * คืน null เมื่อยังไม่ต้องเลื่อนรอบ
 */
function resolveCutoffEta(orderAt: Date | string | undefined): string | null {
  if (!orderAt) return null;
  const date = orderAt instanceof Date ? orderAt : new Date(orderAt);
  if (Number.isNaN(date.getTime())) return null;

  const minutes = bangkokMinutesOfDay(date);
  if (minutes < 16 * 60 + 30) return null;
  if (minutes < 18 * 60) return 'เช้าวันถัดไป 11:00 น.';
  return 'เช้าวันถัดไป 10:00 - 10:30 น.';
}

export function calculateShippingQuote(params: {
  brand: 'PMF' | 'UB';
  distanceKm: number;
  orderTotal: number;
  express2h?: boolean;
  /** จำนวนชิ้น (เรต Inter Express 450 บาทคิดต่อชิ้น) */
  quantity?: number;
  /** เวลาที่ลูกค้าสั่ง ใช้ตัดสินรอบจัดส่ง */
  orderAt?: Date | string;
}): ShippingQuote {
  const brand = params.brand === 'UB' ? 'UB' : 'PMF';
  const distance = Math.max(0, Number.isFinite(params.distanceKm) ? params.distanceKm : 0);
  const total = Math.max(0, Number.isFinite(params.orderTotal) ? params.orderTotal : 0);
  const express2h = Boolean(params.express2h);
  const quantity = Math.max(
    1,
    Math.floor(Number.isFinite(params.quantity) ? Number(params.quantity) : 1),
  );
  const cutoffEta = resolveCutoffEta(params.orderAt);
  const interExpressFee = 450 * quantity;
  const interExpressFeeText = interExpressFee.toLocaleString('th-TH');

  if (brand === 'PMF') {
    if (distance <= 10) {
      const free = total >= 1500;
      const fee = free ? 0 : 59;
      return {
        brand,
        distance_km: distance,
        order_total: total,
        express_2h: false,
        channel: 'รถจักรยานยนต์ (จัดส่งภายในวัน)',
        shipping_fee: fee,
        free_shipping_applied: free,
        estimated_eta: cutoffEta ?? 'ภายใน 2.30 - 3 ชั่วโมงหลังชำระเงิน (ตามรอบเวลาทำการ)',
        explanation: free
          ? 'ระยะทาง 1–10 กม. ยอดครบ 1,500 บาท จัดส่งฟรี'
          : 'ระยะทาง 1–10 กม. ยอดไม่ถึง 1,500 บาท ค่าจัดส่ง 59 บาท',
        customer_script: `สำหรับระยะทาง ${distance} กม. (ยอดสั่งซื้อ ${total.toLocaleString('th-TH')} บาท) ${free ? 'ได้รับสิทธิ์จัดส่งฟรีค่ะ' : `ค่าจัดส่งอยู่ที่ ${fee} บาทค่ะ`}`,
      };
    }

    if (distance <= 25) {
      const free = total >= 4000;
      const fee = free ? 0 : 159;
      return {
        brand,
        distance_km: distance,
        order_total: total,
        express_2h: false,
        channel: 'รถจักรยานยนต์ (จัดส่งภายในวัน)',
        shipping_fee: fee,
        free_shipping_applied: free,
        estimated_eta: cutoffEta ?? 'ภายใน 2.30 - 3 ชั่วโมงหลังชำระเงิน',
        explanation: free
          ? 'ระยะทาง 11–25 กม. ยอดครบ 4,000 บาท จัดส่งฟรี'
          : 'ระยะทาง 11–25 กม. ยอดไม่ถึง 4,000 บาท ค่าจัดส่ง 159 บาท',
        customer_script: `สำหรับระยะทาง ${distance} กม. (ยอดสั่งซื้อ ${total.toLocaleString('th-TH')} บาท) ${free ? 'ได้รับสิทธิ์จัดส่งฟรีค่ะ' : `ค่าจัดส่งอยู่ที่ ${fee} บาทค่ะ`}`,
      };
    }

    if (distance <= 60) {
      const extraKm = Math.ceil(distance - 25);
      const freeBase = total >= 4000;
      const fee = (freeBase ? 0 : 159) + extraKm * 10;
      return {
        brand,
        distance_km: distance,
        order_total: total,
        express_2h: false,
        channel: 'รถจักรยานยนต์ (ระยะทาง 25–60 กม.)',
        shipping_fee: fee,
        // ชื่อฟิลด์สื่อถึง "ส่งฟรีจริง" จึงเป็น true เฉพาะเมื่อไม่มีส่วนเกินกิโลเมตรให้เก็บ
        free_shipping_applied: fee === 0,
        estimated_eta: cutoffEta ?? 'ภายในวัน (ตรวจสอบรอบจัดส่งกับ Operation)',
        explanation: freeBase
          ? `ยอดครบ 4,000 บาท ฟรีค่าส่งพื้นฐาน 159 บาท คิดเฉพาะระยะทางเกิน 25 กม. (${extraKm} กม. × 10 บาท = ${fee} บาท)`
          : `ค่าส่งพื้นฐาน 159 บาท + ระยะทางเกิน 25 กม. (${extraKm} กม. × 10 บาท) = ${fee} บาท`,
        customer_script: `สำหรับระยะทาง ${distance} กม. ค่าจัดส่งอยู่ที่ ${fee.toLocaleString('th-TH')} บาทค่ะ${freeBase ? ' (ฟรีค่าส่งพื้นฐาน 159 บาทแล้ว คิดเฉพาะส่วนต่างกิโลเมตรที่เกิน 25 กม. ค่ะ)' : ''}`,
      };
    }

    return {
      brand,
      distance_km: distance,
      order_total: total,
      express_2h: false,
      channel: 'รถห้องเย็น Inter Express / ขนส่งต่างจังหวัด',
      shipping_fee: interExpressFee,
      free_shipping_applied: false,
      estimated_eta: '2 - 3 วันหลังจากทางร้านส่งมอบให้ขนส่ง (ไม่สามารถกำหนดเวลาได้)',
      explanation: `ระยะทางเกิน 60 กม. / ต่างจังหวัด จัดส่งรถห้องเย็น Inter Express ค่าขนส่ง ${interExpressFeeText} บาท (450 บาทต่อชิ้น × ${quantity} ชิ้น)`,
      customer_script: `ทางร้านจัดส่งถึงที่หมายด้วยบริการรถแช่เย็น Inter Express ระยะเวลา 2-3 วันหลังจากทางร้านจัดส่งให้ขนส่ง ค่าขนส่ง ${interExpressFeeText} บาท (450 บาทต่อชิ้น × ${quantity} ชิ้น) ค่ะ (ไม่สามารถกำหนดเวลาที่แน่นอนได้นะคะ)`,
    };
  }

  // UB (UncleBen)
  if (distance <= 30) {
    const fee = express2h ? 200 : 0;
    return {
      brand,
      distance_km: distance,
      order_total: total,
      express_2h: express2h,
      channel: express2h ? 'UB จัดส่งด่วนภายใน 2 ชม.' : 'UB จัดส่งมาตรฐาน (≤ 30 กม.)',
      shipping_fee: fee,
      free_shipping_applied: !express2h,
      estimated_eta:
        cutoffEta ??
        (express2h ? 'ด่วนภายใน 2 ชั่วโมง' : 'ภายใน 3 - 4 ชั่วโมงหลังชำระเงิน (ตามรอบเวลาทำการ)'),
      explanation: express2h
        ? 'ระยะทางไม่เกิน 30 กม. ส่งฟรีปกติ แต่เลือกส่งด่วนภายใน 2 ชม. คิดเพิ่ม 200 บาท'
        : 'ระยะทางไม่เกิน 30 กิโลเมตร จัดส่งฟรี',
      customer_script: express2h
        ? `ระยะทาง ${distance} กม. กรณีจัดส่งด่วนภายใน 2 ชั่วโมง ค่าจัดส่งเพิ่มเติมอยู่ที่ 200 บาทค่ะ`
        : `ระยะทาง ${distance} กม. จัดส่งฟรีค่ะ (ระยะทางไม่เกิน 30 กิโลเมตร)`,
    };
  }

  if (distance <= 40) {
    const fee = express2h ? 400 : 200;
    return {
      brand,
      distance_km: distance,
      order_total: total,
      express_2h: express2h,
      channel: express2h ? 'UB 31–40 กม. + ส่งด่วน 2 ชม.' : 'UB 31–40 กม.',
      shipping_fee: fee,
      free_shipping_applied: false,
      estimated_eta:
        cutoffEta ??
        (express2h ? 'ด่วนภายใน 2 ชั่วโมง' : 'ภายใน 3 - 4 ชั่วโมงหลังชำระเงิน (ตามรอบเวลาทำการ)'),
      explanation: express2h
        ? 'ระยะทาง 31–40 กม. ค่าส่ง 200 บาท + ส่งด่วนภายใน 2 ชม. 200 บาท = 400 บาท'
        : 'ระยะทาง 31–40 กม. ค่าจัดส่ง 200 บาท',
      customer_script: `ระยะทาง ${distance} กม. ค่าจัดส่งอยู่ที่ ${fee} บาทค่ะ${express2h ? ' (รวมค่าส่งด่วนภายใน 2 ชั่วโมงแล้ว)' : ''}`,
    };
  }

  if (distance <= 60 && express2h) {
    return {
      brand,
      distance_km: distance,
      order_total: total,
      express_2h: true,
      channel: 'UB 40.1–60 กม. (จัดส่งภายในวัน)',
      shipping_fee: 400,
      free_shipping_applied: false,
      estimated_eta: cutoffEta ?? 'จัดส่งภายในวัน',
      explanation: 'ระยะทาง 40.1–60 กม. หากต้องการรับสินค้าภายในวัน ค่าจัดส่ง 400 บาท',
      customer_script: `ระยะทาง ${distance} กม. หากต้องการจัดส่งภายในวัน ค่าจัดส่งอยู่ที่ 400 บาทค่ะ`,
    };
  }

  // เกิน 60 กม. = ต่างจังหวัดไกล → Inter Express 450 บาทต่อชิ้น ตามเอกสารต้นทาง
  if (distance > 60) {
    return {
      brand,
      distance_km: distance,
      order_total: total,
      express_2h: false,
      channel: 'UB รถเย็น Inter Express (เกิน 60 กม. / ต่างจังหวัด)',
      shipping_fee: interExpressFee,
      free_shipping_applied: false,
      estimated_eta: 'ถึงปลายทางไม่เกิน 2 วันหลังทางร้านจัดส่ง',
      explanation: `ระยะทางเกิน 60 กม. (ต่างจังหวัด) ส่งผ่านรถห้องเย็น Inter Express ค่าจัดส่ง ${interExpressFeeText} บาท (450 บาทต่อชิ้น × ${quantity} ชิ้น)`,
      customer_script: `ระยะทางเกิน 60 กม. ทางร้านจัดส่งผ่านรถเย็น Inter Express ถึงปลายทางไม่เกิน 2 วันหลังจัดส่ง ค่าจัดส่ง ${interExpressFeeText} บาท (450 บาทต่อชิ้น × ${quantity} ชิ้น) ค่ะ`,
    };
  }

  // 40.1–60 กม. ที่ไม่ได้ขอส่งภายในวัน → Inter Express 200 บาท
  return {
    brand,
    distance_km: distance,
    order_total: total,
    express_2h: false,
    channel: 'UB รถเย็น Inter Express (40.1–60 กม.)',
    shipping_fee: 200,
    free_shipping_applied: false,
    estimated_eta: 'ถึงปลายทางไม่เกิน 2 วันหลังทางร้านจัดส่ง',
    explanation:
      'ระยะทาง 40.1–60 กม. ส่งผ่าน Inter Express ค่าจัดส่ง 200 บาท (หากต้องการส่งภายในวัน คิด 400 บาท)',
    customer_script:
      'ระยะทางเกิน 40 กม. ทางร้านจัดส่งผ่านรถเย็น Inter Express ถึงปลายทางไม่เกิน 2 วันหลังจัดส่ง ค่าจัดส่ง 200 บาทค่ะ (หากต้องการให้ส่งภายในวัน ค่าจัดส่ง 400 บาทค่ะ)',
  };
}

/**
 * เวอร์ชันของชุดกฎที่ใช้คำนวณยอด/ค่าส่ง — ขยับเมื่อนโยบายในเอกสารต้นทางเปลี่ยน
 * (ที่มาของกฎ: public/assets/aistudio/ ฉบับที่ใช้อยู่ในวันที่นี้)
 */
export const POLICY_VERSION = '2026.12.04';

/**
 * ข้อตกลงที่เอกสารต้นทางไม่ได้เขียนไว้ตรง ๆ — คืนออกมาใน /api/orders/summary
 * เพื่อให้ผู้ใช้ API ตรวจสอบได้ว่ายอดไหนอิงการตีความใด
 */
export const ORDER_SUMMARY_ASSUMPTIONS: string[] = [
  'ค่าธรรมเนียมบัตรเครดิต 3% ของ UB คิดจากยอดสินค้าหลังหักส่วนลด ไม่รวมค่าจัดส่ง (ตามตัวอย่าง 1,150 + 34.50 + 200 = 1,384.5)',
  'เกณฑ์ส่งฟรีคิดจากยอดสินค้าก่อนหักส่วนลดสมาชิก (เอกสารเขียนว่า "ยอดสั่งซื้อ")',
  'ค่าโบว์สีของ UB 150 บาท/ออเดอร์ ไม่นับเป็นยอดสินค้า จึงไม่กระทบเกณฑ์ส่งฟรีและไม่ถูกคิดค่าธรรมเนียมบัตร',
  'การ์ดอวยพรฟรีทุกแบรนด์ ไม่มีค่าใช้จ่ายเพิ่ม จึงไม่แสดงเป็นบรรทัดในสรุปยอด',
  'รอบเวลา 16:30–18:00 เลื่อนเป็นเช้าวันถัดไป 11:00 น. และ 18:00 ขึ้นไปเป็น 10:00–10:30 น. (ตีความจากเอกสาร ไม่ได้ระบุเป็นตาราง)',
  'UB ระยะ 40.1–60 กม. ที่ขอส่งภายในวัน คิด 400 บาท (เอกสารระบุตัวอย่างเฉพาะช่วงไม่เกิน 40 กม.)',
];

export interface OrderSummary {
  brand: 'PMF' | 'UB';
  payment_method: 'transfer' | 'credit_card';
  product_total: number;
  first_time_member_discount: number;
  discounted_product_total: number;
  bow_fee: number;
  shipping_fee: number;
  credit_card_fee: number;
  total: number;
  free_shipping_applied: boolean;
  /** เกณฑ์ยอดส่งฟรีที่ใช้กับช่วงระยะทางนี้ — null = ช่วงนี้ไม่มีเกณฑ์ (จ่ายค่าส่งทุกกรณี) */
  free_shipping_threshold: number | null;
  /** อีกกี่บาทถึงเกณฑ์ส่งฟรี (0 = ถึงเกณฑ์แล้ว) — null = ไม่มีเกณฑ์ให้ไปถึง */
  remaining_to_free_shipping: number | null;
  estimated_eta: string;
  breakdown: string[];
  policy_version: string;
  assumptions: string[];
}

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;
const money = (value: number): string =>
  value.toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** ฟอร์แมตจำนวนเงินแบบเดียวกับ breakdown — ใช้กับสคริปต์สรุปยอดที่ส่งลูกค้า */
export const formatBaht = money;

export interface FreeShippingProgress {
  free_shipping_threshold: number | null;
  remaining_to_free_shipping: number | null;
}

/**
 * เกณฑ์ส่งฟรีตามแบรนด์และช่วงระยะทาง (อิงเงื่อนไขเดียวกับ calculateShippingQuote):
 * - PMF 1–10 กม. ครบ 1,500 บาท · 11–25 กม. ครบ 4,000 บาท
 * - PMF 26–60 กม. ครบ 4,000 บาท ฟรีเฉพาะค่าส่งพื้นฐาน 159 บาท แต่ยังเก็บส่วนเกินกิโลเมตร
 *   → ไม่มีทางได้ส่งฟรีเต็มจำนวน จึงไม่นับเป็นเกณฑ์
 * - PMF เกิน 60 กม. และ UB เกิน 30 กม. คิดตามอัตราต่อชิ้น ไม่มีเกณฑ์ส่งฟรี
 * - UB ไม่เกิน 30 กม. ส่งฟรีอยู่แล้วโดยไม่ขึ้นกับยอด (ด่วน 2 ชม. เป็นค่าบริการเสริมที่ยกเว้นไม่ได้)
 * เกณฑ์ทั้งหมดคิดจากยอดสินค้าก่อนหักส่วนลด และไม่รวมค่าโบว์
 */
export function resolveFreeShippingProgress(params: {
  brand: 'PMF' | 'UB';
  distanceKm: number;
  productTotal: number;
  express2h?: boolean;
}): FreeShippingProgress {
  const distance = Math.max(0, Number.isFinite(params.distanceKm) ? params.distanceKm : 0);
  const productTotal = Math.max(
    0,
    Number.isFinite(params.productTotal) ? params.productTotal : 0,
  );
  const noThreshold: FreeShippingProgress = {
    free_shipping_threshold: null,
    remaining_to_free_shipping: null,
  };

  if (params.brand === 'UB') {
    if (distance <= 30 && params.express2h !== true) {
      return { free_shipping_threshold: null, remaining_to_free_shipping: 0 };
    }
    return noThreshold;
  }

  const threshold = distance <= 10 ? 1500 : distance <= 25 ? 4000 : null;
  if (threshold === null) return noThreshold;

  return {
    free_shipping_threshold: threshold,
    remaining_to_free_shipping: round2(Math.max(0, threshold - productTotal)),
  };
}

/**
 * โปรสมาชิกครั้งแรกตามเอกสารต้นทาง (คิดจากยอดสินค้า ไม่รวมค่าจัดส่ง)
 * - PMF: ครบ 2,000 ลด 150 / ครบ 1,500 ลด 100 / ครบ 1,000 ลด 50
 * - UB: ลด 100 เมื่อยอดขั้นต่ำ 1,290 บาท
 */
function firstTimeMemberDiscount(brand: 'PMF' | 'UB', productTotal: number): number {
  if (brand === 'UB') return productTotal >= 1290 ? 100 : 0;
  if (productTotal >= 2000) return 150;
  if (productTotal >= 1500) return 100;
  if (productTotal >= 1000) return 50;
  return 0;
}

/**
 * สรุปยอดชำระ = ยอดสินค้า - โปรสมาชิกครั้งแรก + ค่าโบว์ + ค่าจัดส่ง + ค่าธรรมเนียมบัตรเครดิต
 *
 * ข้อตกลงที่ยึดตามเอกสาร:
 * - ค่าธรรมเนียมบัตร 3% เฉพาะ UB และคิดจากยอดสินค้า (ไม่รวมค่าจัดส่ง) ตามตัวอย่างใน PDF
 *   (1,150 + 34.50 + 200 = 1,384.5)
 * - ค่าธรรมเนียมคิดจากยอดสินค้าหลังหักส่วนลดสมาชิกแล้ว (ยอดที่ลูกค้าจ่ายจริง)
 * - เกณฑ์ส่งฟรีคิดจากยอดสินค้าก่อนหักส่วนลด (เอกสารเขียนว่า "ยอดสั่งซื้อ")
 * - โบว์สีของ UB +150 บาท/ออเดอร์ (สคริปต์ขอข้อมูลจัดส่ง UB ระบุ "สีโบว์ที่ต้องการ (+150 บาท)"
 *   และตัวอย่างสรุปยอดในสคริปต์ SA-048 คือ 990 + โบว์ 150 = 1,140) — ค่าโบว์ไม่นับเป็นยอดสินค้า
 *   จึงไม่กระทบเกณฑ์ส่งฟรี และไม่ถูกคิดค่าธรรมเนียมบัตร 3%
 * - การ์ดอวยพรฟรีทุกแบรนด์ ไม่มีค่าใช้จ่ายเพิ่ม
 */
export function calculateOrderSummary(params: {
  brand: 'PMF' | 'UB';
  productTotal: number;
  distanceKm: number;
  quantity?: number;
  express2h?: boolean;
  orderAt?: Date | string;
  paymentMethod?: 'transfer' | 'credit_card';
  firstTimeMember?: boolean;
  /** ขอโบว์สี — UB คิดเพิ่ม 150 บาท/ออเดอร์, PMF ไม่มีค่าใช้จ่ายตามเอกสาร */
  bow?: boolean;
}): OrderSummary {
  const brand = params.brand === 'UB' ? 'UB' : 'PMF';
  const productTotal = round2(Math.max(0, Number.isFinite(params.productTotal) ? params.productTotal : 0));
  const paymentMethod = params.paymentMethod === 'credit_card' ? 'credit_card' : 'transfer';

  const discount = params.firstTimeMember ? firstTimeMemberDiscount(brand, productTotal) : 0;
  const discountedProductTotal = round2(Math.max(0, productTotal - discount));
  const bowFee = params.bow === true && brand === 'UB' ? 150 : 0;

  const quote = calculateShippingQuote({
    brand,
    distanceKm: params.distanceKm,
    orderTotal: productTotal,
    express2h: params.express2h,
    quantity: params.quantity,
    orderAt: params.orderAt,
  });

  // UB เก็บค่าธรรมเนียมบัตรเครดิต 3%, PMF 0% — คิดเฉพาะยอดสินค้า
  const creditCardFee =
    paymentMethod === 'credit_card' && brand === 'UB' ? round2(discountedProductTotal * 0.03) : 0;
  const total = round2(discountedProductTotal + bowFee + quote.shipping_fee + creditCardFee);

  // อีกกี่บาทถึงเกณฑ์ส่งฟรี — คิดจากยอดสินค้าก่อนหักส่วนลด (เกณฑ์เดียวกับที่ quote ใช้)
  const freeShipping = resolveFreeShippingProgress({
    brand,
    distanceKm: params.distanceKm,
    productTotal,
    express2h: params.express2h,
  });

  const breakdown: string[] = [`ยอดสินค้า ${money(productTotal)} บาท`];
  if (discount > 0) {
    breakdown.push(`ส่วนลดสมาชิกครั้งแรก ${money(discount)} บาท`);
  }
  // พิมพ์เฉพาะรายการที่มียอดเงินจริง (การ์ดอวยพรฟรี และโบว์ PMF ที่ไม่มีค่าใช้จ่าย จึงไม่ลง breakdown)
  if (bowFee > 0) {
    breakdown.push(`โบว์สี ${money(bowFee)} บาท`);
  }
  if (paymentMethod === 'credit_card') {
    breakdown.push(
      creditCardFee > 0
        ? `ค่าธรรมเนียมบัตรเครดิต 3% = ${money(creditCardFee)} บาท (คิดจากยอดสินค้า ไม่รวมค่าจัดส่ง)`
        : 'ค่าธรรมเนียมบัตรเครดิต 0 บาท (PMF ไม่มีค่าธรรมเนียม)',
    );
  }
  breakdown.push(
    quote.shipping_fee === 0
      ? 'ค่าจัดส่ง 0 บาท (ส่งฟรี)'
      : `ค่าจัดส่ง ${money(quote.shipping_fee)} บาท`,
  );
  breakdown.push(`ยอดชำระรวม ${money(total)} บาท`);

  return {
    brand,
    payment_method: paymentMethod,
    product_total: productTotal,
    first_time_member_discount: discount,
    discounted_product_total: discountedProductTotal,
    bow_fee: bowFee,
    shipping_fee: quote.shipping_fee,
    credit_card_fee: creditCardFee,
    total,
    free_shipping_applied: quote.free_shipping_applied,
    free_shipping_threshold: freeShipping.free_shipping_threshold,
    remaining_to_free_shipping: freeShipping.remaining_to_free_shipping,
    estimated_eta: quote.estimated_eta,
    breakdown,
    policy_version: POLICY_VERSION,
    assumptions: [...ORDER_SUMMARY_ASSUMPTIONS],
  };
}
