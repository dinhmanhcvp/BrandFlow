// Trùng tên trường với schema Pydantic ở app/agents/landing/schemas.py

export type SectionType = 'hero-object' | 'timeline-stages' | 'split-stats' | 'manifesto' | 'space-gallery' | 'offer-list' | 'interactive-picker' | 'testimonials' | 'cta-footer' | 'product-showcase' | 'feature-grid' | 'editorial-collection' | 'heritage-journey';
export type Layer = 'layout' | 'material' | 'type' | 'media' | 'motion';
export type Missing = 'logo' | 'real_photos' | 'products_prices' | 'address' | 'hours' | 'phone' | 'reviews';

export interface DnaBrief {
  brand_name: string; industry: string; audience: string | null; usps: string[]; tone: string | null; positioning: string | null;
  archetype: string | null; colors: string[]; type_hint: string | null; mood: string[]; rules: string[]; missing: Missing[];
}

export interface Decision { source: string; quote: string; decision: string; applies_to: 'type' | 'color' | 'motion' | 'object' | 'interaction' | 'material' | 'copy' }
export interface DecisionMap { decisions: Decision[] }

export type Gene = 'grid' | 'shape' | 'density' | 'type' | 'motion' | 'texture' | 'object' | 'accent' | 'culture';
export const GENES: Gene[] = ['grid', 'shape', 'density', 'type', 'motion', 'texture', 'object', 'accent', 'culture'];
export interface GeneBasis { gene: Gene; source: string; quote: string }
export interface VisualGenome {
  grid: 'editorial' | 'symmetric' | 'modular' | 'split'; shape: 'soft' | 'sharp' | 'cut' | 'organic'; density: 'airy' | 'balanced' | 'dense';
  type: { scale: number; display_case: 'normal' | 'upper'; display_weight: number; tracking: number; pairing: 'serif+sans' | 'sans+sans' | 'serif+serif' | 'display+sans' };
  motion: 'slow-caring' | 'precise' | 'playful' | 'cinematic';
  texture: { kind: 'fibers' | 'grain' | 'dots' | 'lines' | 'topo' | 'mesh' | 'halftone' | 'weave' | 'none'; scale: number; density: number; angle: number; contrast: number };
  object: { kind: 'vessel' | 'primitive' | 'extrude' | 'cutout' | 'kinetic-type'; shape: string };
  accent: { label: 'hairline-row' | 'pill' | 'bracket' | 'index-number'; divider: 'rule' | 'dotted' | 'torn' | 'stair' | 'wave' };
  culture: string; basis: GeneBasis[];
}

export interface ChapterPlan { id: string; section: SectionType; purpose: string; headline: string }
export interface Direction {
  id: 'A' | 'B' | 'C'; name: string; idea: string; chapters: ChapterPlan[];
  signature_object: string; signature_interaction: string; material: string;
}

export interface ColorRole { name: string; hex: string; role: 'background' | 'ink' | 'accent' | 'secondary' | 'highlight'; share: number }
export interface FontPick { role: 'display' | 'text' | 'hand'; family: string }
export interface DesignSystem {
  fonts: FontPick[]; colors: ColorRole[]; motion: 'slow' | 'calm' | 'lively';
  cta: Record<string, string>; materials: Record<string, string>; genome?: VisualGenome | null;
}

export interface ImageSlot { slot: string; ratio: '4:5' | '16:9' | '1:1' | '1200x630'; min_edge: number; description: string; prompt: string; sample?: string }
export interface ImagePlan { style_block: string; guide: string; slots: ImageSlot[] }

export interface ChapterSpec {
  id: string; section: SectionType; variant: string; copy: Record<string, string>;
  images: Record<string, string>; material: string; motion: string;
}

export interface QaIssue { chapter: string | null; kind: 'overlap' | 'clip' | 'overflow' | 'js_error' | 'fps'; detail: string }
export interface QaReport { size: string; issues: QaIssue[]; fps: number | null; p95_ms: number | null }

export interface BuildEvent {
  type: 'stage' | 'chapter' | 'layer' | 'decision' | 'qa' | 'done' | 'error';
  stage?: number | null; chapter?: string | null; layer?: Layer | null;
  status: 'start' | 'ok' | 'warn' | 'fail'; title: string; detail?: string;
  data?: Record<string, unknown>; t: number;
}
