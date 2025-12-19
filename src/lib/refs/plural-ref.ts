import { PluralCategory, PluralForms } from './types';

/**
 * Reference to pluralized translation forms for quantity-based translations.
 */
export class PluralRef {
  public readonly type = 'plural' as const;
  public readonly forms: Partial<PluralForms>;

  constructor(forms: Partial<PluralForms>) {
    this.forms = { ...forms };
  }

  /**
   * Gets a specific plural form.
   */
  getForm(category: PluralCategory): string | undefined {
    return this.forms[category];
  }

  /**
   * Checks if a specific plural form exists.
   */
  hasForm(category: PluralCategory): boolean {
    return category in this.forms;
  }
}
