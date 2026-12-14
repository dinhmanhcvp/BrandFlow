"use client";

import React, { createContext, useContext, useSyncExternalStore, ReactNode } from 'react';
import { useMounted } from '@/hooks/useMounted';
import { brandify } from '@/lib/siteVariant';

const LANG_KEY = 'brandflow-lang', LANG_EVENT = 'brandflow-lang';
const readLang = (): 'en' | 'vi' => (localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi');
const subscribeLang = (cb: () => void) => {
 addEventListener(LANG_EVENT, cb); addEventListener('storage', cb);
 return () => { removeEventListener(LANG_EVENT, cb); removeEventListener('storage', cb); };
};
import { translations, TranslationKey } from '../i18n/translations';

type LanguageContextType = {
 language: 'en' | 'vi';
 setLanguage: (lang: 'en' | 'vi') => void;
 toggleLanguage: () => void;
 t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
 // ngôn ngữ đọc thẳng từ localStorage (máy chủ luôn là 'vi'); đổi ở tab này thì tab khác cũng cập nhật
 const language = useSyncExternalStore(subscribeLang, readLang, () => 'vi' as const);
 const mounted = useMounted();

 const changeLanguage = (lang: 'en' | 'vi') => {
 localStorage.setItem(LANG_KEY, lang);
 window.dispatchEvent(new Event(LANG_EVENT));
 };

 const toggleLanguage = () => {
 changeLanguage(language === 'en' ? 'vi' : 'en');
 };

 const t = (key: TranslationKey): string => {
 const keys = key.split('.');
 let cur: any = translations;
 for (const k of keys) {
 if (cur[k] === undefined) return key;
 cur = cur[k];
 }
 if (cur && cur[language] !== undefined) {
 return brandify(cur[language]);
 }
 // Fallback to en if vi is missing
 if (cur && cur['en'] !== undefined) {
 return brandify(cur['en']);
 }
 return key;
 };

 return (
 <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, toggleLanguage, t }}>
 <div className="contents" style={{ visibility: mounted ? 'visible' : 'hidden' }}>
 {children}
 </div>
 </LanguageContext.Provider>
 );
}

export function useLanguage() {
 const context = useContext(LanguageContext);
 if (context === undefined) {
 throw new Error('useLanguage must be used within a LanguageProvider');
 }
 return context;
}
