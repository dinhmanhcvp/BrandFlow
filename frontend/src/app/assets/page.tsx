"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, Download, FolderGit2, Search, Image as ImageIcon, Briefcase } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SampleBadge from '@/components/shared/SampleBadge';
import { IS_TEA } from '@/lib/siteVariant';

const MOCK_FILES_BEP = [
 { id: 1, name: "BepNhaMoc_BrandFlow.docx", size: "62 KB", type: "pdf", date: "Hồ sơ doanh nghiệp", href: "/docs/BepNhaMoc_BrandFlow.docx" },
 { id: 2, name: "BepNhaMoc_DataHub_Demo.zip", size: "10 file Excel/CSV + 1 bản sao", type: "excel", date: "Dữ liệu bán hàng", href: "/demo-data/BepNhaMoc_DataHub_Demo.zip" },
 { id: 3, name: "logo.jpg", size: "685 KB", type: "image", date: "Logo", href: "/assets/bep-nha-moc/logo.jpg" },
 { id: 4, name: "banner.jpg", size: "957 KB", type: "image", date: "Ảnh món thật", href: "/assets/bep-nha-moc/banner.jpg" },
 { id: 5, name: "avatar.jpg", size: "900 KB", type: "image", date: "Ảnh đại diện", href: "/assets/bep-nha-moc/avatar.jpg" }
];

const MOCK_FILES_TEA = [
 { id: 1, name: "CheDoiNang_BrandFlow.docx", size: "48 KB", type: "pdf", date: "Hồ sơ doanh nghiệp", href: "/docs/CheDoiNang_BrandFlow.docx" },
 { id: 3, name: "logo.svg", size: "1 KB", type: "image", date: "Logo", href: "/assets/che-doi-nang/logo.svg" },
 { id: 4, name: "banner.svg", size: "3 KB", type: "image", date: "Minh hoạ đồi chè", href: "/assets/che-doi-nang/banner.svg" },
 { id: 5, name: "avatar.svg", size: "1 KB", type: "image", date: "Ảnh đại diện", href: "/assets/che-doi-nang/avatar.svg" },
];

const MOCK_FILES = IS_TEA ? MOCK_FILES_TEA : MOCK_FILES_BEP;

export default function AssetsPage() {
 const { t } = useLanguage();
 const [isDragging, setIsDragging] = useState(false);
 const [query, setQuery] = useState('');
 const files = MOCK_FILES.filter(f => `${f.name} ${f.date}`.toLowerCase().includes(query.trim().toLowerCase()));

 return (
 <div className="w-full h-full overflow-y-auto">
 <div className="page-container max-w-6xl min-h-full">
 <div className="mb-8 flex flex-wrap justify-between items-end gap-4">
 <div>
 <h2 className="page-title flex items-center">
 <FolderGit2 className="w-6 h-6 mr-3 text-blue-500" />
 {t('assets.title')}
 </h2>
 <p className="page-desc">{t('assets.desc')}</p>
 <div className="mt-2"><SampleBadge>{`Tài liệu mẫu ${IS_TEA ? 'Chè Đồi Nắng' : 'Bếp Nhà Mộc'} · tải tài liệu thật của bạn lên để thay`}</SampleBadge></div>
 </div>
 <div className="relative w-full sm:w-64">
 <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-linear-text-muted pointer-events-none" aria-hidden="true" />
 <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Tìm kiếm tệp" placeholder="Tìm kiếm tệp..." className="input-field !pl-9" />
 </div>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
 {/* Upload Zone */}
 <div className="lg:col-span-1">
 <motion.div 
 whileHover={{ scale: 1.01 }}
 className={`bento-card border-dashed flex flex-col items-center justify-center p-8 text-center transition-colors h-64 ${isDragging ? 'bg-blue-50 border-blue-400' : 'border-linear-border bg-background hover:bg-linear-surface/80 hover:border-cyan-500/50'}`}
 onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
 onDragLeave={() => setIsDragging(false)}
 onDrop={(e) => { e.preventDefault(); setIsDragging(false); }}
 >
 <div className="w-16 h-16 rounded-full bg-linear-surface border border-linear-border shadow-sm flex items-center justify-center mb-4 text-blue-500">
 <UploadCloud className="w-8 h-8" />
 </div>
 <h3 className="text-foreground font-bold mb-2">{t('assets.upload_title')}</h3>
 <p className="text-xs text-linear-text-muted mb-4">{t('assets.upload_desc')}</p>
 <button className="px-4 py-2 bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-300 shadow-sm rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors">
 Duyệt máy tính
 </button>
 </motion.div>
 
 <div className="mt-6 bento-card bg-linear-surface border border-linear-border shadow-sm overflow-hidden relative">
 <h4 className="text-sm font-bold text-foreground mb-2 relative z-10">Lõi Context Vector RAG</h4>
 <p className="text-xs text-linear-text-muted mb-4 relative z-10">Dung lượng nhúng đang được hệ thống AI sử dụng.</p>
 <div className="h-2 w-full bg-linear-surface/50 border border-linear-border border border-linear-border rounded-full overflow-hidden relative z-10">
 <div className="h-full bg-blue-500 w-1/3"></div>
 </div>
 <p className="text-xs text-right mt-2 text-blue-600 dark:text-blue-400 font-bold font-mono relative z-10">34% / 100MB Quota</p>
 </div>
 </div>

 {/* File Manager Grid */}
 <div className="lg:col-span-2">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 {files.length === 0 && (
 <p className="sm:col-span-2 text-sm text-linear-text-muted py-8 text-center">Không có tệp nào khớp với “{query}”.</p>
 )}
 {files.map((file, idx) => (
 <motion.div 
 key={file.id}
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: idx * 0.05 }}
 whileHover={{ scale: 1.02 }}
 className="bento-card p-4 flex flex-col group cursor-pointer bg-linear-surface border border-linear-border hover:border-blue-400 transition-all shadow-sm hover:shadow-md"
 >
 <div className="flex items-start justify-between mb-4">
 <div className="w-10 h-10 rounded-lg bg-background border border-linear-border flex items-center justify-center">
 {file.type === 'pdf' && <FileText className="w-5 h-5 text-red-500" />}
 {file.type === 'image' && <ImageIcon className="w-5 h-5 text-cyan-500" />}
 {file.type === 'excel' && <Briefcase className="w-5 h-5 text-blue-500" />}
 {file.type === 'deck' && <FileText className="w-5 h-5 text-orange-500" />}
 </div>
 {/* luôn hiện trên cảm ứng/bàn phím; chỉ ẩn-khi-chưa-hover ở màn hình có chuột */}
 <div className="md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex space-x-2">
 <a href={file.href} download aria-label={`Tải ${file.name}`} className="text-linear-text-muted hover:text-foreground bg-linear-surface/50 border border-linear-border hover:bg-slate-200 dark:hover:bg-slate-700 p-2 rounded-md transition-colors"><Download className="w-4 h-4" /></a>
 </div>
 </div>
 <div>
 <p className="text-sm font-bold text-foreground truncate mb-1" title={file.name}>{file.name}</p>
 <div className="flex justify-between items-center text-xs font-semibold text-linear-text-muted">
 <span>{file.size}</span>
 <span>{file.date}</span>
 </div>
 </div>
 </motion.div>
 ))}
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}
