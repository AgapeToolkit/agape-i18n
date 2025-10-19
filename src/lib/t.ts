import { TranslationRef } from './translation-ref';

/**
 * Tagged template function for creating translation references.
 * Creates a TranslationRef object that can be used with Translator.translate().
 * 
 * @param strings - Template string array
 * @param values - Interpolated values
 * @returns TranslationRef object
 * 
 * @example
 * const ref = t`Email Address`;
 * // Returns: TranslationRef { token: 'Email Address', source: 'Email Address' }
 */
export function t(strings: TemplateStringsArray, ...values: any[]): TranslationRef {
  let token = '';
  for (let i = 0; i < strings.length; i++) {
    token += strings[i];
    if (i < values.length) {
      token += values[i];
    }
  }
  return new TranslationRef(token, token);
}
