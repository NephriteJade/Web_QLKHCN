import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { TRANSLATIONS } from "@src/i18n/translations";
import type { Language, TranslationDictionary } from "@src/i18n/translations";

export interface LanguageContextValue {
  currentLang: Language;
  setCurrentLang: (lang: Language) => void;
  t: TranslationDictionary;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    if (typeof window === "undefined") return "vi";
    try {
      const saved = window.localStorage.getItem("vju_lang");
      return saved === "en" || saved === "ja" || saved === "vi" ? saved : "vi";
    } catch {
      return "vi";
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem("vju_lang", currentLang);
    } catch {
      // ignore
    }
  }, [currentLang]);

  return (
    <LanguageContext.Provider
      value={{
        currentLang,
        setCurrentLang,
        t: TRANSLATIONS[currentLang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
