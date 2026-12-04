import React, { useMemo, useState } from 'react';
import { Check, Copy, Play, Terminal } from 'lucide-react';

interface EndpointSpec {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  title: string;
  description: string;
  defaultQuery: string;
  defaultBody?: string;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: 'search-scripts',
    method: 'GET',
    path: '/api/scripts',
    title: 'ค้นหาและกรอง Script ทั้งหมด',
    description:
      'รองรับพารามิเตอร์ q (คำค้นหาภาษาไทย/อังกฤษ), category, readiness, brand (PMF/UB), source (CSV/PDF/CUSTOM/TEMPLATE), limit, offset',
    defaultQuery: '?q=โรงพยาบาล&limit=5',
  },
  {
    id: 'get-script',
    method: 'GET',
    path: '/api/scripts/SA-044',
    title: 'ดึงข้อมูล Script รายตัวตาม ID',
    description: 'ระบุ script_id เช่น SA-001, SA-044, PDF-009 หรือ CUS-001',
    defaultQuery: '',
  },
  {
    id: 'list-categories',
    method: 'GET',
    path: '/api/categories',
    title: 'สรุปหมวดหมู่ทั้งหมดและจำนวนความพร้อมใช้งาน',
    description: 'คืนค่ารายการ 15 หมวดหมู่พร้อมยอดรวมและจำนวนที่ต้องตรวจสอบก่อนส่ง',
    defaultQuery: '',
  },
  {
    id: 'calc-shipping',
    method: 'GET',
    path: '/api/policies/shipping',
    title: 'คำนวณค่าจัดส่งอัตโนมัติ (PMF / UB)',
    description:
      'ส่งพารามิเตอร์ brand=PMF|UB, distanceKm, orderTotal, express2h=true|false เพื่อรับค่าส่งและข้อความตอบลูกค้า',
    defaultQuery: '?brand=PMF&distanceKm=18&orderTotal=2500',
  },
  {
    id: 'hospital-rules',
    method: 'GET',
    path: '/api/policies/hospitals',
    title: 'ค้นหาเงื่อนไขการจัดส่งโรงพยาบาล',
    description:
      'ค้นหาด้วย ?q=รามา หรือ ?deliveryMode=drop_point|room_allowed|relative_pickup',
    defaultQuery: '?q=ศิริราช',
  },
  {
    id: 'create-script',
    method: 'POST',
    path: '/api/scripts',
    title: 'เพิ่ม Script ใหม่เข้าฐานข้อมูลผ่าน API',
    description: 'ส่ง JSON (category, scenario, script, keywords, brand, readiness, use_note)',
    defaultQuery: '',
    defaultBody: JSON.stringify(
      {
        category: 'โปรโมชั่นและสิทธิพิเศษ',
        scenario: 'แจ้งโปรโมชันส่งฟรีประจำสัปดาห์ (ทดสอบผ่าน API)',
        script: 'สั่งซื้อครบ 2,000 บาท จัดส่งฟรีในระยะทางไม่เกิน 25 กม. ค่ะคุณลูกค้า',
        keywords: ['ส่งฟรี', 'โปรโมชัน'],
        brand: 'PMF',
        readiness: 'ต้องตรวจสอบข้อมูลปัจจุบันก่อนส่ง',
        use_note: 'ตรวจสอบวันหมดเขตโปรโมชันก่อนส่ง',
      },
      null,
      2,
    ),
  },
];

