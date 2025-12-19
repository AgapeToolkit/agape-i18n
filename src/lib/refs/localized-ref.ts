import { PluralRef } from './plural-ref';

/**
 * Translation value that can be stored in a LocalizedRef.
 */
export type LocalizedValue = string | (() => string) | PluralRef;

/**
 * Record of locale codes to their translations.
 */
export interface LocalizedForms {
  [locale: string]: LocalizedValue;
}

/**
 * Reference to per-locale translation definitions for inline localization.
 */
export class LocalizedRef {
  public readonly type = 'localized' as const;
  public readonly locales: LocalizedForms;

  constructor(locales: LocalizedForms) {
    this.locales = { ...locales };
  }

  /**
   * Gets the translation for a specific locale.
   */
  getLocale(locale: string): LocalizedValue | undefined {
    return this.locales[locale];
  }

  /**
   * Checks if a specific locale exists.
   */
  hasLocale(locale: string): boolean {
    return locale in this.locales;
  }

  /**
   * Gets all available locale codes.
   */
  getAvailableLocales(): string[] {
    return Object.keys(this.locales);
  }
}
