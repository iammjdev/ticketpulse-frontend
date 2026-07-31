import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DICTIONARIES, type Dictionary, type Lang } from '@/lib/i18n/dictionary';

interface LanguageState {
    lang: Lang;
    setLanguage: (lang: Lang) => void;
}

export const useLanguageStore = create<LanguageState>()(
    persist(
        (set) => ({
            lang: 'en',
            setLanguage: (lang) => set({ lang }),
        }),
        { name: 'tp-language' }
    )
);

/** Returns the active dictionary for the current language, plus the language itself. */
export function useDictionary(): { t: Dictionary; lang: Lang } {
    const lang = useLanguageStore((s) => s.lang);
    return { t: DICTIONARIES[lang], lang };
}
