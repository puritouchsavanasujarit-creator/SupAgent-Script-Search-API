import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { CategorySummary, ScriptRecord } from './types/script';
import { ScriptWorkspace } from './components/ScriptWorkspace';
import { PoliciesView } from './components/PoliciesView';
import { CalendarView, type CalendarDraft } from './components/CalendarView';
import { ApiExplorerView } from './components/ApiExplorerView';
import { ScriptModal } from './components/ScriptModal';

type ActiveTab = 'scripts' | 'policies' | 'calendar' | 'api';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('scripts');

  const [scripts, setScripts] = useState<ScriptRecord[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedReadiness, setSelectedReadiness] = useState('ALL');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [selectedSource, setSelectedSource] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingScript, setEditingScript] = useState<ScriptRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScriptRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [calendarDraft, setCalendarDraft] = useState<CalendarDraft | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) return;
      const data = await res.json();
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch {
      // Non-blocking
    }
  }, []);

  const loadScripts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (selectedCategory !== 'ALL') params.set('category', selectedCategory);
      if (selectedReadiness !== 'ALL') params.set('readiness', selectedReadiness);
      if (selectedBrand !== 'ALL') params.set('brand', selectedBrand);
      if (selectedSource !== 'ALL') params.set('source', selectedSource);
      params.set('limit', '300');

      const res = await fetch(`/api/scripts?${params.toString()}`);
      if (!res.ok) {
        throw new Error('ไม่สามารถโหลดข้อมูล Script จากเซิร์ฟเวอร์ได้');
      }
      const data = await res.json();
      setScripts(Array.isArray(data.scripts) ? data.scripts : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  }, [
    searchQuery,
    selectedCategory,
    selectedReadiness,
    selectedBrand,
    selectedSource,
  ]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadScripts();
    }, 120);
    return () => clearTimeout(timer);
  }, [loadScripts]);

  const summaryStats = useMemo(() => {
    const total = categories.reduce((sum, c) => sum + c.total, 0);
    const ready = categories.reduce((sum, c) => sum + c.ready_count, 0);
    const verify = categories.reduce((sum, c) => sum + c.verify_count, 0);
    return { total, ready, verify, categoriesCount: categories.length };
  }, [categories]);

  const handleSavedScript = () => {
    void loadCategories();
    void loadScripts();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/scripts/${encodeURIComponent(deleteTarget.script_id)}`,
        { method: 'DELETE' },
      );
      if (res.ok) {
        setDeleteTarget(null);
        void loadCategories();
        void loadScripts();
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleScheduleFromScript = (
    script: ScriptRecord,
    composedMessage: string,
  ) => {
    setCalendarDraft({
      summary: `[${script.brand}] ${script.scenario}`,
      description: `Script ${script.script_id} (${script.category})\n\n${composedMessage}`,
    });
    setActiveTab('calendar');
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'scripts', label: 'Script Library' },
    { id: 'policies', label: 'Shipping & Hospitals' },
    { id: 'calendar', label: 'Google Calendar' },
    { id: 'api', label: 'API Explorer' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#scripts"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('scripts');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SupAgent Scripts
          </a>

          <nav
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-emerald-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingScript(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่ม Script</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-6 py-6">
        {/* Clean Contextual Overview Bar */}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              {activeTab === 'scripts' && 'ฐานข้อมูล Script ตอบคำถามลูกค้า (PMF & UB)'}
              {activeTab === 'policies' && 'คำนวณค่าจัดส่งและคู่มือโรงพยาบาล'}
              {activeTab === 'calendar' && 'นัดหมายจัดส่งและติดตามลูกค้า (Google Calendar)'}
              {activeTab === 'api' && 'REST API Explorer สำหรับเชื่อมต่อระบบภายนอก'}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {activeTab === 'scripts' &&
                'ค้นหา คัดลอก และเติมรายละเอียดออเดอร์ได้ทันทีผ่านฐานข้อมูลกลาง'}
              {activeTab === 'policies' &&
                'ตรวจสอบค่าส่งตามระยะทาง เกณฑ์โรงพยาบาล 20 แห่ง และเลขบัญชีรับชำระเงิน'}
              {activeTab === 'calendar' &&
                'ลงคิวส่งสินค้าและแจ้งเตือนติดตามงานบน Google Calendar ของคุณ'}
              {activeTab === 'api' &&
                'เรียกใช้งานฐานข้อมูล Script ผ่าน HTTP JSON API เพื่อความสะดวกรวดเร็ว'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
            <span>ทั้งหมด {summaryStats.total} รายการ</span>
            <span aria-hidden="true">·</span>
            <span>{summaryStats.categoriesCount} หมวดหมู่</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700">
              พร้อมใช้ {summaryStats.ready}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700">
              ตรวจสอบก่อนส่ง {summaryStats.verify}
            </span>
          </div>
        </div>

        {activeTab === 'scripts' && (
          <ScriptWorkspace
            scripts={scripts}
            categories={categories}
            loading={loading}
            error={error}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedReadiness={selectedReadiness}
            selectedBrand={selectedBrand}
            selectedSource={selectedSource}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onReadinessChange={setSelectedReadiness}
            onBrandChange={setSelectedBrand}
            onSourceChange={setSelectedSource}
            onEditScript={(script) => {
              setEditingScript(script);
              setModalOpen(true);
            }}
            onDeleteOrResetScript={async (script) => {
              setDeleteTarget(script);
            }}
            onScheduleCalendar={handleScheduleFromScript}
            onRetry={() => void loadScripts()}
          />
        )}

        {activeTab === 'policies' && <PoliciesView />}

        {activeTab === 'calendar' && (
          <CalendarView
            initialDraft={calendarDraft}
            onDraftConsumed={() => setCalendarDraft(null)}
          />
        )}

        {activeTab === 'api' && <ApiExplorerView />}
      </main>

      <ScriptModal
        open={modalOpen}
        editingScript={editingScript}
        categories={categories.map((c) => c.name)}
        onClose={() => setModalOpen(false)}
        onSaved={handleSavedScript}
      />

      {/* Delete / Revert Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 className="text-base font-semibold text-slate-900">
              {deleteTarget.source === 'CUSTOM'
                ? `ลบ Script ${deleteTarget.script_id}?`
                : `คืนค่า Script ${deleteTarget.script_id} เป็นต้นฉบับ?`}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {deleteTarget.source === 'CUSTOM'
                ? 'รายการนี้จะถูกลบออกจากฐานข้อมูล Script และไม่สามารถเรียกดูผ่าน API ได้อีก'
                : 'การแก้ไขที่คุณบันทึกไว้สำหรับรายการนี้จะถูกยกเลิก และกลับไปใช้ข้อความต้นฉบับเดิม'}
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting
                  ? 'กำลังดำเนินการ...'
                  : deleteTarget.source === 'CUSTOM'
                    ? 'ยืนยันการลบ'
                    : 'ยืนยันคืนค่าต้นฉบับ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
