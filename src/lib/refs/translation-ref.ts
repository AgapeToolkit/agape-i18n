/**
 * Reference to a translation token for use with tagged templates.
 */
export class TranslationRef {
  constructor(
    public readonly token: string,
    public readonly source: string
  ) {}
}
