import { TranslationRef } from './translation-ref';
import { LocaleData } from './types';
import { detectCasePattern, applyCasePattern } from './private/case-utils';
import { isStructuredKey, getNestedValue, setNestedValue } from './private/key-utils';
import { getLocaleChain, normalizeLocale } from './private/locale-utils';
import { getLocale } from '@agape/locale';

/**
 * A hierarchical translator that manages translations with locale fallback
 * and parent-child relationships.
 */
export class Translator {
  private locales: Map<string, LocaleData> = new Map();
  private parent?: Translator | null;

  /**
   * Creates a new translator instance.
   *
   * @param parent - Optional parent translator. If undefined, uses global root translator.
   *                 If null, creates an isolated translator with no parent.
   */
  constructor(parent?: Translator | null) {
    this.parent = parent;
  }

  /**
   * Defines a translation for a specific locale and token.
   *
   * @param locale - The locale to define the translation for
   * @param token - The token (phrase or structured key) to translate
   * @param value - The translation value
   */
  define(locale: string, token: string, value: unknown): void {
    const localeData = this.getOrCreateLocaleData(locale);

    if (isStructuredKey(token)) {
      // Handle structured keys
      if (typeof value === 'object' && value !== null) {
        // Replace the entire node
        setNestedValue(localeData.keys, token, value, false);
      } else {
        // Merge at the specific depth
        setNestedValue(localeData.keys, token, value, true);
      }
    } else {
      // Handle phrases
      localeData.phrases.set(token, value as string | (() => string));
    }
  }

  /**
   * Loads translations for a single locale.
   *
   * @param locale - The locale to load translations for
   * @param data - The translation data
   */
  load(locale: string, data: Record<string, unknown>): void;

  /**
   * Loads translations for multiple locales.
   *
   * @param data - Multi-locale translation data
   */
  load(data: Record<string, Record<string, unknown>>): void;

  load(localeOrData: string | Record<string, Record<string, unknown>>, data?: Record<string, unknown>): void {
    if (typeof localeOrData === 'string' && arguments.length === 2) {
      // Single locale form
      const locale = localeOrData;
      const localeData = data;

      for (const [token, value] of Object.entries(localeData || {})) {
        this.define(locale, token, value);
      }
    } else {
      // Multi-locale form
      const multiLocaleData = localeOrData as Record<string, Record<string, unknown>>;

      for (const [locale, localeData] of Object.entries(multiLocaleData)) {
        for (const [token, value] of Object.entries(localeData)) {
          this.define(locale, token, value);
        }
      }
    }
  }

  /**
   * Translates a token to the specified locale.
   *
   * @param token - The token to translate (string or TranslationRef)
   * @param locale - Optional locale. If not provided, uses current locale
   * @returns The translated string, or undefined for missing structured keys
   */
  translate(token: string | TranslationRef, locale?: string): string | undefined {
    const tokenString = typeof token === 'string' ? token : token.token;
    const normalizedLocale = locale ?? getLocale();
    const localeChain = getLocaleChain(normalizedLocale);

    // Try each locale in the fallback chain
    for (const currentLocale of localeChain) {
      const result = this.translateInLocale(tokenString, currentLocale);
      if (result !== undefined) {
        return result;
      }
    }

    // If not found anywhere, return undefined for structured keys, token for phrases
    return isStructuredKey(tokenString) ? undefined : tokenString;
  }

  /**
   * Translates a token within a specific locale, including parent chain lookup.
   *
   * @param token - The token to translate
   * @param locale - The locale to search in
   * @returns The translated string, or undefined if not found
   */
  private translateInLocale(token: string, locale: string): string | undefined {
    // Check phrases first
    const phraseResult = this.translatePhrase(token, locale);
    if (phraseResult !== undefined) {
      return phraseResult;
    }

    // Check structured keys
    const keyResult = this.translateStructuredKey(token, locale);
    if (keyResult !== undefined) {
      return keyResult;
    }

    // If not found in this translator, try parent
    if (this.parent) {
      return this.parent.translateInLocale(token, locale);
    }

    return undefined;
  }

  /**
   * Translates a phrase token, handling case-sensitive and lowercase fallback.
   *
   * @param token - The phrase token
   * @param locale - The locale to search in
   * @returns The translated phrase, or undefined if not found
   */
  private translatePhrase(token: string, locale: string): string | undefined {
    const localeData = this.locales.get(locale);
    if (!localeData) {
      return undefined;
    }

    // Try exact case match first
    const translation = localeData.phrases.get(token);
    if (translation !== undefined) {
      return typeof translation === 'function' ? translation() : translation;
    }

    // Try lowercase fallback
    const lowercaseToken = token.toLowerCase();
    const lowercaseTranslation = localeData.phrases.get(lowercaseToken);
    if (lowercaseTranslation !== undefined) {
      const translatedText = typeof lowercaseTranslation === 'function'
        ? lowercaseTranslation()
        : lowercaseTranslation;

      // Apply the case pattern from the original token
      const casePattern = detectCasePattern(token);
      return applyCasePattern(translatedText, casePattern);
    }

    return undefined;
  }

  /**
   * Translates a structured key token.
   *
   * @param token - The structured key token
   * @param locale - The locale to search in
   * @returns The translated value, or undefined if not found
   */
  private translateStructuredKey(token: string, locale: string): string | undefined {
    const localeData = this.locales.get(locale);
    if (!localeData) {
      return undefined;
    }

    const value = getNestedValue(localeData.keys, token);
    if (value !== undefined) {
      return typeof value === 'function' ? value() : String(value);
    }

    return undefined;
  }

  /**
   * Gets or creates locale data for a specific locale.
   *
   * @param locale - The locale to get/create data for
   * @returns The locale data
   */
  private getOrCreateLocaleData(locale: string): LocaleData {
    if (!this.locales.has(locale)) {
      this.locales.set(locale, {
        phrases: new Map(),
        keys: {}
      });
    }
    const localeData = this.locales.get(locale);
    if (!localeData) {
      throw new Error(`Failed to create locale data for ${locale}`);
    }
    return localeData;
  }
}
