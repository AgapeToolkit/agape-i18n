// Core types
export { TranslationRef } from './lib/translation-ref';
export { PluralRef } from './lib/plural-ref';
export { LocalizedRef } from './lib/localized-ref';
// export type { CasePattern } from './lib/types';

// Main translator class
export { Translator } from './lib/translator';

// Global translator instance
export { i18n } from './lib/i18n';

// Tagged template function
export { t } from './lib/t';

// Factory functions
export { pluralized } from './lib/pluralized';
export { localized } from './lib/localized';

// Utility functions (for advanced usage)
// export { detectCasePattern, applyCasePattern } from './lib/case-utils';
// export { isStructuredKey, getNestedValue, setNestedValue } from './lib/key-utils';
// export { getLocaleChain, normalizeLocale } from './lib/locale-utils';
