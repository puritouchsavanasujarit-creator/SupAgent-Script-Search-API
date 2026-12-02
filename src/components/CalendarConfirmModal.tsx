import React from 'react';
import { AlertTriangle, Calendar, Trash2, X } from 'lucide-react';

export interface PendingCalendarAction {
  type: 'create' | 'update' | 'delete';
  title: string;
  summary: string;
  timeRange?: string;
  location?: string;
  description?: string;
  onConfirm: () => Promise<void>;
}

interface CalendarConfirmModalProps {
  action: PendingCalendarAction | null;
  busy: boolean;
  onCancel: () => void;
}

export const CalendarConfirmModal: React.FC<CalendarConfirmModalProps> = ({
  action,
  busy,
  onCancel,
}) => {
  if (!action) return null;

  const isDelete = action.type === 'delete';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-confirm-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                isDelete
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              {isDelete ? <Trash2 className="h-5 w-5" /> : <Calendar className="h-5 w-5" />}
            </div>
            <div>
              <h3
                id="calendar-confirm-title"
                className="text-base font-semibold text-slate-900"
              >
                {action.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                ยืนยันการดำเนินการกับ Google Calendar ของคุณ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="font-medium text-slate-900">{action.summary}</div>
          {action.timeRange && (
            <div className="mt-1.5 text-xs text-slate-600 tabular-nums">
              เวลา: {action.timeRange}
            </div>
          )}
          {action.location && (
            <div className="mt-1 text-xs text-slate-600">
              สถานที่: {action.location}
            </div>
          )}
          {action.description && (
            <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs text-slate-500">
              {action.description}
            </p>
          )}
        </div>

        {isDelete && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>การลบกิจกรรมนี้จะนำออกจาก Google Calendar ของคุณอย่างถาวร</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={() => void action.onConfirm()}
            disabled={busy}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 whitespace-nowrap ${
              isDelete
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            {busy
              ? 'กำลังดำเนินการ...'
              : isDelete
                ? 'ยืนยันการลบกิจกรรม'
                : action.type === 'update'
                  ? 'ยืนยันการแก้ไขกิจกรรม'
                  : 'ยืนยันการเพิ่มลง Calendar'}
          </button>
        </div>
      </div>
    </div>
  );
};
