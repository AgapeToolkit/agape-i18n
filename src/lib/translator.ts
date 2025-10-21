import { getLocale } from '@agape/locale';
// import { TranslationRef } from './translation-ref';
import { PluralRef } from './plural-ref';
import { LocalizedRef } from './localized-ref';
import { LocaleData, TranslateOptions } from './types';
// import { detectCasePattern, applyCasePattern } from './private/case-utils';
import { isStructuredKey, getNestedValue, setNestedValue } from './private/key-utils';
// import { getLocaleChain } from './private/locale-utils';
// import { selectPluralForm } from './private/plural-utils';


/**
 * A hierarchical translator that manages translations with locale fallback
 * and parent-child relationships.
 */
export class Translator {
  private locales: Map<string, LocaleData> = new Map();
  private parent?: Translator | null;
  //
  // /**
  //  * Creates a new translator instance.
  //  *
  //  * @param parent - Optional parent translator. If undefined, uses global root translator.
  //  *                 If null, creates an isolated translator with no parent.
  //  */
  constructor(parent?: Translator | null) {
    this.parent = parent;
  }

  /**
   * Defines a translation for a specific locale and token.
   *
   * @param locale - The locale to define the translation for
   * @param token - The token (phrase or structured key) to translate
   * @param value - The translation value (string, function, PluralRef, or LocalizedRef)
   */
  define(locale: string, token: string, value: string | (() => string) | PluralRef | LocalizedRef | Record<string, any>): void {
    const localeData = this.getOrCreateLocaleData(locale);

    if (isStructuredKey(token)) {
      // Handle structured keys
      if (typeof value === 'object' && value !== null && !(value instanceof PluralRef) && !(value instanceof LocalizedRef)) {
        // Replace the entire node
        setNestedValue(localeData.keys, token, value, false);
      } else {
        // Merge at the specific depth
        setNestedValue(localeData.keys, token, value, true);
      }
    } else {
      // Handle phrases
      localeData.phrases.set(token, value as string | (() => string) | PluralRef | LocalizedRef);
    }
  }
  //
  // /**
  //  * Loads translations for a single locale.
  //  *
  //  * @param locale - The locale to load translations for
  //  * @param data - The translation data
  //  */
  // load(locale: string, data: Record<string, any>): void;
  //
  // /**
  //  * Loads translations for multiple locales.
  //  *
  //  * @param data - Multi-locale translation data
  //  */
  // load(data: Record<string, Record<string, any>>): void;
  //
  // load(localeOrData: string | Record<string, Record<string, any>>, data?: Record<string, any>): void {
  //   if (typeof localeOrData === 'string' && arguments.length === 2) {
  //     // Single locale form
  //     const locale = localeOrData;
  //     const localeData = data;
  //
  //     for (const [token, value] of Object.entries(localeData || {})) {
  //       this.define(locale, token, value as string | (() => string) | PluralRef | LocalizedRef);
  //     }
  //   } else {
  //     // Multi-locale form
  //     const multiLocaleData = localeOrData as Record<string, Record<string, any>>;
  //
  //     for (const [locale, localeData] of Object.entries(multiLocaleData)) {
  //       for (const [token, value] of Object.entries(localeData)) {
  //         this.define(locale, token, value as string | (() => string) | PluralRef | LocalizedRef);
  //       }
  //     }
  //   }
  // }
  //
  // /**
  //  * Translates a token to the specified locale.
  //  *
  //  * @param token - The token to translate (string, TranslationRef, PluralRef, or LocalizedRef)
  //  * @param options - Translation options (locale and quantity)
  //  * @returns The translated string, or undefined for missing structured keys
  //  */
  // translate(
  //   token: string | TranslationRef | PluralRef | LocalizedRef,
  //   options?: TranslateOptions
  // ): string | undefined {
  //   options = options || {};
  //
  //   // Handle different token types
  //   if (typeof token === 'string') {
  //     return this.translateString(token, options);
  //   } else if (token instanceof TranslationRef) {
  //     return this.translateString(token.token, options);
  //   } else if (token instanceof PluralRef) {
  //     return this.translatePluralRef(token, options);
  //   } else if (token instanceof LocalizedRef) {
  //     return this.translateLocalizedRef(token, options);
  //   }
  //
  //   return undefined;
  // }
  //
  // /**
  //  * Translates a string token using the registry lookup.
  //  */
  // private translateString(token: string, options: TranslateOptions): string | undefined {
  //   const normalizedLocale = options.locale ?? getLocale();
  //   const localeChain = getLocaleChain(normalizedLocale);
  //
  //   // Try each locale in the fallback chain
  //   for (const currentLocale of localeChain) {
  //     const result = this.translateInLocale(token, currentLocale, options);
  //     if (result !== undefined) {
  //       return result;
  //     }
  //   }
  //
  //   // If not found anywhere, return undefined for structured keys, token for phrases
  //   return isStructuredKey(token) ? undefined : token;
  // }
  //
  // /**
  //  * Translates a PluralRef using quantity resolution.
  //  */
  // private translatePluralRef(pluralRef: PluralRef, options: TranslateOptions): string | undefined {
  //   const normalizedLocale = options.locale ?? getLocale();
  //   const quantity = options.quantity ?? 1; // Default to singular form
  //
  //   const result = selectPluralForm(pluralRef.forms, quantity, normalizedLocale);
  //   return result;
  // }
  //
  // /**
  //  * Translates a LocalizedRef using only its internal locale definitions.
  //  */
  // private translateLocalizedRef(localizedRef: LocalizedRef, options: TranslateOptions): string | undefined {
  //   const normalizedLocale = options.locale ?? getLocale();
  //
  //   // Try to get the translation for the requested locale
  //   let value = localizedRef.getLocale(normalizedLocale);
  //
  //   // If not found, try locale fallback (strip region codes)
  //   if (value === undefined) {
  //     const baseLocale = normalizedLocale.split('-')[0];
  //     if (baseLocale !== normalizedLocale) {
  //       value = localizedRef.getLocale(baseLocale);
  //     }
  //   }
  //
  //   // If still not found, try the first available locale
  //   if (value === undefined) {
  //     const availableLocales = localizedRef.getAvailableLocales();
  //     if (availableLocales.length > 0) {
  //       value = localizedRef.getLocale(availableLocales[0]);
  //     }
  //   }
  //
  //   if (value === undefined) {
  //     return undefined;
  //   }
  //
  //   // Handle different value types
  //   if (typeof value === 'string') {
  //     return value;
  //   } else if (typeof value === 'function') {
  //     return value();
  //   } else if (value instanceof PluralRef) {
  //     // Recursively resolve nested PluralRef
  //     return this.translatePluralRef(value, options);
  //   }
  //
  //   return undefined;
  // }
  //
  // /**
  //  * Translates a token within a specific locale, including parent chain lookup.
  //  *
  //  * @param token - The token to translate
  //  * @param locale - The locale to search in
  //  * @param options - Translation options for PluralRef resolution
  //  * @returns The translated string, or undefined if not found
  //  */
  // private translateInLocale(token: string, locale: string, options?: TranslateOptions): string | undefined {
  //   // Check phrases first
  //   const phraseResult = this.translatePhrase(token, locale, options);
  //   if (phraseResult !== undefined) {
  //     return phraseResult;
  //   }
  //
  //   // Check structured keys
  //   const keyResult = this.translateStructuredKey(token, locale, options);
  //   if (keyResult !== undefined) {
  //     return keyResult;
  //   }
  //
  //   // If not found in this translator, try parent
  //   if (this.parent) {
  //     return this.parent.translateInLocale(token, locale, options);
  //   }
  //
  //   return undefined;
  // }
  //
  // /**
  //  * Translates a phrase token, handling case-sensitive and lowercase fallback.
  //  *
  //  * @param token - The phrase token
  //  * @param locale - The locale to search in
  //  * @param options - Translation options for PluralRef resolution
  //  * @returns The translated phrase, or undefined if not found
  //  */
  // private translatePhrase(token: string, locale: string, options?: TranslateOptions): string | undefined {
  //   const localeData = this.locales.get(locale);
  //   if (!localeData) {
  //     return undefined;
  //   }
  //
  //   // Try exact case match first
  //   const translation = localeData.phrases.get(token);
  //   if (translation !== undefined) {
  //     return this.resolveTranslationValue(translation, options);
  //   }
  //
  //   // Try lowercase fallback
  //   const lowercaseToken = token.toLowerCase();
  //   const lowercaseTranslation = localeData.phrases.get(lowercaseToken);
  //   if (lowercaseTranslation !== undefined) {
  //     const translatedText = this.resolveTranslationValue(lowercaseTranslation, options);
  //     if (translatedText !== undefined) {
  //       // Apply the case pattern from the original token
  //       const casePattern = detectCasePattern(token);
  //       return applyCasePattern(translatedText, casePattern);
  //     }
  //   }
  //
  //   return undefined;
  // }
  //
  // /**
  //  * Resolves a translation value (string, function, PluralRef, LocalizedRef, or object) to a string.
  //  */
  // private resolveTranslationValue(value: any, options?: TranslateOptions): string | undefined {
  //   if (typeof value === 'string') {
  //     return value;
  //   } else if (typeof value === 'function') {
  //     return value();
  //   } else if (value instanceof PluralRef) {
  //     const quantity = options?.quantity ?? 1; // Default to singular form
  //     const locale = options?.locale ?? getLocale();
  //     return selectPluralForm(value.forms, quantity, locale);
  //   } else if (value instanceof LocalizedRef) {
  //     return this.translateLocalizedRef(value, options || {});
  //   } else if (typeof value === 'object' && value !== null) {
  //     // Handle plain objects by converting to string
  //     return String(value);
  //   }
  //   return undefined;
  // }
  //
  // /**
  //  * Translates a structured key token.
  //  *
  //  * @param token - The structured key token
  //  * @param locale - The locale to search in
  //  * @param options - Translation options for PluralRef resolution
  //  * @returns The translated value, or undefined if not found
  //  */
  // private translateStructuredKey(token: string, locale: string, options?: TranslateOptions): string | undefined {
  //   const localeData = this.locales.get(locale);
  //   if (!localeData) {
  //     return undefined;
  //   }
  //
  //   const value = getNestedValue(localeData.keys, token);
  //   if (value !== undefined) {
  //     return this.resolveTranslationValue(value, options);
  //   }
  //
  //   return undefined;
  // }
  //
  // /**
  //  * Gets or creates locale data for a specific locale.
  //  *
  //  * @param locale - The locale to get/create data for
  //  * @returns The locale data
  //  */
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
