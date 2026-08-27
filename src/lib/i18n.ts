import { DEFAULT_LOCALE, type Locale } from "@/lib/locales";
import de from "@/messages/de.json";
import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

type Dict = Record<string, unknown>;

const catalogs: Record<string, Dict> = {
  tr: tr as Dict,
  en: en as Dict,
  de: de as Dict,
};

export type Translate = (key: string, vars?: Record<string, string | number>) => string;

function lookup(dict: Dict, key: string): unknown {
  return key.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in (acc as Dict)) {
      return (acc as Dict)[part];
    }
    return undefined;
  }, dict);
}

export function interpolate(
  template: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) return template;
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) =>
    vars[name] === undefined || vars[name] === null ? "" : String(vars[name]),
  );
}

export function translate(
  locale: string,
  key: string,
  vars?: Record<string, string | number>,
  overrides?: Dict,
): string {
  const sources: Dict[] = [];
  if (overrides) sources.push(overrides);
  if (catalogs[locale]) sources.push(catalogs[locale]);
  if (locale !== DEFAULT_LOCALE) sources.push(catalogs[DEFAULT_LOCALE]);
  for (const source of sources) {
    const value = lookup(source, key);
    if (typeof value === "string") return interpolate(value, vars);
  }
  return key;
}

export function createTranslator(
  locale: Locale | string,
  overrides?: Dict,
): Translate {
  return (key, vars) => translate(locale, key, vars, overrides);
}

export function pickTranslation<T extends { locale: string }>(
  items: T[],
  locale: string,
  fallback = DEFAULT_LOCALE,
): T | undefined {
  return (
    items.find((item) => item.locale === locale) ??
    items.find((item) => item.locale === fallback) ??
    items[0]
  );
}
