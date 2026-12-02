import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CalendarEventItem } from '../types/script';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/firebaseCalendarAuth';
import { GoogleSignInButton } from './GoogleSignInButton';
import {
  CalendarConfirmModal,
  type PendingCalendarAction,
} from './CalendarConfirmModal';

export interface CalendarDraft {
  summary: string;
  description: string;
  location?: string;
}

interface CalendarViewProps {
  initialDraft: CalendarDraft | null;
  onDraftConsumed: () => void;
}

function defaultStartEndLocal(): { start: string; end: string } {
  const start = new Date(Date.now() + 2 * 60 * 60 * 1000);
  start.setMinutes(0, 0, 0);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const toLocalInput = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  return { start: toLocalInput(start), end: toLocalInput(end) };
}

function toLocalInputValue(iso?: string): string {
  if (!iso) return defaultStartEndLocal().start;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return defaultStartEndLocal().start;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatEventTime(ev: CalendarEventItem): string {
  const s = ev.start?.dateTime || ev.start?.date;
  const e = ev.end?.dateTime || ev.end?.date;
  if (!s) return 'ไม่ระบุเวลา';
  const sd = new Date(s);
  if (Number.isNaN(sd.getTime())) return s;
  const datePart = sd.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  if (!ev.start?.dateTime) return datePart;
  const sTime = sd.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  const ed = e ? new Date(e) : null;
  const eTime =
    ed && !Number.isNaN(ed.getTime())
      ? ed.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
      : '';
  return eTime ? `${datePart} · ${sTime}–${eTime}` : `${datePart} · ${sTime}`;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  initialDraft,
  onDraftConsumed,
}) => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaults = defaultStartEndLocal();
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [summary, setSummary] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startLocal, setStartLocal] = useState(defaults.start);
  const [endLocal, setEndLocal] = useState(defaults.end);

  const [pendingAction, setPendingAction] =
    useState<PendingCalendarAction | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const fetchEvents = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride || getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setLoadingEvents(true);
    setError(null);
    try {
      const res = await fetch('/api/calendar/events', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearAccessToken();
        setNeedsAuth(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.error || 'โหลดนัดหมายไม่สำเร็จ');
      }
      setEvents(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อ Google Calendar');
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    const unsub = initAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setNeedsAuth(false);
        void fetchEvents(token);
      },
      () => {
        setNeedsAuth(true);
      },
    );
    return () => unsub();
  }, [fetchEvents]);

  useEffect(() => {
    if (initialDraft) {
      setEditingEventId(null);
      setSummary(initialDraft.summary);
      setDescription(initialDraft.description);
      setLocation(initialDraft.location || '');
      const fresh = defaultStartEndLocal();
      setStartLocal(fresh.start);
      setEndLocal(fresh.end);
      onDraftConsumed();
    }
  }, [initialDraft, onDraftConsumed]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        await fetchEvents(result.accessToken);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'เข้าสู่ระบบ Google ไม่สำเร็จ',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setEvents([]);
    setNeedsAuth(true);
  };

  const resetForm = () => {
    setEditingEventId(null);
    setSummary('');
    setLocation('');
    setDescription('');
    const fresh = defaultStartEndLocal();
    setStartLocal(fresh.start);
    setEndLocal(fresh.end);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim() || !startLocal || !endLocal) {
      setError('กรุณาระบุหัวข้อนัดหมาย และเวลาเริ่มต้น–สิ้นสุด');
      return;
    }
    const startIso = new Date(startLocal).toISOString();
    const endIso = new Date(endLocal).toISOString();
    if (new Date(endIso) <= new Date(startIso)) {
      setError('เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่มต้น');
      return;
    }

    const isUpdate = Boolean(editingEventId);
    const targetId = editingEventId;

    setPendingAction({
      type: isUpdate ? 'update' : 'create',
      title: isUpdate
        ? 'ยืนยันการแก้ไขนัดหมายบน Google Calendar'
        : 'ยืนยันการเพิ่มนัดหมายลง Google Calendar',
      summary: summary.trim(),
      timeRange: `${new Date(startIso).toLocaleString('th-TH')} – ${new Date(endIso).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}`,
      location: location.trim() || undefined,
      description: description.trim() || undefined,
      onConfirm: async () => {
        const token = getAccessToken();
        if (!token) {
          setNeedsAuth(true);
          setPendingAction(null);
          return;
        }
        setConfirmBusy(true);
        setError(null);
        try {
          const url = isUpdate
            ? `/api/calendar/events/${encodeURIComponent(targetId!)}`
            : '/api/calendar/events';
          const res = await fetch(url, {
            method: isUpdate ? 'PATCH' : 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              summary: summary.trim(),
              location: location.trim(),
              description: description.trim(),
              startDateTime: startIso,
              endDateTime: endIso,
            }),
          });
          if (res.status === 401) {
            clearAccessToken();
            setNeedsAuth(true);
            setPendingAction(null);
            return;
          }
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error?.message || data.error || 'บันทึกนัดหมายไม่สำเร็จ');
          }
          setPendingAction(null);
          resetForm();
          await fetchEvents(token);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด');
          setPendingAction(null);
        } finally {
          setConfirmBusy(false);
        }
      },
    });
  };

  const requestDeleteEvent = (ev: CalendarEventItem) => {
    setPendingAction({
      type: 'delete',
      title: 'ยืนยันการลบนัดหมายออกจาก Google Calendar',
      summary: ev.summary || '(ไม่มีหัวข้อ)',
      timeRange: formatEventTime(ev),
      location: ev.location,
      onConfirm: async () => {
        const token = getAccessToken();
        if (!token) {
          setNeedsAuth(true);
          setPendingAction(null);
          return;
        }
        setConfirmBusy(true);
        setError(null);
        try {
          const res = await fetch(
            `/api/calendar/events/${encodeURIComponent(ev.id)}`,
            {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (res.status === 401) {
            clearAccessToken();
            setNeedsAuth(true);
            setPendingAction(null);
            return;
          }
          if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error?.message || data.error || 'ลบนัดหมายไม่สำเร็จ');
          }
          setPendingAction(null);
          await fetchEvents(token);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด');
          setPendingAction(null);
        } finally {
          setConfirmBusy(false);
        }
      },
    });
  };

  if (needsAuth) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
          <Calendar className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          เชื่อมต่อ Google Calendar เพื่อจัดการคิวจัดส่งและติดตามลูกค้า
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          ดูรายการนัดหมายส่งกระเช้าผลไม้ แจ้งเตือนออกใบเสร็จ (3–5 วัน) และติดตามลูกค้าที่รอชำระเงินบนปฏิทิน Google ของคุณโดยตรง
        </p>
        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}
        <div className="mt-6 flex justify-center">
          <GoogleSignInButton
            onClick={() => void handleLogin()}
            disabled={isLoggingIn}
            label={isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connected Account Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-emerald-700" />
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Google Calendar เชื่อมต่อแล้ว
            </div>
            <div className="text-xs text-slate-500">
              {user?.displayName || user?.email || 'Google Account'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void fetchEvents()}
            disabled={loadingEvents}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingEvents ? 'animate-spin' : ''}`} />
            <span>รีเฟรช</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Create / Edit Event Form */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {editingEventId ? 'แก้ไขนัดหมาย' : 'สร้างนัดหมายจัดส่ง / ติดตามลูกค้า'}
            </h2>
            {editingEventId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                ยกเลิกการแก้ไข
              </button>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                หัวข้อนัดหมาย / เลขออเดอร์
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="เช่น จัดส่งกระเช้า NY6904 - คุณสมชาย"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  เวลาเริ่มต้น
                </label>
                <input
                  type="datetime-local"
                  value={startLocal}
                  onChange={(e) => setStartLocal(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  เวลาสิ้นสุด
                </label>
                <input
                  type="datetime-local"
                  value={endLocal}
                  onChange={(e) => setEndLocal(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                สถานที่จัดส่ง / โรงพยาบาล
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="เช่น รพ.สมิติเวช ศรีนครินทร์ ตึกผู้ใหญ่"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                รายละเอียด / Script ที่ใช้
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="รายละเอียดสินค้า สีโบว์ ข้อความการ์ด หรือ Script อ้างอิง"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>
                {editingEventId ? 'บันทึกการแก้ไขลง Calendar' : 'เพิ่มนัดหมายลง Calendar'}
              </span>
            </button>
          </form>
        </section>

        {/* Upcoming Events List */}
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              ตารางนัดหมายที่กำลังจะมาถึง ({events.length})
            </h2>
            <p className="text-xs text-slate-500">
              ข้อมูลแบบเรียลไทม์จากปฏิทินหลักในบัญชี Google ของคุณ
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {loadingEvents ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 animate-pulse rounded-lg bg-slate-100" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                ยังไม่มีนัดหมายในช่วงเวลานี้ — สร้างนัดหมายใหม่จากแบบฟอร์มด้านซ้ายหรือจากหน้า Script Library
              </div>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start justify-between gap-4 p-5 hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {ev.summary || '(ไม่มีหัวข้อ)'}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{formatEventTime(ev)}</span>
                      </span>
                      {ev.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          <span>{ev.location}</span>
                        </span>
                      )}
                    </div>
                    {ev.description && (
                      <p className="mt-2 line-clamp-2 whitespace-pre-line text-xs text-slate-500">
                        {ev.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {ev.htmlLink && (
                      <a
                        href={ev.htmlLink}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        title="เปิดใน Google Calendar"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(ev.id);
                        setSummary(ev.summary || '');
                        setLocation(ev.location || '');
                        setDescription(ev.description || '');
                        setStartLocal(toLocalInputValue(ev.start?.dateTime));
                        setEndLocal(toLocalInputValue(ev.end?.dateTime));
                      }}
                      className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      title="แก้ไขนัดหมาย"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeleteEvent(ev)}
                      className="rounded-md border border-slate-200 p-2 text-red-600 hover:border-red-200 hover:bg-red-50"
                      title="ลบนัดหมาย"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <CalendarConfirmModal
        action={pendingAction}
        busy={confirmBusy}
        onCancel={() => {
          if (!confirmBusy) setPendingAction(null);
        }}
      />
    </div>
  );
};
