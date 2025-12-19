/* eslint-disable @typescript-eslint/no-explicit-any */
import { PluralRef } from './plural-ref';

/**
 * CLDR plural categories for quantity-based translations.
 */
export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';

/**
 * Object containing plural forms for different categories.
 */
export interface PluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other?: string;
}

/**
 * Options for the translate() method.
 */
export interface TranslateOptions {
  locale?: string;
  quantity?: number | PluralCategory;
}

/**
 * Case pattern types for preserving capitalization in translations.
 */
export type CasePattern = 'lowercase' | 'titlecase' | 'uppercase' | 'mixed';

/**
 * Internal data structure for storing translations per locale.
 * Note: PluralRef will be imported where needed to avoid circular dependencies.
 */
export interface LocaleData {
  phrases: Map<string, string | (() => string) | any>; // any to avoid circular import
  keys: Record<string, unknown>;
}

export type TranslationFunc = (vars?: Record<string, any>) => string
export type TranslationValue = string | PluralRef | TranslationFunc;
