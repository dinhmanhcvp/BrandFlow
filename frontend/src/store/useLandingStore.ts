import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BuildEvent, ChapterSpec, DecisionMap, DesignSystem, Direction, DnaBrief, ImagePlan, QaReport, VisualGenome } from '@/lib/landing/types';

export type LandingScreen = 'brief' | 'directions' | 'build' | 'preview';

interface LandingState {
  screen: LandingScreen;
  brief: DnaBrief | null;
  decisions: DecisionMap | null;
  genome: VisualGenome | null;
  directions: Direction[];
  chosen: Direction['id'] | null;
  imagePlan: ImagePlan | null;
  system: DesignSystem | null;
  chapters: ChapterSpec[];
  events: BuildEvent[];
  html: string | null;
  qa: QaReport[];
  set: (p: Partial<LandingState>) => void;
  setScreen: (s: LandingScreen) => void;
  pushEvent: (e: BuildEvent) => void;
  reset: () => void;
}

const EMPTY = { screen: 'brief' as LandingScreen, brief: null, decisions: null, genome: null, directions: [], chosen: null, imagePlan: null, system: null, chapters: [], events: [], html: null, qa: [] };

// Ảnh không nằm trong store: ảnh lưu ở IndexedDB (lib/landing/images.ts)
export const useLandingStore = create<LandingState>()(persist((set) => ({
  ...EMPTY,
  set: p => set(p),
  setScreen: screen => set({ screen }),
  // sự kiện build mang HTML lớn: chỉ giữ dữ liệu cần cho màn Build, phần HTML ráp lại khi xong
  pushEvent: e => set(s => ({
    events: [...s.events, e.type === 'chapter' && e.data?.html ? { ...e, data: { spec: e.data.spec } } : e.data?.shell ? { ...e, data: {} } : e],
    ...(e.type === 'stage' && e.data?.system ? { system: e.data.system as DesignSystem } : {}),
    ...(e.type === 'chapter' && e.data?.spec ? { chapters: [...s.chapters.filter(c => c.id !== e.chapter), e.data.spec as ChapterSpec] } : {}),
    ...(e.type === 'done' && typeof e.data?.html === 'string' ? { html: e.data.html } : {}),
  })),
  reset: () => set(EMPTY),
}), { name: 'brandflow-landing', partialize: s => Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== 'function')) }));
