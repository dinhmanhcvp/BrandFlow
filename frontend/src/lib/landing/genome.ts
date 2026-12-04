import type { TranslationKey } from '@/i18n/translations';
import type { Gene, VisualGenome } from './types';

const v = (x: string) => `landing_studio.gv_${x.replace(/-/g, '_')}` as TranslationKey;

/** Nhãn đọc được cho một mã (dáng vật thể, chất liệu, trường DNA…); mã lạ thì giữ nguyên. */
export function codeLabel(prefix: 's' | 'm' | 'src' | 'ap', code: string, t: (k: TranslationKey) => string): string {
  const k = v(`${prefix}_${code}`), out = t(k);
  return out === k ? code : out;
}

/** Giá trị đọc được của từng gen, vd. "biên tập lệch" hay "bình gốm · nồi". */
export function geneValue(g: VisualGenome, gene: Gene, t: (k: TranslationKey) => string): string {
  switch (gene) {
    case 'type': return [g.type.pairing, `×${g.type.scale}`, g.type.display_case === 'upper' ? t(v('upper')) : ''].filter(Boolean).join(' · ');
    case 'texture': return t(v(g.texture.kind));
    case 'object': return `${t(v(g.object.kind))} · ${codeLabel('s', g.object.shape, t)}`;
    case 'accent': return `${t(v(g.accent.label))} · ${t(v(g.accent.divider))}`;
    case 'culture': return g.culture === 'none' ? t(v('none')) : codeLabel('m', g.culture, t);
    default: return t(v(g[gene]));
  }
}
