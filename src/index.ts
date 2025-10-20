// Core types
export { TranslationRef } from './lib/translation-ref';
export { PluralRef } from './lib/plural-ref';
export { LocalizedRef } from './lib/localized-ref';
// export type { CasePattern } from './lib/types';

// Main translator class
export { Translator } from './lib/translator';

// Global translator instance
export * from './lib/i18n';

// Tagged template function
export { t } from './lib/t';

// Factory functions
export { pluralized } from './lib/pluralized';
export { localized } from './lib/localized';
