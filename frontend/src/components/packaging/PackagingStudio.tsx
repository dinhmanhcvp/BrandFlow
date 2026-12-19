"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { type PackConcept, isDemoReplay, postBrief, postPackaging } from '@/lib/landing/api';
import { useLandingStore } from '@/store/useLandingStore';
import { Chip, GhostButton, Label, Panel, PrimaryButton, Spinner } from '../landing-studio/ui';
import type { PackView } from './packScene';

// giới hạn ký tự khớp LIMITS trong app/agents/packaging.py
const L = { grade_name: 12, tier: 14, weight: 8, header: 44, brand: 22, batch: 18, back: 64, care: 64, ring: 70 } as const;
const COLOR_NAMES: Record<keyof PackConcept['colors'], string> = { lacquer: 'Thân hộp', lacquer2: 'Nền sáng', paper: 'Đai vàng', ink: 'Chữ nhỏ', seal: 'Ép kim' };
const displayFont = () => getComputedStyle(document.documentElement).getPropertyValue('--font-tea-display').trim() || 'Georgia, serif';

const Field = ({ label, value, max, onChange }: { label: string; value: string; max: number; onChange: (v: string) => void }) => (
  <label className="flex flex-col gap-1 text-[12px]">
    <span className="flex justify-between text-linear-text-muted"><span>{label}</span><span className="tabular-nums">{value.length}/{max}</span></span>
    <input value={value} maxLength={max} onChange={e => onChange(e.target.value)} className="h-8 px-2.5 rounded-md border border-linear-border bg-transparent text-foreground text-[13px] focus:outline-none focus:border-cyan-400" />
  </label>
);

const Small = ({ value, max, onChange, label }: { value: string; max: number; onChange: (v: string) => void; label: string }) => (
  <input aria-label={label} value={value} maxLength={max} onChange={e => onChange(e.target.value)} className="h-8 min-w-0 px-2 rounded-md border border-linear-border bg-transparent text-foreground text-[13px] focus:outline-none focus:border-cyan-400" />
);

