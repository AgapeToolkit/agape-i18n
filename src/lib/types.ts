/**
 * Case pattern types for preserving capitalization in translations.
 */
export type CasePattern = 'lowercase' | 'titlecase' | 'uppercase' | 'mixed';

/**
 * Internal data structure for storing translations per locale.
 */
export interface LocaleData {
  phrases: Map<string, string | (() => string)>;
  keys: Record<string, unknown>;
}
