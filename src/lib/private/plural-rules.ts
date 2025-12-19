import { PluralCategory } from '../types';

/**
 * Cache for PluralRules instances to improve performance.
 */
const pluralRulesCache = new Map<string, Intl.PluralRules>();

/**
 * Resolves a quantity number to a CLDR plural category for a given locale.
 * 
 * @param quantity - The numeric quantity
 * @param locale - The locale to use for plural rules
 * @returns The CLDR plural category
 * 
 * @example
 * resolvePluralCategory(0, 'en');   // 'other'
 * resolvePluralCategory(1, 'en');   // 'one'
 * resolvePluralCategory(2, 'en');   // 'other'
 * resolvePluralCategory(5, 'en');   // 'other'
 */
export function resolvePluralCategory(quantity: number, locale: string): PluralCategory {
  // Get or create PluralRules instance for the locale
  let pluralRules = pluralRulesCache.get(locale);
  if (!pluralRules) {
    pluralRules = new Intl.PluralRules(locale);
    pluralRulesCache.set(locale, pluralRules);
  }

  // Use Intl.PluralRules to get the category
  const category = pluralRules.select(quantity);
  
  // Ensure the category is one of our supported types
  if (isValidPluralCategory(category)) {
    return category;
  }
  
  // Fallback to 'other' if we get an unexpected category
  return 'other';
}

/**
 * Validates if a string is a valid plural category.
 * 
 * @param category - The category string to validate
 * @returns True if valid, false otherwise
 */
function isValidPluralCategory(category: string): category is PluralCategory {
  return ['zero', 'one', 'two', 'few', 'many', 'other'].includes(category);
}

/**
 * Clears the plural rules cache. Useful for testing or memory management.
 */
export function clearPluralRulesCache(): void {
  pluralRulesCache.clear();
}