export const ApiExplorerView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ENDPOINTS[0].id);
  const spec = useMemo(
    () => ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0],
    [selectedId],
  );

  const [pathInput, setPathInput] = useState(
    `${ENDPOINTS[0].path}${ENDPOINTS[0].defaultQuery}`,
  );
  const [bodyInput, setBodyInput] = useState(ENDPOINTS[0].defaultBody || '');
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [snippetLang, setSnippetLang] = useState<'curl' | 'fetch' | 'python'>('curl');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const baseUrl =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const selectEndpoint = (next: EndpointSpec) => {
    setSelectedId(next.id);
    setPathInput(`${next.path}${next.defaultQuery}`);
    setBodyInput(next.defaultBody || '');
    setResponseStatus(null);
    setLatencyMs(null);
    setResponseJson('');
  };

  const runRequest = async () => {
    setRunning(true);
    const t0 = performance.now();
    try {
      const targetPath = pathInput.startsWith('/api/') ? pathInput : `/api/${pathInput.replace(/^\/+/, '')}`;
      const options: RequestInit = { method: spec.method };
      if (spec.method === 'POST') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = bodyInput;
      }
      const res = await fetch(targetPath, options);
      const elapsed = Math.round(performance.now() - t0);
      const text = await res.text();
      setResponseStatus(res.status);
      setLatencyMs(elapsed);
      try {
        setResponseJson(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResponseJson(text);
      }
    } catch (err) {
      setResponseStatus(0);
      setLatencyMs(Math.round(performance.now() - t0));
      setResponseJson(
        JSON.stringify(
          { error: err instanceof Error ? err.message : 'Request failed' },
          null,
          2,
        ),
      );
    } finally {
      setRunning(false);
    }
  };

  const codeSnippet = useMemo(() => {
    const fullUrl = `${baseUrl}${pathInput}`;
    if (snippetLang === 'curl') {
      if (spec.method === 'POST') {
        return `curl -X POST "${fullUrl}" \\\n  -H "Content-Type: application/json" \\\n  -d '${bodyInput.replace(/\n/g, ' ')}'`;
      }
      return `curl "${fullUrl}"`;
    }
    if (snippetLang === 'fetch') {
      if (spec.method === 'POST') {
        return `const response = await fetch("${fullUrl}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${bodyInput})\n});\nconst data = await response.json();`;
      }
      return `const response = await fetch("${fullUrl}");\nconst data = await response.json();`;
    }
    if (spec.method === 'POST') {
      return `import requests\n\nres = requests.post("${fullUrl}", json=${bodyInput})\nprint(res.json())`;
    }
    return `import requests\n\nres = requests.get("${fullUrl}")\nprint(res.json())`;
  }, [baseUrl, pathInput, spec.method, bodyInput, snippetLang]);

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Endpoints List */}
      <aside className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Terminal className="h-4 w-4 text-emerald-700" />
          <h2 className="text-sm font-semibold text-slate-900">
            SupAgent REST API Endpoints
          </h2>
        </div>

        <div className="mt-3 space-y-1.5">
          {ENDPOINTS.map((ep) => {
            const active = ep.id === selectedId;
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => selectEndpoint(ep)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  active
                    ? 'border-emerald-700 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      ep.method === 'POST' ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {ep.method}
                  </span>
                  <span className="truncate font-mono text-xs font-medium text-slate-900">
                    {ep.path}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-600">{ep.title}</div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Request Runner & Code Snippets */}
      <section className="space-y-6 lg:col-span-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">{spec.title}</h2>
          <p className="mt-1 text-xs text-slate-600">{spec.description}</p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <span className="border-r border-slate-200 bg-slate-100 px-3 py-2.5 font-mono text-xs font-semibold text-slate-800">
                {spec.method}
              </span>
              <input
                type="text"
                value={pathInput}
                onChange={(e) => setPathInput(e.target.value)}
                className="w-full bg-transparent px-3 py-2.5 font-mono text-xs text-slate-900 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => void runRequest()}
              disabled={running}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{running ? 'กำลังเรียก API...' : 'ทดสอบส่ง Request'}</span>
            </button>
          </div>

          {spec.method === 'POST' && (
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700">
                JSON Request Body
              </label>
              <textarea
                rows={7}
                value={bodyInput}
                onChange={(e) => setBodyInput(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-900 p-3.5 font-mono text-xs text-slate-100 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          )}

          {responseJson && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">ผลลัพธ์ JSON</span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span
                    className={
                      responseStatus && responseStatus < 400
                        ? 'font-semibold text-emerald-700'
                        : 'font-semibold text-red-700'
                    }
                  >
                    HTTP {responseStatus}
                  </span>
                  {latencyMs !== null && (
                    <span className="text-slate-500">{latencyMs} ms</span>
                  )}
                </div>
              </div>
              <pre className="mt-2 max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {responseJson}
              </pre>
            </div>
          )}
        </div>

        {/* Integration Snippets */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900">
              ตัวอย่างโค้ดเชื่อมต่อ API
            </h3>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(['curl', 'fetch', 'python'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSnippetLang(lang)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                      snippetLang === lang
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void copySnippet()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-700 whitespace-nowrap"
              >
                {copiedSnippet ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>คัดลอกโค้ด</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
            {codeSnippet}
          </pre>
        </div>
      </section>
    </div>
  );
};
