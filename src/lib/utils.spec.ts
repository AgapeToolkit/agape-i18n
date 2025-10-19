import { detectCasePattern, applyCasePattern } from './private/case-utils';
import { isStructuredKey, getNestedValue, setNestedValue } from './private/key-utils';
import { getLocaleChain, normalizeLocale } from './private/locale-utils';

describe('case-utils', () => {
  describe('detectCasePattern', () => {
    it('should detect lowercase', () => {
      expect(detectCasePattern('hello')).toBe('lowercase');
      expect(detectCasePattern('first name')).toBe('lowercase');
    });

    it('should detect uppercase', () => {
      expect(detectCasePattern('HELLO')).toBe('uppercase');
      expect(detectCasePattern('FIRST NAME')).toBe('uppercase');
    });

    it('should detect titlecase', () => {
      expect(detectCasePattern('Hello')).toBe('titlecase');
      expect(detectCasePattern('First Name')).toBe('titlecase');
    });

    it('should detect mixed case', () => {
      expect(detectCasePattern('hELLo')).toBe('mixed');
      expect(detectCasePattern('fIrSt NaMe')).toBe('mixed');
    });
  });

  describe('applyCasePattern', () => {
    it('should apply lowercase pattern', () => {
      expect(applyCasePattern('HELLO', 'lowercase')).toBe('hello');
      expect(applyCasePattern('First Name', 'lowercase')).toBe('first name');
    });

    it('should apply uppercase pattern', () => {
      expect(applyCasePattern('hello', 'uppercase')).toBe('HELLO');
      expect(applyCasePattern('First Name', 'uppercase')).toBe('FIRST NAME');
    });

    it('should apply titlecase pattern', () => {
      expect(applyCasePattern('hello', 'titlecase')).toBe('Hello');
      expect(applyCasePattern('FIRST NAME', 'titlecase')).toBe('First Name');
    });

    it('should preserve mixed case', () => {
      expect(applyCasePattern('hELLo', 'mixed')).toBe('hELLo');
    });
  });
});

describe('key-utils', () => {
  describe('isStructuredKey', () => {
    it('should identify structured keys', () => {
      expect(isStructuredKey('page.title')).toBe(true);
      expect(isStructuredKey('user.profile.name')).toBe(true);
      expect(isStructuredKey('a.b')).toBe(true);
      expect(isStructuredKey('page_header')).toBe(false);
    });

    it('should reject phrases', () => {
      expect(isStructuredKey('hello')).toBe(false);
      expect(isStructuredKey('page title')).toBe(false);
      expect(isStructuredKey('page.title.')).toBe(false);
      expect(isStructuredKey('.page.title')).toBe(false);
      expect(isStructuredKey('page..title')).toBe(false);
    });
  });

  describe('getNestedValue', () => {
    const obj = {
      page: {
        header: {
          title: 'Welcome',
          subtitle: 'Subtitle'
        }
      }
    };

    it('should get nested values', () => {
      expect(getNestedValue(obj, 'page.header.title')).toBe('Welcome');
      expect(getNestedValue(obj, 'page.header.subtitle')).toBe('Subtitle');
    });

    it('should return undefined for missing paths', () => {
      expect(getNestedValue(obj, 'page.missing')).toBeUndefined();
      expect(getNestedValue(obj, 'missing.title')).toBeUndefined();
    });

    it('should return undefined for non-objects', () => {
      expect(getNestedValue(null as any, 'page.title')).toBeUndefined();
      expect(getNestedValue('string' as any, 'page.title')).toBeUndefined();
    });
  });

  describe('setNestedValue', () => {
    it('should set nested values with merge', () => {
      const obj: any = { page: { header: { title: 'Welcome' } } };
      setNestedValue(obj, 'page.header.subtitle', 'Subtitle', true);
      
      expect(obj.page.header.title).toBe('Welcome');
      expect(obj.page.header.subtitle).toBe('Subtitle');
    });

    it('should replace entire node when merge is false', () => {
      const obj: any = { page: { header: { title: 'Welcome', subtitle: 'Subtitle' } } };
      setNestedValue(obj, 'page.header', { title: 'New Title' }, false);
      
      expect(obj.page.header.title).toBe('New Title');
      expect(obj.page.header.subtitle).toBeUndefined();
    });

    it('should create missing intermediate objects', () => {
      const obj: any = {};
      setNestedValue(obj, 'page.header.title', 'Welcome', true);
      
      expect(obj.page.header.title).toBe('Welcome');
    });
  });
});

describe('locale-utils', () => {
  describe('getLocaleChain', () => {
    it('should create locale chain for full locale', () => {
      expect(getLocaleChain('es-US')).toEqual(['es-US', 'es', 'root']);
    });

    it('should create locale chain for language only', () => {
      expect(getLocaleChain('es')).toEqual(['es', 'root']);
    });

    it('should always end with root', () => {
      expect(getLocaleChain('en')).toEqual(['en', 'root']);
      expect(getLocaleChain('fr-FR')).toEqual(['fr-FR', 'fr', 'root']);
    });
  });

  describe('normalizeLocale', () => {
    it('should return provided locale', () => {
      expect(normalizeLocale('es-US')).toBe('es-US');
    });

    it('should fallback to current locale when undefined', () => {
      // This will use the system locale or previously set locale
      const result = normalizeLocale();
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
