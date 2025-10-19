import { getLocale } from '@agape/locale';

/**
 * Gets the locale fallback chain for a given locale.
 * Returns an array starting with the full locale, then the language, then 'root'.
 * 
 * @param locale - The locale to get the fallback chain for
 * @returns Array of locales in fallback order
 * 
 * @example
 * getLocaleChain('es-US') // ['es-US', 'es', 'root']
 * getLocaleChain('en') // ['en', 'root']
 */
export function getLocaleChain(locale: string): string[] {
  const chain: string[] = [locale];
  
  // Extract language from locale (e.g., 'es' from 'es-US')
  const language = locale.split('-')[0];
  if (language !== locale) {
    chain.push(language);
  }
  
  // Always end with 'root' as the final fallback
  chain.push('root');
  
  return chain;
}

/**
 * Normalizes a locale string, falling back to the current locale if not provided.
 * 
 * @param locale - Optional locale string
 * @returns The normalized locale string
 */
export function normalizeLocale(locale?: string): string {
  return locale ?? getLocale();
}
