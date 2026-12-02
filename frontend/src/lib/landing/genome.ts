import type { TranslationKey } from '@/i18n/translations';
import type { Gene, VisualGenome } from './types';

const v = (x: string) => `landing_studio.gv_${x.replace(/-/g, '_')}` as TranslationKey;

/** Giá trị đọc được của từng gen, vd. "biên tập lệch" hay "bình gốm · pot". */
export function geneValue(g: VisualGenome, gene: Gene, t: (k: TranslationKey) => string): string {
  switch (gene) {
    case 'type': return [g.type.pairing, `×${g.type.scale}`, g.type.display_case === 'upper' ? t(v('upper')) : ''].filter(Boolean).join(' · ');
    case 'texture': return t(v(g.texture.kind));
    case 'object': return `${t(v(g.object.kind))} · ${g.object.shape}`;
    case 'accent': return `${t(v(g.accent.label))} · ${t(v(g.accent.divider))}`;
    case 'culture': return g.culture === 'none' ? t(v('none')) : g.culture;
    default: return t(v(g[gene]));
  }
}