export default function PackagingStudio({ dna }: { dna: Record<string, unknown> }) {
  const { brief, set } = useLandingStore();
  const hydrated = useSyncExternalStore(useLandingStore.persist.onFinishHydration, () => useLandingStore.persist.hasHydrated(), () => false);
  const [concepts, setConcepts] = useState<PackConcept[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [sel, setSel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<PackView | null>(null);
  const started = useRef(false);

  const load = async () => {
    setError(null); setConcepts(null);
    try {
      let b = useLandingStore.getState().brief;
      if (!b) { const r = await postBrief(dna); set(r); b = r.brief; }
      if (!b.brand_name) throw new Error('Chưa có Brand DNA. Hoàn tất phần giới thiệu thương hiệu trước, rồi quay lại thiết kế bao bì.');
      const r = await postPackaging(b);
      setConcepts(r.concepts); setWarnings(r.warnings); setSel(0);
    } catch (e) { setError((e as Error).message); }
  };
  // StrictMode chạy effect hai lần: chỉ gọi trợ lý một lần
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (hydrated && !started.current) { started.current = true; load(); } }, [hydrated]);

  const ready = !!concepts;
  useEffect(() => {
    if (!ready || !canvas.current) return;
    let v: PackView | null = null, dead = false;
    import('./packScene').then(m => { if (dead || !canvas.current) return; v = m.mountPack(canvas.current); view.current = v; const c = concepts?.[sel]; if (c) v.setConcept(c); });
    return () => { dead = true; v?.dispose(); view.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  const c = concepts?.[sel];
  useEffect(() => { if (c) view.current?.setConcept(c); }, [c]);

  const upd = (p: Partial<PackConcept>) => setConcepts(cs => cs && cs.map((x, i) => i === sel ? { ...x, ...p } : x));
  const at = <T,>(arr: T[], i: number, v: T) => arr.map((x, j) => j === i ? v : x);

  const exportFile = async (kind: 'png' | 'pdf' | 'mockup') => {
    const v = view.current, art = v?.art();
    if (!v || !art || !c) return;
    setBusy(kind);
    try {
      const P = await import('./printSheet'), name = `bao-bi-${c.id.toLowerCase()}`;
      if (kind === 'mockup') {
        P.download(P.mockup(v.snapshot(1400), c, displayFont()).toDataURL('image/png'), `${name}-mockup.png`);
      } else {
        const sheet = P.dieline(art, c, displayFont());
        if (kind === 'pdf') await P.dielinePdf(sheet, `${name}-file-in.pdf`);
        else P.download(sheet.toDataURL('image/png'), `${name}-file-in.png`);
      }
    } finally { setBusy(null); }
  };

  if (!hydrated || (!concepts && !error)) return <Panel className="p-8 flex items-center gap-3 text-sm text-linear-text-muted"><Spinner />Trợ lý đang đọc Brand DNA và phác ba phương án hộp quà…</Panel>;
  if (!concepts || !c) return <Panel className="p-6 text-sm"><p className="text-red-400 mb-3">{error}</p><GhostButton onClick={load}>Thử lại</GhostButton></Panel>;

  return (
    <div className="flex flex-col gap-4 h-full min-h-0 overflow-y-auto no-scrollbar pb-4" data-testid="packaging-studio">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-linear-text-muted">
          {isDemoReplay(brief?.brand_name) && <><span className="font-semibold text-amber-500">Phiên demo</span> · phương án đã ghi cho {brief?.brand_name}. </>}
          Hộp quà giấy cứng 230 × 170 × 50 mm · trợ lý viết chữ từ Brand DNA, bạn sửa chữ và màu, hộp 3D cập nhật theo.
        </p>
        <GhostButton onClick={load}>Phác lại phương án</GhostButton>
      </div>
      {warnings.length > 0 && <div className="flex flex-wrap gap-1.5">{warnings.map(w => <Chip key={w} tone="warn">{w}</Chip>)}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {concepts.map((k, i) => (
          <button key={k.id} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
            className={`text-left rounded-xl border p-4 transition-colors ${i === sel ? 'border-cyan-400 bg-cyan-400/5' : 'border-linear-border bg-linear-surface hover:border-cyan-400/50'}`}>
            <div className="flex items-center justify-between gap-2"><Label>Phương án {k.id}</Label><span className="flex gap-1">{Object.values(k.colors).map((col, j) => <i key={j} className="w-4 h-4 rounded-full border border-black/10" style={{ background: col }} />)}</span></div>
            <h3 className="text-[15px] font-semibold text-foreground mt-1.5">{k.name}</h3>
            <p className="text-[12.5px] text-linear-text-muted mt-1 leading-relaxed">{k.idea}</p>
            <p className="text-[11.5px] text-foreground/80 mt-2">{k.grade_name} · {k.tier} · {k.weight}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <Panel className="xl:col-span-7 p-3 flex flex-col gap-3">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 36%, #FFFDF4 0%, #EEF2DA 62%, #D3DDB4 100%)' }}>
            <canvas ref={canvas} data-testid="pack-canvas" className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none" />
            <span className="absolute left-3 bottom-2 text-[11px] text-[#5B4F36]/70">Kéo để xoay · bản dựng 3D, màu in thật cần in thử</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton onClick={() => exportFile('png')} disabled={!!busy}>{busy === 'png' ? 'Đang dàn trang…' : 'Tải file in (PNG)'}</PrimaryButton>
            <GhostButton onClick={() => exportFile('pdf')} disabled={!!busy}>{busy === 'pdf' ? 'Đang tạo PDF…' : 'Tải file in (PDF)'}</GhostButton>
            <GhostButton onClick={() => exportFile('mockup')} disabled={!!busy}>{busy === 'mockup' ? 'Đang chụp…' : 'Tải ảnh mockup đăng bán'}</GhostButton>
          </div>
          <p className="text-[11.5px] text-linear-text-muted">File in: A3 ngang 300 dpi, nắp hộp trải phẳng tỉ lệ 1:1, tràn lề 3 mm, có đường cắt, đường gấp, tai dán. In thử và đo lại với nhà in trước khi in số lượng lớn.</p>
        </Panel>

        <Panel className="xl:col-span-5 p-4 flex flex-col gap-3">
          <Label>Chữ trên hộp · phương án {c.id}</Label>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Tên trên băng rôn" value={c.grade_name} max={L.grade_name} onChange={v => upd({ grade_name: v })} />
            <Field label="Hạng" value={c.tier} max={L.tier} onChange={v => upd({ tier: v })} />
            <Field label="Khối lượng" value={c.weight} max={L.weight} onChange={v => upd({ weight: v })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Tên thương hiệu" value={c.brand} max={L.brand} onChange={v => upd({ brand: v })} />
            <Field label="Lứa / năm (để trống nếu chưa rõ)" value={c.batch} max={L.batch} onChange={v => upd({ batch: v })} />
          </div>
          <Field label="Dòng dưới mặt trước" value={c.header} max={L.header} onChange={v => upd({ header: v })} />
          <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 items-center text-[12px] text-linear-text-muted">
            <span>Huy hiệu</span><div className="grid grid-cols-2 gap-2">{c.seal.map((w, i) => <Small key={i} label={`Chữ huy hiệu ${i + 1}`} value={w} max={5} onChange={v => upd({ seal: at(c.seal, i, v) })} />)}</div>
            <span>Mặt hông</span><div className="grid grid-cols-4 gap-2">{c.side.map((w, i) => <Small key={i} label={`Chữ mặt hông ${i + 1}`} value={w} max={6} onChange={v => upd({ side: at(c.side, i, v) })} />)}</div>
          </div>
          <div>
            <p className="text-[12px] text-linear-text-muted mb-1">Lý lịch chè (cạnh dưới và mặt sau)</p>
            <div className="grid grid-cols-[2fr_3fr] gap-2">{c.rows.map((r, i) => [
              <Small key={`k${i}`} label={`Nhãn dòng ${i + 1}`} value={r[0]} max={12} onChange={v => upd({ rows: at(c.rows, i, [v, r[1]]) })} />,
              <Small key={`v${i}`} label={`Giá trị dòng ${i + 1}`} value={r[1]} max={24} onChange={v => upd({ rows: at(c.rows, i, [r[0], v]) })} />,
            ])}</div>
          </div>
          <Field label="Chữ ở cạnh trên" value={c.ring} max={L.ring} onChange={v => upd({ ring: v })} />
          <Field label="Mặt sau" value={c.back} max={L.back} onChange={v => upd({ back: v })} />
          <Field label="Bảo quản" value={c.care} max={L.care} onChange={v => upd({ care: v })} />
          <div>
            <p className="text-[12px] text-linear-text-muted mb-1">Màu</p>
            <div className="grid grid-cols-5 gap-2">
              {(Object.keys(COLOR_NAMES) as (keyof PackConcept['colors'])[]).map(k => (
                <label key={k} className="flex flex-col items-center gap-1 text-[11px] text-linear-text-muted">
                  <input type="color" value={c.colors[k]} onChange={e => upd({ colors: { ...c.colors, [k]: e.target.value.toUpperCase() } })} className="w-10 h-10 rounded-md border border-linear-border bg-transparent cursor-pointer" />
                  {COLOR_NAMES[k]}
                </label>
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
