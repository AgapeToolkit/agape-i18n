import { LocalizedRef } from './localized-ref';
import { LocalizedForms } from './localized-ref';

/**
 * Factory function for creating localized translation references.
 * 
 * @param locales - Record of locale codes to their translations
 * @returns A new LocalizedRef instance
 * 
 * @example
 * const userRef = localized({
 *   en: 'user',
 *   es: 'usuario',
 *   fr: 'utilisateur'
 * });
 * 
 * const pluralizedRef = localized({
 *   en: pluralized({ one: 'user', other: 'users' }),
 *   es: pluralized({ one: 'usuario', other: 'usuarios' })
 * });
 */
export function localized(locales: LocalizedForms): LocalizedRef {
  return new LocalizedRef(locales);
}
