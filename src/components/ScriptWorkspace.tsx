import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CategorySummary, ScriptRecord } from '../types/script';

interface ScriptWorkspaceProps {
  scripts: ScriptRecord[];
  categories: CategorySummary[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string;
  selectedReadiness: string;
  selectedBrand: string;
  selectedSource: string;
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: string) => void;
  onReadinessChange: (r: string) => void;
  onBrandChange: (b: string) => void;
  onSourceChange: (s: string) => void;
  onEditScript: (script: ScriptRecord) => void;
  onDeleteOrResetScript: (script: ScriptRecord) => Promise<void>;
  onScheduleCalendar: (script: ScriptRecord, composedMessage: string) => void;
  onRetry: () => void;
}

const BLANK_PATTERN = /(\.{3,}|XXX|xxx|\[[^\]]+\])/g;

export const ScriptWorkspace: React.FC<ScriptWorkspaceProps> = ({
  scripts,
  categories,
  loading,
  error,
  searchQuery,
  selectedCategory,
  selectedReadiness,
  selectedBrand,
  selectedSource,
  onSearchChange,
  onCategoryChange,
  onReadinessChange,
  onBrandChange,
  onSourceChange,
  onEditScript,
  onDeleteOrResetScript,
  onScheduleCalendar,
  onRetry,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState('');
  const [blankValues, setBlankValues] = useState<Record<number, string>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedScript = useMemo(() => {
    if (!scripts.length) return null;
    if (selectedId) {
      const found = scripts.find((s) => s.script_id === selectedId);
      if (found) return found;
    }
    return scripts[0];
  }, [scripts, selectedId]);

  const detectedBlanks = useMemo(() => {
    if (!selectedScript) return [];
    const matches: Array<{ index: number; token: string }> = [];
    let match: RegExpExecArray | null;
    const re = new RegExp(BLANK_PATTERN.source, 'g');
    let idx = 0;
    while ((match = re.exec(selectedScript.script)) !== null) {
      matches.push({ index: idx, token: match[0] });
      idx++;
    }
    return matches;
  }, [selectedScript]);

  useEffect(() => {
    if (!selectedScript) {
      setComposerText('');
      setBlankValues({});
      return;
    }
    setComposerText(selectedScript.script);
    setBlankValues({});
  }, [selectedScript]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleBlankInputChange = (blankIdx: number, val: string) => {
    if (!selectedScript) return;
    const nextMap = { ...blankValues, [blankIdx]: val };
    setBlankValues(nextMap);

    let occurrence = 0;
    const replaced = selectedScript.script.replace(BLANK_PATTERN, (token) => {
      const custom = nextMap[occurrence];
      occurrence++;
      return custom && custom.trim().length > 0 ? custom : token;
    });
    setComposerText(replaced);
  };

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard fallback
    }
  };

  const totalCount = useMemo(
    () => categories.reduce((acc, c) => acc + c.total, 0),
    [categories],
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Sidebar: Filters & Categories */}
      <aside className="lg:col-span-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-900">ตัวกรองฐานข้อมูล</h2>
            {(selectedCategory !== 'ALL' ||
              selectedReadiness !== 'ALL' ||
              selectedBrand !== 'ALL' ||
              selectedSource !== 'ALL' ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onCategoryChange('ALL');
                  onReadinessChange('ALL');
                  onBrandChange('ALL');
                  onSourceChange('ALL');
                }}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
              >
                ล้างตัวกรอง
              </button>
            )}
          </div>

          {/* Brand Filter */}
          <div className="mt-4">
            <div className="text-xs font-medium text-slate-600">แบรนด์</div>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
              {(['ALL', 'PMF', 'UB'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => onBrandChange(b)}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedBrand === b
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {b === 'ALL' ? 'ทั้งหมด' : b}
                </button>
              ))}
            </div>
          </div>

          {/* Readiness Filter */}
          <div className="mt-4">
            <div className="text-xs font-medium text-slate-600">สถานะความพร้อม</div>
            <div className="mt-1.5 flex flex-col gap-1">
              {[
                { value: 'ALL', label: 'ทั้งหมด' },
                { value: 'ใช้เป็นต้นแบบได้', label: 'ใช้เป็นต้นแบบได้' },
                {
                  value: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
                  label: 'ต้องตรวจสอบก่อนส่ง',
                },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onReadinessChange(opt.value)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    selectedReadiness === opt.value
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Source Filter */}
          <div className="mt-4">
            <div className="text-xs font-medium text-slate-600">แหล่งที่มา</div>
            <div className="mt-1.5 grid grid-cols-5 gap-1 rounded-lg bg-slate-100 p-1">
              {(['ALL', 'CSV', 'PDF', 'CUSTOM', 'TEMPLATE'] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => onSourceChange(src)}
                  className={`rounded-md px-1.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedSource === src
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {src === 'ALL' ? 'รวม' : src === 'TEMPLATE' ? 'TPL' : src}
                </button>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="text-xs font-medium text-slate-600">หมวดหมู่คำถาม</div>
            <div className="mt-2 max-h-[420px] space-y-0.5 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => onCategoryChange('ALL')}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-slate-900 font-medium text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">ทุกหมวดหมู่</span>
                <span className="ml-2 font-mono text-[11px] tabular-nums opacity-80">
                  {totalCount}
                </span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => onCategoryChange(cat.name)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    selectedCategory === cat.name
                      ? 'bg-slate-900 font-medium text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="ml-2 font-mono text-[11px] tabular-nums opacity-80">
                    {cat.total}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Center Column: Search + Script List */}
      <section className="lg:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ค้นหา Script, รหัส SA-001, สลิป, โรงพยาบาล, เชอร์รี่..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
              <span className="tabular-nums">
                พบ {scripts.length} รายการ
              </span>
              <span>กด / เพื่อค้นหาด่วน</span>
            </div>
          </div>

          <div className="max-h-[680px] divide-y divide-slate-100 overflow-y-auto">
            {loading ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className="h-20 animate-pulse rounded-lg bg-slate-100"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="p-6 text-center">
                <p className="text-sm font-medium text-red-700">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  ลองใหม่อีกครั้ง
                </button>
              </div>
            ) : scripts.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-slate-900">
                  ไม่พบ Script ที่ตรงกับเงื่อนไข
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองหมวดหมู่
                </p>
              </div>
            ) : (
              scripts.map((item) => {
                const isSelected = selectedScript?.script_id === item.script_id;
                const isVerify =
                  item.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง';

                return (
                  <div
                    key={item.script_id}
                    onClick={() => setSelectedId(item.script_id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(item.script_id);
                      }
                    }}
                    className={`cursor-pointer p-4 transition-colors ${
                      isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {item.script_id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.brand}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 whitespace-nowrap ${
                              isVerify ? 'text-amber-700' : 'text-emerald-700'
                            }`}
                          >
                            {isVerify ? (
                              <AlertTriangle className="h-3 w-3 shrink-0" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                            )}
                            <span>{isVerify ? 'ตรวจสอบก่อนส่ง' : 'พร้อมใช้'}</span>
                          </span>
                        </div>

                        <h3 className="mt-1 line-clamp-1 text-sm font-medium text-slate-900">
                          {item.scenario}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {item.script}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void copyText(item.script, item.script_id);
                        }}
                        className="shrink-0 rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:border-emerald-700 hover:text-emerald-700"
                        title="คัดลอก Script ทันที"
                        aria-label={`Copy ${item.script_id}`}
                      >
                        {copiedId === item.script_id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Right Column: Detail, Placeholder Composer & Actions */}
      <section className="lg:col-span-5">
        {selectedScript ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {selectedScript.script_id}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedScript.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedScript.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    พบซ้ำ {selectedScript.occurrences} ครั้ง
                  </span>
                </div>
                <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                  {selectedScript.scenario}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditScript(selectedScript)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>แก้ไข</span>
                </button>
                {(selectedScript.source === 'CUSTOM' || selectedScript.updated_at) && (
                  <button
                    type="button"
                    onClick={() => void onDeleteOrResetScript(selectedScript)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>
                      {selectedScript.source === 'CUSTOM' ? 'ลบ' : 'คืนค่าเดิม'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Readiness Warning / Status */}
            <div
              className={`mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs ${
                selectedScript.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง'
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {selectedScript.readiness === 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              )}
              <div>
                <div className="font-semibold">{selectedScript.readiness}</div>
                {selectedScript.use_note && (
                  <p className="mt-0.5 leading-relaxed opacity-90">
                    {selectedScript.use_note}
                  </p>
                )}
              </div>
            </div>

            {/* Fillable Blank Variables */}
            {detectedBlanks.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-700">
                  เติมข้อมูลเฉพาะออเดอร์ ({detectedBlanks.length} จุด)
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {detectedBlanks.map((blank) => (
                    <div key={blank.index}>
                      <label className="block font-mono text-[11px] text-slate-500">
                        ช่องที่ {blank.index + 1}: {blank.token}
                      </label>
                      <input
                        type="text"
                        value={blankValues[blank.index] || ''}
                        onChange={(e) =>
                          handleBlankInputChange(blank.index, e.target.value)
                        }
                        placeholder={`แทนที่ ${blank.token}`}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Editable Message Composer */}
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  ข้อความพร้อมส่งให้ลูกค้า (แก้ไขก่อนคัดลอกได้)
                </label>
                {composerText !== selectedScript.script && (
                  <button
                    type="button"
                    onClick={() => {
                      setComposerText(selectedScript.script);
                      setBlankValues({});
                    }}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>รีเซ็ตข้อความ</span>
                  </button>
                )}
              </div>
              <textarea
                rows={8}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Primary Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  void copyText(composerText, `${selectedScript.script_id}-composer`)
                }
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                {copiedId === `${selectedScript.script_id}-composer` ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>คัดลอกข้อความแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>คัดลอกข้อความตอบลูกค้า</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onScheduleCalendar(selectedScript, composerText)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <CalendarPlus className="h-4 w-4 text-emerald-700" />
                <span>นัดหมายลง Calendar</span>
              </button>
            </div>

            {/* Metadata Footer */}
            <div className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-500">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>ประเภท: {selectedScript.content_type}</span>
                <span>แหล่งข้อมูล: {selectedScript.source}</span>
                {selectedScript.source_dates && (
                  <span>อ้างอิง: {selectedScript.source_dates}</span>
                )}
              </div>
              {selectedScript.keywords.length > 0 && (
                <div className="mt-2">
                  คำสำคัญ: {selectedScript.keywords.join(' · ')}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            เลือก Script จากรายการด้านซ้ายเพื่อดูรายละเอียดและแก้ไขข้อความก่อนส่ง
          </div>
        )}
      </section>
    </div>
  );
};
