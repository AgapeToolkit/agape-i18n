import { PluralRef } from './plural-ref';
import { PluralForms } from './types';

/**
 * Factory function for creating pluralized translation references.
 * 
 * @param forms - Object containing plural form definitions
 * @returns A new PluralRef instance
 * 
 * @example
 * const userRef = pluralized({ one: 'user', other: 'users' });
 * const messageRef = pluralized({ 
 *   zero: 'no messages',
 *   one: 'one message', 
 *   other: '{count} messages' 
 * });
 */
export function pluralized(forms: Partial<PluralForms>): PluralRef {
  return new PluralRef(forms);
}
