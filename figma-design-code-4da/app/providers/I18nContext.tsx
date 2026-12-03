import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { TRANSLATIONS, trData } from "@/i18n/translations";
import type { Language, TranslationDictionary } from "@/i18n/translations";

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDictionary;
  tr: (val: string | undefined | null) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    if (typeof window === "undefined") return "vi";
    const saved = window.localStorage.getItem("vju_lang");
    return saved === "en" || saved === "ja" || saved === "vi" ? saved : "vi";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("vju_lang", lang);
    }
  }, [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t: TRANSLATIONS[lang],
      tr: (val) => trData(val, lang),
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      lang: "vi",
      setLang: () => {},
      t: TRANSLATIONS.vi,
      tr: (val) => val || "",
    };
  }
  return ctx;
}
