import type { Language } from "@src/i18n/translations";
import { SAMPLE_DATA_I18N } from "@src/mocks/dashboardData";

const TITLE_PREFIXES: { vi: string; en: string; ja: string }[] = [
  { vi: "PGS. TS. ", en: "Assoc. Prof. Dr. ", ja: "准教授・博士 " },
  { vi: "GS. TS. ", en: "Prof. Dr. ", ja: "教授・博士 " },
  { vi: "Phó giáo sư ", en: "Assoc. Prof. ", ja: "准教授 " },
  { vi: "Tiến sĩ ", en: "Dr. ", ja: "博士 " },
  { vi: "TS. ", en: "Dr. ", ja: "博士 " },
];

export function trData(
  value: string | undefined | null,
  lang: Language,
): string {
  if (!value) return "";
  if (lang === "vi") return value;
  const entry = SAMPLE_DATA_I18N[value];
  if (entry) return entry[lang];

  // Translate academic title prefixes inside names (including semicolon-separated lists)
  let translated = value;
  let changed = false;
  for (const p of TITLE_PREFIXES) {
    if (translated.includes(p.vi)) {
      translated = translated.split(p.vi).join(p[lang]);
      changed = true;
    }
  }
  return changed ? translated : value;
}
