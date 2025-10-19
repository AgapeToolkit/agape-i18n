import { PluralCategory, PluralForms } from '../types';
import { resolvePluralCategory } from './plural-rules';

/**
 * Selects the appropriate plural form based on quantity and locale.
 * 
 * @param forms - The plural forms object
 * @param quantity - The quantity (number or category string)
 * @param locale - The locale for plural rules
 * @returns The selected form string, or undefined if not found
 * 
 * @example
 * const forms = { one: 'user', other: 'users' };
 * selectPluralForm(forms, 1, 'en');        // 'user'
 * selectPluralForm(forms, 5, 'en');        // 'users'
 * selectPluralForm(forms, 'one', 'en');    // 'user'
 */
export function selectPluralForm(
  forms: Partial<PluralForms>, 
  quantity: number | PluralCategory, 
  locale: string
): string | undefined {
  let category: PluralCategory;

  if (typeof quantity === 'string') {
    // Quantity is already a category string
    category = quantity;
  } else {
    // Quantity is a number, resolve to category
    category = resolvePluralCategory(quantity, locale);
  }

  // Try to get the form for the resolved category
  const form = forms[category];
  if (form !== undefined) {
    return form;
  }

  // Fallback to 'other' if the specific category is not available
  if (category !== 'other') {
    return forms.other;
  }

  // If 'other' is also not available, return undefined
  return undefined;
}

/**
 * Validates if a string is a valid plural category.
 * 
 * @param category - The category string to validate
 * @returns True if valid, false otherwise
 */
export function isValidPluralCategory(category: string): category is PluralCategory {
  return ['zero', 'one', 'two', 'few', 'many', 'other'].includes(category);
}
