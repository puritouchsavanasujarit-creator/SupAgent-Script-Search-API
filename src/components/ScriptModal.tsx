import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { BrandTag, ScriptReadiness, ScriptRecord } from '../types/script';

interface ScriptModalProps {
  open: boolean;
  editingScript: ScriptRecord | null;
  categories: string[];
  onClose: () => void;
  onSaved: (saved: ScriptRecord) => void;
}

export const ScriptModal: React.FC<ScriptModalProps> = ({
  open,
  editingScript,
  categories,
  onClose,
  onSaved,
}) => {
  const [category, setCategory] = useState('');
  const [scenario, setScenario] = useState('');
  const [scriptText, setScriptText] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [readiness, setReadiness] = useState<ScriptReadiness>('ใช้เป็นต้นแบบได้');
  const [brand, setBrand] = useState<BrandTag>('PMF & UB');
  const [useNote, setUseNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingScript) {
      setCategory(editingScript.category);
      setScenario(editingScript.scenario);
      setScriptText(editingScript.script);
      setKeywordsText(editingScript.keywords.join(', '));
      setReadiness(editingScript.readiness);
      setBrand(editingScript.brand);
      setUseNote(editingScript.use_note);
    } else {
      setCategory(categories[0] || 'บริการทั่วไปและปิดการขาย');
      setScenario('');
      setScriptText('');
      setKeywordsText('');
      setReadiness('ใช้เป็นต้นแบบได้');
      setBrand('PMF & UB');
      setUseNote('');
    }
  }, [open, editingScript, categories]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !scenario.trim() || !scriptText.trim()) {
      setError('กรุณากรอกหมวดหมู่ สถานการณ์ และข้อความ Script ให้ครบถ้วน');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        category: category.trim(),
        scenario: scenario.trim(),
        script: scriptText.trim(),
        keywords: keywordsText
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        readiness,
        brand,
        use_note: useNote.trim(),
      };

      const url = editingScript
        ? `/api/scripts/${encodeURIComponent(editingScript.script_id)}`
        : '/api/scripts';
      const method = editingScript ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'บันทึกข้อมูลไม่สำเร็จ');
      }
      onSaved(data as ScriptRecord);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="script-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="script-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              {editingScript
                ? `แก้ไข Script (${editingScript.script_id})`
                : 'เพิ่ม Script ใหม่ลงฐานข้อมูล'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              บันทึกและพร้อมเรียกใช้งานผ่าน REST API ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                หมวดหมู่หลัก
              </label>
              <input
                list="supagent-category-options"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="เช่น การจัดส่งและติดตามสถานะ"
              />
              <datalist id="supagent-category-options">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  แบรนด์
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value as BrandTag)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="PMF & UB">PMF & UB</option>
                  <option value="PMF">PMF</option>
                  <option value="UB">UB</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  สถานะก่อนส่ง
                </label>
                <select
                  value={readiness}
                  onChange={(e) => setReadiness(e.target.value as ScriptReadiness)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="ใช้เป็นต้นแบบได้">ใช้เป็นต้นแบบได้</option>
                  <option value="ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง">
                    ต้องตรวจสอบก่อนส่ง
                  </option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              สถานการณ์ใช้งาน / คำถามลูกค้า
            </label>
            <input
              type="text"
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              placeholder="เช่น ใช้เมื่อลูกค้าถามรอบจัดส่งด่วนภายในวัน"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              ข้อความ Script ตอบลูกค้า
            </label>
            <textarea
              rows={5}
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 focus:border-emerald-700 focus:outline-none"
              placeholder="พิมพ์ข้อความตอบกลับลูกค้า สามารถใส่ ...... หรือ XXX เพื่อให้แอดมินเติมคำได้"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                คำสำคัญสำหรับค้นหา (คั่นด้วยลูกน้ำ ,)
              </label>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="เช่น ส่งด่วน, ค่าส่ง, โรงพยาบาล"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                ข้อควรตรวจสอบก่อนส่ง
              </label>
              <input
                type="text"
                value={useNote}
                onChange={(e) => setUseNote(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="เช่น ตรวจสอบราคาและรอบจัดส่งล่าสุด"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
            >
              {saving
                ? 'กำลังบันทึก...'
                : editingScript
                  ? 'บันทึกการแก้ไข'
                  : 'สร้าง Script'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
