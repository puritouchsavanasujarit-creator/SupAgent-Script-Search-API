import fs from 'fs';
import path from 'path';
import type {
  BrandTag,
  CategorySummary,
  ScriptReadiness,
  ScriptRecord,
} from '../src/types/script.ts';
import { PDF_SUPPLEMENTAL_SCRIPTS } from './pdfData.ts';

interface CustomStore {
  added: ScriptRecord[];
  overrides: Record<string, Partial<ScriptRecord>>;
}

function parseCsvRfc4180(raw: string): string[][] {
  const input = raw.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function inferBrand(script: string, scenario: string): BrandTag {
  const combined = `${script} ${scenario}`;
  const isUb =
    /\bUB\b|UncleBen|ปิ่นโต|30\s*กม|30\s*กิโล|ตู้กด|1290|0926644044/i.test(combined);
  const isPmf =
    /\bPMF\b|NY\d+|159\s*บาท|25\s*กม|25\s*กิโล|กสิกร|0918908188/i.test(combined);

  if (isUb && !isPmf) return 'UB';
  if (isPmf && !isUb) return 'PMF';
  return 'PMF & UB';
}

function splitCommaList(val: string | undefined): string[] {
  if (!val) return [];
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export class ScriptDatabase {
  private readonly csvPath: string;
  private readonly storeDir: string;
  private readonly storePath: string;
  private baseScripts: ScriptRecord[] = [];
  private customStore: CustomStore = { added: [], overrides: {} };

  constructor() {
    this.csvPath = path.resolve(
      process.cwd(),
      'public/assets/aistudio/SupAgent_Script_Database_0ba208f6.csv',
    );
    this.storeDir = path.resolve(process.cwd(), 'data');
    this.storePath = path.resolve(this.storeDir, 'custom-scripts.json');
    this.loadBaseData();
    this.loadCustomStore();
  }

  private loadBaseData(): void {
    const csvScripts: ScriptRecord[] = [];
    if (fs.existsSync(this.csvPath)) {
      const content = fs.readFileSync(this.csvPath, 'utf-8');
      const rows = parseCsvRfc4180(content);
      if (rows.length > 1) {
        const headers = rows[0].map((h) => h.trim());
        const idx = (name: string) => headers.indexOf(name);

        for (let r = 1; r < rows.length; r++) {
          const cols = rows[r];
          if (cols.length < 4) continue;
          const scriptId = (cols[idx('script_id')] || '').trim();
          const scriptText = (cols[idx('script')] || '').trim();
          if (!scriptId || !scriptText) continue;

          const scenario = (cols[idx('scenario')] || '').trim();
          const readinessRaw = (cols[idx('readiness')] || '').trim();
          const readiness: ScriptReadiness =
            readinessRaw === 'ใช้เป็นต้นแบบได้'
              ? 'ใช้เป็นต้นแบบได้'
              : 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง';

          csvScripts.push({
            script_id: scriptId,
            category: (cols[idx('category')] || 'บริการทั่วไปและปิดการขาย').trim(),
            scenario,
            script: scriptText,
            keywords: splitCommaList(cols[idx('keywords')]),
            secondary_categories: splitCommaList(cols[idx('secondary_categories')]),
            content_type: (cols[idx('content_type')] || 'ข้อความตอบลูกค้า/ต้นแบบ').trim(),
            readiness,
            use_note: (cols[idx('use_note')] || '').trim(),
            occurrences: Math.max(1, Number.parseInt(cols[idx('occurrences')] || '1', 10) || 1),
            source_dates: (cols[idx('source_dates')] || '').trim(),
            source_lines: (cols[idx('source_lines')] || '').trim(),
            brand: inferBrand(scriptText, scenario),
            source: 'CSV',
          });
        }
      }
    }

    this.baseScripts = [...csvScripts, ...PDF_SUPPLEMENTAL_SCRIPTS];
  }

  private loadCustomStore(): void {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<CustomStore>;
        this.customStore = {
          added: Array.isArray(parsed.added) ? parsed.added : [],
          overrides:
            parsed.overrides && typeof parsed.overrides === 'object'
              ? parsed.overrides
              : {},
        };
      }
    } catch {
      this.customStore = { added: [], overrides: {} };
    }
  }

  private saveCustomStore(): void {
    if (!fs.existsSync(this.storeDir)) {
      fs.mkdirSync(this.storeDir, { recursive: true });
    }
    const resolved = path.resolve(this.storePath);
    if (!resolved.startsWith(this.storeDir + path.sep)) {
      throw new Error('Invalid store path');
    }
    fs.writeFileSync(resolved, JSON.stringify(this.customStore, null, 2), 'utf-8');
  }

  public getAllScripts(): ScriptRecord[] {
    const mergedBase = this.baseScripts.map((item) => {
      const override = this.customStore.overrides[item.script_id];
      if (!override) return item;
      return {
        ...item,
        ...override,
        script_id: item.script_id,
        source: item.source,
      };
    });

    return [...this.customStore.added, ...mergedBase];
  }

  public queryScripts(params: {
    q?: string;
    category?: string;
    readiness?: string;
    brand?: string;
    source?: string;
    limit?: number;
    offset?: number;
  }): { total: number; count: number; scripts: ScriptRecord[] } {
    const all = this.getAllScripts();
    const q = (params.q || '').trim().toLowerCase();
    const category = (params.category || '').trim();
    const readiness = (params.readiness || '').trim();
    const brand = (params.brand || '').trim().toUpperCase();
    const source = (params.source || '').trim().toUpperCase();

    let filtered = all.filter((item) => {
      if (category && category !== 'ALL') {
        const matchesPrimary = item.category === category;
        const matchesSecondary = item.secondary_categories.includes(category);
        if (!matchesPrimary && !matchesSecondary) return false;
      }
      if (readiness && readiness !== 'ALL' && item.readiness !== readiness) {
        return false;
      }
      if (brand && brand !== 'ALL') {
        if (brand === 'PMF' && item.brand !== 'PMF' && item.brand !== 'PMF & UB') {
          return false;
        }
        if (brand === 'UB' && item.brand !== 'UB' && item.brand !== 'PMF & UB') {
          return false;
        }
      }
      if (source && source !== 'ALL' && item.source !== source) {
        return false;
      }
      return true;
    });

    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored: Array<{ item: ScriptRecord; score: number }> = [];

      for (const item of filtered) {
        const idLow = item.script_id.toLowerCase();
        const catLow = item.category.toLowerCase();
        const scenLow = item.scenario.toLowerCase();
        const scriptLow = item.script.toLowerCase();
        const kwLow = item.keywords.join(' ').toLowerCase();
        const noteLow = item.use_note.toLowerCase();
        const combined = `${idLow} ${catLow} ${scenLow} ${kwLow} ${scriptLow} ${noteLow}`;

        const allTokensMatch = tokens.every((t) => combined.includes(t));
        if (!allTokensMatch) continue;

        let score = 0;
        if (idLow === q) score += 100;
        else if (idLow.includes(q)) score += 50;

        for (const t of tokens) {
          if (kwLow.includes(t)) score += 25;
          if (scenLow.includes(t)) score += 20;
          if (catLow.includes(t)) score += 15;
          if (scriptLow.includes(t)) score += 10;
          if (noteLow.includes(t)) score += 5;
        }

        if (item.readiness === 'ใช้เป็นต้นแบบได้') score += 2;
        score += Math.min(item.occurrences, 5);
        scored.push({ item, score });
      }

      scored.sort((a, b) => b.score - a.score);
      filtered = scored.map((s) => s.item);
    }

    const total = filtered.length;
    const offset = Math.max(0, Number(params.offset) || 0);
    const limit = Math.min(500, Math.max(1, Number(params.limit) || 200));
    const sliced = filtered.slice(offset, offset + limit);

    return {
      total,
      count: sliced.length,
      scripts: sliced,
    };
  }

  public getScriptById(id: string): ScriptRecord | undefined {
    const target = id.trim().toUpperCase();
    return this.getAllScripts().find((s) => s.script_id.toUpperCase() === target);
  }

  public getCategories(): CategorySummary[] {
    const all = this.getAllScripts();
    const map = new Map<string, CategorySummary>();

    for (const s of all) {
      const existing = map.get(s.category) || {
        name: s.category,
        total: 0,
        ready_count: 0,
        verify_count: 0,
      };
      existing.total += 1;
      if (s.readiness === 'ใช้เป็นต้นแบบได้') {
        existing.ready_count += 1;
      } else {
        existing.verify_count += 1;
      }
      map.set(s.category, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }

  public createScript(input: {
    category: string;
    scenario: string;
    script: string;
    keywords?: string[];
    readiness?: ScriptReadiness;
    use_note?: string;
    brand?: BrandTag;
  }): ScriptRecord {
    const existingIds = new Set(this.getAllScripts().map((s) => s.script_id));
    let num = this.customStore.added.length + 1;
    let nextId = `CUS-${String(num).padStart(3, '0')}`;
    while (existingIds.has(nextId)) {
      num++;
      nextId = `CUS-${String(num).padStart(3, '0')}`;
    }

    const record: ScriptRecord = {
      script_id: nextId,
      category: input.category.trim().slice(0, 120),
      scenario: input.scenario.trim().slice(0, 240),
      script: input.script.trim().slice(0, 4000),
      keywords: (input.keywords || [])
        .map((k) => k.trim())
        .filter(Boolean)
        .slice(0, 20),
      secondary_categories: [],
      content_type: 'ข้อความตอบลูกค้า/กำหนดเอง',
      readiness:
        input.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
          ? 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
          : 'ใช้เป็นต้นแบบได้',
      use_note: (input.use_note || '').trim().slice(0, 500),
      occurrences: 1,
      source_dates: new Date().toISOString().slice(0, 10),
      source_lines: 'API / UI Created',
      brand:
        input.brand === 'PMF' || input.brand === 'UB' ? input.brand : 'PMF & UB',
      source: 'CUSTOM',
      updated_at: new Date().toISOString(),
    };

    this.customStore.added.unshift(record);
    this.saveCustomStore();
    return record;
  }

  public updateScript(
    id: string,
    patch: {
      category?: string;
      scenario?: string;
      script?: string;
      keywords?: string[];
      readiness?: ScriptReadiness;
      use_note?: string;
      brand?: BrandTag;
    },
  ): ScriptRecord | null {
    const targetId = id.trim().toUpperCase();
    const customIdx = this.customStore.added.findIndex(
      (s) => s.script_id.toUpperCase() === targetId,
    );

    const sanitized: Partial<ScriptRecord> = {
      updated_at: new Date().toISOString(),
    };
    if (typeof patch.category === 'string' && patch.category.trim()) {
      sanitized.category = patch.category.trim().slice(0, 120);
    }
    if (typeof patch.scenario === 'string' && patch.scenario.trim()) {
      sanitized.scenario = patch.scenario.trim().slice(0, 240);
    }
    if (typeof patch.script === 'string' && patch.script.trim()) {
      sanitized.script = patch.script.trim().slice(0, 4000);
    }
    if (Array.isArray(patch.keywords)) {
      sanitized.keywords = patch.keywords
        .map((k) => String(k).trim())
        .filter(Boolean)
        .slice(0, 20);
    }
    if (
      patch.readiness === 'ใช้เป็นต้นแบบได้' ||
      patch.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
    ) {
      sanitized.readiness = patch.readiness;
    }
    if (typeof patch.use_note === 'string') {
      sanitized.use_note = patch.use_note.trim().slice(0, 500);
    }
    if (patch.brand === 'PMF' || patch.brand === 'UB' || patch.brand === 'PMF & UB') {
      sanitized.brand = patch.brand;
    }

    if (customIdx >= 0) {
      this.customStore.added[customIdx] = {
        ...this.customStore.added[customIdx],
        ...sanitized,
      };
      this.saveCustomStore();
      return this.customStore.added[customIdx];
    }

    const baseItem = this.baseScripts.find(
      (s) => s.script_id.toUpperCase() === targetId,
    );
    if (!baseItem) return null;

    this.customStore.overrides[baseItem.script_id] = {
      ...(this.customStore.overrides[baseItem.script_id] || {}),
      ...sanitized,
    };
    this.saveCustomStore();
    return this.getScriptById(baseItem.script_id) || null;
  }

  public deleteScript(id: string): { deleted: boolean; resetOverride?: boolean } {
    const targetId = id.trim().toUpperCase();
    const customIdx = this.customStore.added.findIndex(
      (s) => s.script_id.toUpperCase() === targetId,
    );
    if (customIdx >= 0) {
      this.customStore.added.splice(customIdx, 1);
      this.saveCustomStore();
      return { deleted: true };
    }

    const baseItem = this.baseScripts.find(
      (s) => s.script_id.toUpperCase() === targetId,
    );
    if (baseItem && this.customStore.overrides[baseItem.script_id]) {
      delete this.customStore.overrides[baseItem.script_id];
      this.saveCustomStore();
      return { deleted: false, resetOverride: true };
    }

    return { deleted: false };
  }
}
