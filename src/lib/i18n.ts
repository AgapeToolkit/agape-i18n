import { Translator } from './translator';

/**
 * Global root translator instance.
 * This is the default parent for all new Translator instances.
 */
export const i18n = new Translator(null);
