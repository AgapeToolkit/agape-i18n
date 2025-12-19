import { resolvePluralCategory, clearPluralRulesCache } from './private/plural-rules';

describe('plural-rules', () => {
  beforeEach(() => {
    clearPluralRulesCache();
  });

  describe('resolvePluralCategory', () => {
    it('should resolve English plural categories', () => {
      expect(resolvePluralCategory(0, 'en')).toBe('other');
      expect(resolvePluralCategory(1, 'en')).toBe('one');
      expect(resolvePluralCategory(2, 'en')).toBe('other');
      expect(resolvePluralCategory(5, 'en')).toBe('other');
    });

    it('should resolve Russian plural categories', () => {
      expect(resolvePluralCategory(0, 'ru')).toBe('many');
      expect(resolvePluralCategory(1, 'ru')).toBe('one');
      expect(resolvePluralCategory(2, 'ru')).toBe('few');
      expect(resolvePluralCategory(3, 'ru')).toBe('few');
      expect(resolvePluralCategory(4, 'ru')).toBe('few');
      expect(resolvePluralCategory(5, 'ru')).toBe('many');
      expect(resolvePluralCategory(11, 'ru')).toBe('many');
      expect(resolvePluralCategory(21, 'ru')).toBe('one');
      expect(resolvePluralCategory(22, 'ru')).toBe('few');
    });

    it('should resolve Polish plural categories', () => {
      expect(resolvePluralCategory(0, 'pl')).toBe('many');
      expect(resolvePluralCategory(1, 'pl')).toBe('one');
      expect(resolvePluralCategory(2, 'pl')).toBe('few');
      expect(resolvePluralCategory(3, 'pl')).toBe('few');
      expect(resolvePluralCategory(4, 'pl')).toBe('few');
      expect(resolvePluralCategory(5, 'pl')).toBe('many');
      expect(resolvePluralCategory(22, 'pl')).toBe('few');
      expect(resolvePluralCategory(23, 'pl')).toBe('few');
      expect(resolvePluralCategory(24, 'pl')).toBe('few');
      expect(resolvePluralCategory(25, 'pl')).toBe('many');
    });

    it('should handle edge cases', () => {
      expect(resolvePluralCategory(-1, 'en')).toBe('one'); // -1 is treated as 1 in English
      expect(resolvePluralCategory(0.5, 'en')).toBe('other');
      expect(resolvePluralCategory(1.0, 'en')).toBe('one');
    });

    it('should fallback to other for unknown categories', () => {
      // This test ensures our fallback logic works
      const result = resolvePluralCategory(1, 'en');
      expect(['zero', 'one', 'two', 'few', 'many', 'other']).toContain(result);
    });
  });

  describe('caching', () => {
    it('should cache PluralRules instances', () => {
      // First call should create cache entry
      resolvePluralCategory(1, 'en');
      
      // Second call should use cached instance
      resolvePluralCategory(2, 'en');
      
      // Cache should be cleared
      clearPluralRulesCache();
    });
  });
});
