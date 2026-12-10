/* Biểu tượng cho từng loại section: dải chương đọc bằng hình thay vì 9 dòng chữ. */
import { BarChart3, Box, GalleryHorizontal, History, LayoutGrid, ListChecks, MessageSquareQuote, MousePointerClick, Package, Quote, Image as ImageIcon, Route, Send, type LucideIcon } from 'lucide-react';
import type { SectionType } from '@/lib/landing/types';

export const SECTION_ICON: Record<SectionType, LucideIcon> = {
  'hero-object': Box, 'timeline-stages': History, 'split-stats': BarChart3, manifesto: Quote, 'space-gallery': ImageIcon,
  'offer-list': ListChecks, 'interactive-picker': MousePointerClick, testimonials: MessageSquareQuote, 'cta-footer': Send,
  'product-showcase': Package, 'feature-grid': LayoutGrid, 'editorial-collection': GalleryHorizontal, 'heritage-journey': Route,
};
