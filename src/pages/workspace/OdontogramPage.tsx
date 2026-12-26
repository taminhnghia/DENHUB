import React, { useMemo, useState } from 'react';
import { History, Undo2, Redo2, Lock } from 'lucide-react';
import { useDenhub } from '../../services/store';
import type { ToothCondition, ToothRecordKind, ToothSurface } from '../../types/denhub';
import { Button, SectionHeading } from '../../components/ui/Primitives';

const UPPER_PERM = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_PERM = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const UPPER_PRIM = [55, 54, 53, 52, 51, 61, 62, 63, 64, 65];
const LOWER_PRIM = [85, 84, 83, 82, 81, 71, 72, 73, 74, 75];

const CONDITION_META: Record<ToothCondition, { label: string; symbol: string; fill: string; text: string }> = {
  healthy: { label: 'Bình thường', symbol: '·', fill: '#FFFFFF', text: '#0F2233' },
  caries: { label: 'Sâu răng', symbol: 'S', fill: '#FEE4E2', text: '#B42318' },
  filling: { label: 'Trám răng', symbol: 'T', fill: '#D1E9FF', text: '#175CD3' },
  crown: { label: 'Mão sứ', symbol: 'M', fill: '#FEF0C7', text: '#A65C08' },
  bridge: { label: 'Cầu răng', symbol: 'C', fill: '#FDE68A', text: '#92400E' },
  implant: { label: 'Implant', symbol: 'I', fill: '#D1FADF', text: '#117A54' },
  root_canal: { label: 'Điều trị tủy', symbol: 'R', fill: '#E9D7FE', text: '#6941C6' },
  missing: { label: 'Mất răng', symbol: '×', fill: '#EAECF0', text: '#475467' },
  extraction: { label: 'Chỉ định nhổ', symbol: 'N', fill: '#FECACA', text: '#991B1B' },
  planned: { label: 'Kế hoạch', symbol: 'P', fill: '#E6F3F1', text: '#0B4F54' },
  completed: { label: 'Hoàn tất', symbol: '✓', fill: '#D1FADF', text: '#117A54' },
};

const KIND_LABELS: Record<ToothRecordKind, string> = {
  observation: 'Quan sát lâm sàng',
  existing: 'Phục hình / tình trạng cũ',
  proposed: 'Đề xuất điều trị',
  completed: 'Đã thực hiện',
};

const SURFACES: { code: ToothSurface; label: string }[] = [
  { code: 'whole', label: 'Toàn răng' },
  { code: 'O', label: 'Mặt nhai (O)' },
  { code: 'M', label: 'Mặt gần (M)' },
  { code: 'D', label: 'Mặt xa (D)' },
  { code: 'B', label: 'Mặt ngoài (B)' },
  { code: 'L', label: 'Mặt trong (L)' },
];

interface PerioEntry {
  tooth: number;
  probingDepthMm: number;
  recessionMm: number;
  bleeding: boolean;
  mobility: 0 | 1 | 2 | 3;
  furcation: '0' | 'I' | 'II' | 'III';
  note: string;
  updatedAt: string;
}

const PERIO_KEY = 'denhub_perio_chart_v1';

interface DraftAction {
  tooth: number;
  surface: ToothSurface;
  condition: ToothCondition;
  recordKind: ToothRecordKind;
  note: string;
}

