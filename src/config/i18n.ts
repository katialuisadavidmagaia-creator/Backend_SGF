import pt from '../resources/pt.json';
import en from '../resources/en.json';

const translations = {
  pt,
  en,
};

export type Language = keyof typeof translations;

let currentLanguage: Language = 'pt';

export function setLanguage(language: Language): void {
  currentLanguage = language;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function t(key: string): string {
  const keys = key.split('.');

  let value: unknown = translations[currentLanguage];

  for (const k of keys) {
    if (
      typeof value === 'object' &&
      value !== null &&
      k in value
    ) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }

  return typeof value === 'string' ? value : key;
}