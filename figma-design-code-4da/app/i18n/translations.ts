import type { CoreTranslationDictionary, Language } from "./types-core";
import type { ModuleTranslationDictionary } from "./types-modules";
import { VI_CORE } from "./vi-core";
import { VI_MODULES } from "./vi-modules";
import { EN_CORE } from "./en-core";
import { EN_MODULES } from "./en-modules";
import { JA_CORE } from "./ja-core";
import { JA_MODULES } from "./ja-modules";

export type { Language, CoreTranslationDictionary, ModuleTranslationDictionary };
export type TranslationDictionary = CoreTranslationDictionary & ModuleTranslationDictionary;
export { trData } from "./data-i18n";

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  vi: { ...VI_CORE, ...VI_MODULES },
  en: { ...EN_CORE, ...EN_MODULES },
  ja: { ...JA_CORE, ...JA_MODULES },
};