export const OdontogramPage: React.FC = () => {
  const { patients, toothObservations, saveToothObservation, activeAccount, navigate } = useDenhub();

  const [mode, setMode] = useState<'odontogram' | 'perio'>('odontogram');
  const [patientId, setPatientId] = useState(patients[0].id);
  const [dentition, setDentition] = useState<'permanent' | 'primary' | 'mixed'>('permanent');
  const [compareVersion, setCompareVersion] = useState<'latest' | 'v1'>('latest');
  const [selectedTooth, setSelectedTooth] = useState<number>(16);
  const [surface, setSurface] = useState<ToothSurface>('O');
  const [condition, setCondition] = useState<ToothCondition>('caries');
  const [recordKind, setRecordKind] = useState<ToothRecordKind>('observation');
  const [note, setNote] = useState('');

  // Undo / Redo draft stack (for unsigned drafts only)
  const [undoStack, setUndoStack] = useState<DraftAction[]>([]);
  const [redoStack, setRedoStack] = useState<DraftAction[]>([]);

  // Periodontal charting state (clinician-entered, non-diagnostic)
  const [perioMap, setPerioMap] = useState<Record<string, PerioEntry[]>>(() => {
    try {
      const raw = localStorage.getItem(PERIO_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [pdMm, setPdMm] = useState(3);
  const [recMm, setRecMm] = useState(0);
  const [bleeding, setBleeding] = useState(false);
  const [mobility, setMobility] = useState<0 | 1 | 2 | 3>(0);
  const [furcation, setFurcation] = useState<'0' | 'I' | 'II' | 'III'>('0');
  const [perioNote, setPerioNote] = useState('');

  const isReadOnlySigned = compareVersion === 'v1';

  const patientObs = useMemo(
    () =>
      toothObservations
        .filter((o) => o.patientId === patientId)
        .filter((o) => (compareVersion === 'v1' ? o.chartVersion <= 1 : true)),
    [compareVersion, patientId, toothObservations],
  );

  const patientPerio = perioMap[patientId] || [];

  const getLatestForTooth = (num: number) => patientObs.find((o) => o.toothNumber === num);
  const selectedObs = patientObs.filter((o) => o.toothNumber === selectedTooth);

  const renderToothRow = (teeth: number[], label: string) => (
    <div>
      <p className="text-[11px] font-medium text-[#5D6F80] mb-2">{label}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${teeth.length > 10 ? 16 : 10}, minmax(34px, 1fr))` }}>
        {teeth.map((num) => {
          const obs = getLatestForTooth(num);
          const meta = CONDITION_META[obs?.condition || 'healthy'];
          const isSel = selectedTooth === num;
          return (
            <button
              key={num}
              onClick={() => setSelectedTooth(num)}
              title={`Răng ${num} — ${meta.label}`}
              className={`flex flex-col items-center justify-between p-1.5 rounded border cursor-pointer h-[68px] ${
                isSel ? 'border-[#0B4F54] ring-2 ring-[#0B4F54]/30' : 'border-[#D6E2E4] hover:border-[#0B4F54]'
              }`}
              style={{ backgroundColor: meta.fill }}
            >
              <span className="text-[10px] font-mono font-semibold text-[#0F2233] tabular-nums">{num}</span>
              <span className="text-sm font-bold leading-none" style={{ color: meta.text }}>
                {meta.symbol}
              </span>
              <span className="w-full h-1.5 rounded-sm" style={{ backgroundColor: obs ? meta.text : '#DCE6E8' }} />
            </button>
          );
        })}
      </div>
    </div>
  );

  const pushDraftUndo = () => {
    setUndoStack((s) => [...s.slice(-9), { tooth: selectedTooth, surface, condition, recordKind, note }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, { tooth: selectedTooth, surface, condition, recordKind, note }]);
    setUndoStack((s) => s.slice(0, -1));
    setSelectedTooth(last.tooth);
    setSurface(last.surface);
    setCondition(last.condition);
    setRecordKind(last.recordKind);
    setNote(last.note);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((s) => [...s, { tooth: selectedTooth, surface, condition, recordKind, note }]);
    setRedoStack((r) => r.slice(0, -1));
    setSelectedTooth(next.tooth);
    setSurface(next.surface);
    setCondition(next.condition);
    setRecordKind(next.recordKind);
    setNote(next.note);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnlySigned) return;
    pushDraftUndo();
    saveToothObservation({
      patientId,
      toothNumber: selectedTooth,
      surface,
      condition,
      recordKind,
      note: note.trim() || `${CONDITION_META[condition].label} tại mặt ${surface}`,
      recordedBy: activeAccount.name,
    });
    setNote('');
  };

  const handleSavePerio = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: PerioEntry = {
      tooth: selectedTooth,
      probingDepthMm: pdMm,
      recessionMm: recMm,
      bleeding,
      mobility,
      furcation,
      note: perioNote.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    const nextMap = {
      ...perioMap,
      [patientId]: [entry, ...(perioMap[patientId] || []).filter((x) => x.tooth !== selectedTooth)],
    };
    setPerioMap(nextMap);
    setPerioNote('');
    try {
      localStorage.setItem(PERIO_KEY, JSON.stringify(nextMap));
    } catch {
      // safe ignore
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Sơ đồ răng tương tác FDI & Biểu đồ nha chu (Perio)"
        subtitle="Phân biệt rõ quan sát lâm sàng, phục hình cũ, đề xuất và hoàn tất. Không tự động chẩn đoán bệnh nha chu."
        action={
          <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/clinical-command')}>
            Mở Trung tâm lâm sàng
          </Button>
        }
      />

      {/* Mode Switch + Controls */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex p-0.5 bg-[#EFF7F6] rounded border border-[#D6E2E4]">
            <button onClick={() => setMode('odontogram')} className={`px-3 py-1 rounded font-medium cursor-pointer ${mode === 'odontogram' ? 'bg-[#0B4F54] text-white' : 'text-[#3E5163]'}`}>
              Odontogram FDI
            </button>
            <button onClick={() => setMode('perio')} className={`px-3 py-1 rounded font-medium cursor-pointer ${mode === 'perio' ? 'bg-[#0B4F54] text-white' : 'text-[#3E5163]'}`}>
              Biểu đồ nha chu (Perio)
            </button>
          </div>

          <label className="inline-flex items-center gap-2">
            <span className="text-[#5D6F80]">Bệnh nhân:</span>
            <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className="h-8 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              {patients.slice(0, 12).map((p) => (
                <option key={p.id} value={p.id}>{p.code} · {p.fullName}</option>
              ))}
            </select>
          </label>

          {mode === 'odontogram' && (
            <div className="flex p-0.5 bg-[#EFF7F6] rounded border border-[#D6E2E4]">
              {([['permanent', 'Vĩnh viễn (32)'], ['primary', 'Răng sữa (20)'], ['mixed', 'Hỗn hợp']] as const).map(([m, lbl]) => (
                <button key={m} onClick={() => setDentition(m)} className={`px-2.5 py-1 rounded cursor-pointer font-medium ${dentition === m ? 'bg-white text-[#0B4F54]' : 'text-[#5D6F80]'}`}>
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'odontogram' && (
            <>
              <button onClick={handleUndo} disabled={undoStack.length === 0} className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D6E2E4] rounded disabled:opacity-40 cursor-pointer">
                <Undo2 className="w-3.5 h-3.5" /> Hoàn tác
              </button>
              <button onClick={handleRedo} disabled={redoStack.length === 0} className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#D6E2E4] rounded disabled:opacity-40 cursor-pointer">
                <Redo2 className="w-3.5 h-3.5" /> Làm lại
              </button>
            </>
          )}
          <button
            onClick={() => setCompareVersion((v) => (v === 'latest' ? 'v1' : 'latest'))}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border cursor-pointer font-medium ${
              compareVersion === 'v1' ? 'bg-[#A65C08] text-white border-[#A65C08]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'
            }`}
          >
            {compareVersion === 'v1' ? <Lock className="w-3.5 h-3.5" /> : <History className="w-3.5 h-3.5" />}
            {compareVersion === 'latest' ? 'Bản hiện tại (v3)' : 'Chỉ xem mốc đã ký (v1)'}
          </button>
        </div>
      </div>

      {/* Main Chart Surface */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-5 overflow-x-auto space-y-6">
        <div className="min-w-[680px] space-y-5">
          {(dentition === 'permanent' || dentition === 'mixed' || mode === 'perio') && renderToothRow(UPPER_PERM, 'Hàm trên — Răng vĩnh viễn (FDI 18–28)')}
          {mode === 'odontogram' && (dentition === 'primary' || dentition === 'mixed') && renderToothRow(UPPER_PRIM, 'Hàm trên — Răng sữa (FDI 55–65)')}
          <div className="border-t border-dashed border-[#B8CDD0]" />
          {mode === 'odontogram' && (dentition === 'primary' || dentition === 'mixed') && renderToothRow(LOWER_PRIM, 'Hàm dưới — Răng sữa (FDI 85–75)')}
          {(dentition === 'permanent' || dentition === 'mixed' || mode === 'perio') && renderToothRow(LOWER_PERM, 'Hàm dưới — Răng vĩnh viễn (FDI 48–38)')}
        </div>

        {mode === 'odontogram' && (
          <div className="pt-4 border-t border-[#EFF7F6] flex flex-wrap gap-3 text-[11px]">
            {(Object.keys(CONDITION_META) as ToothCondition[]).map((k) => {
              const m = CONDITION_META[k];
              return (
                <span key={k} className="inline-flex items-center gap-1.5 text-[#3E5163]">
                  <span className="w-5 h-5 rounded border border-[#D6E2E4] flex items-center justify-center font-bold" style={{ backgroundColor: m.fill, color: m.text }}>
                    {m.symbol}
                  </span>
                  {m.label}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {mode === 'odontogram' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSave} className="lg:col-span-6 bg-white border border-[#D6E2E4] rounded-md p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#0F2233]">
              Cập nhật ghi nhận — Răng số {selectedTooth} (FDI)
              {isReadOnlySigned && <span className="ml-2 text-xs text-[#A65C08] font-normal">(Chỉ xem bản v1)</span>}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label>
                Mặt răng
                <select value={surface} disabled={isReadOnlySigned} onChange={(e) => { pushDraftUndo(); setSurface(e.target.value as ToothSurface); }} className="mt-1 w-full h-9 px-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded disabled:opacity-60">
                  {SURFACES.map((sf) => <option key={sf.code} value={sf.code}>{sf.label}</option>)}
                </select>
              </label>
              <label>
                Phân loại bản ghi
                <select value={recordKind} disabled={isReadOnlySigned} onChange={(e) => { pushDraftUndo(); setRecordKind(e.target.value as ToothRecordKind); }} className="mt-1 w-full h-9 px-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded disabled:opacity-60">
                  {(Object.keys(KIND_LABELS) as ToothRecordKind[]).map((rk) => <option key={rk} value={rk}>{KIND_LABELS[rk]}</option>)}
                </select>
              </label>
            </div>
            <label className="block text-xs">
              Tình trạng / thủ thuật
              <select value={condition} disabled={isReadOnlySigned} onChange={(e) => { pushDraftUndo(); setCondition(e.target.value as ToothCondition); }} className="mt-1 w-full h-9 px-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded disabled:opacity-60">
                {(Object.keys(CONDITION_META) as ToothCondition[]).map((ck) => (
                  <option key={ck} value={ck}>{CONDITION_META[ck].symbol} — {CONDITION_META[ck].label}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              Ghi chú lâm sàng
              <textarea value={note} disabled={isReadOnlySigned} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Mô tả mức độ tổn thương hoặc đề xuất xử trí..." className="mt-1 w-full p-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded text-sm disabled:opacity-60" />
            </label>
            <Button type="submit" disabled={isReadOnlySigned}>Lưu vào hồ sơ bệnh nhân</Button>
          </form>

          <div className="lg:col-span-6 bg-white border border-[#D6E2E4] rounded-md p-5">
            <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Lịch sử ghi nhận răng {selectedTooth}</h3>
            {selectedObs.length === 0 ? (
              <p className="text-xs text-[#5D6F80]">Chưa có ghi nhận bất thường hoặc kế hoạch cho răng này.</p>
            ) : (
              <div className="divide-y divide-[#EFF7F6] text-xs">
                {selectedObs.map((o) => (
                  <div key={o.id} className="py-2.5">
                    <div className="flex justify-between font-medium">
                      <span className="text-[#0B4F54]">{CONDITION_META[o.condition].label} · Mặt {o.surface}</span>
                      <span className="text-[#5D6F80] font-mono">v{o.chartVersion} · {o.recordedAt}</span>
                    </div>
                    <p className="text-[#3E5163] mt-1">{o.note}</p>
                    <p className="text-[11px] text-[#5D6F80] mt-0.5">{KIND_LABELS[o.recordKind]} · {o.recordedBy}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSavePerio} className="lg:col-span-5 bg-white border border-[#D6E2E4] rounded-md p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#0F2233]">Nhập chỉ số nha chu — Răng {selectedTooth}</h3>
            <p className="text-[#5D6F80]">Thông số do bác sĩ đo và nhập trực tiếp. Hệ thống không tự động kết luận bệnh lý.</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">Độ sâu túi nướu (mm)<input type="number" min={0} max={15} value={pdMm} onChange={(e) => setPdMm(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
              <label className="block">Tụt nướu (mm)<input type="number" min={0} max={12} value={recMm} onChange={(e) => setRecMm(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
              <label className="block">Độ lung lay (0–3)
                <select value={mobility} onChange={(e) => setMobility(Number(e.target.value) as 0 | 1 | 2 | 3)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded">
                  {[0, 1, 2, 3].map((m) => <option key={m} value={m}>Độ {m}</option>)}
                </select>
              </label>
              <label className="block">Tổn thương vùng chẽ
                <select value={furcation} onChange={(e) => setFurcation(e.target.value as '0' | 'I' | 'II' | 'III')} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded">
                  {['0', 'I', 'II', 'III'].map((f) => <option key={f} value={f}>{f === '0' ? 'Không' : `Độ ${f}`}</option>)}
                </select>
              </label>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={bleeding} onChange={(e) => setBleeding(e.target.checked)} className="accent-[#B42318]" />
              <span>Có chảy máu khi thăm dò (BOP)</span>
            </label>
            <label className="block">Ghi chú theo dõi<textarea value={perioNote} onChange={(e) => setPerioNote(e.target.value)} rows={2} className="mt-1 w-full p-2 border border-[#D6E2E4] rounded" /></label>
            <Button type="submit">Lưu số đo nha chu R{selectedTooth}</Button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md p-5 overflow-x-auto">
            <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Bảng theo dõi nha chu ({patientPerio.length} răng đã đo)</h3>
            {patientPerio.length === 0 ? (
              <p className="text-xs text-[#5D6F80]">Chưa có số đo nha chu cho bệnh nhân này.</p>
            ) : (
              <table className="w-full text-xs">
                <thead><tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]"><th className="p-2.5">Răng</th><th className="p-2.5">Túi nướu</th><th className="p-2.5">Tụt nướu</th><th className="p-2.5">BOP</th><th className="p-2.5">Lung lay</th><th className="p-2.5">Chẽ</th><th className="p-2.5">Ngày</th></tr></thead>
                <tbody className="divide-y divide-[#EFF7F6]">
                  {patientPerio.map((pe) => (
                    <tr key={pe.tooth}>
                      <td className="p-2.5 font-mono font-semibold text-[#0B4F54]">R{pe.tooth}</td>
                      <td className="p-2.5 font-mono">{pe.probingDepthMm} mm</td>
                      <td className="p-2.5 font-mono">{pe.recessionMm} mm</td>
                      <td className="p-2.5">{pe.bleeding ? <span className="text-[#B42318] font-medium">Có</span> : 'Không'}</td>
                      <td className="p-2.5 font-mono">{pe.mobility}</td>
                      <td className="p-2.5 font-mono">{pe.furcation}</td>
                      <td className="p-2.5 font-mono text-[#5D6F80]">{pe.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

