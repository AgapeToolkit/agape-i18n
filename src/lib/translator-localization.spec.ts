import { Translator, i18n, localized, pluralized } from '../index';

describe('Translator Localization', () => {
  let translator: Translator;

  beforeEach(() => {
    translator = new Translator();
  });

  describe('translate LocalizedRef', () => {
    it('should translate LocalizedRef with string values', () => {
      const userRef = localized({
        en: 'user',
        es: 'usuario',
        fr: 'utilisateur'
      });
      
      expect(translator.translate(userRef, { locale: 'en' })).toBe('user');
      expect(translator.translate(userRef, { locale: 'es' })).toBe('usuario');
      expect(translator.translate(userRef, { locale: 'fr' })).toBe('utilisateur');
    });

    it('should translate LocalizedRef with function values', () => {
      const userRef = localized({
        en: 'user',
        es: () => 'usuario',
        fr: () => 'utilisateur'
      });
      
      expect(translator.translate(userRef, { locale: 'en' })).toBe('user');
      expect(translator.translate(userRef, { locale: 'es' })).toBe('usuario');
      expect(translator.translate(userRef, { locale: 'fr' })).toBe('utilisateur');
    });

    it('should translate LocalizedRef with PluralRef values', () => {
      const userRef = localized({
        en: pluralized({ one: 'user', other: 'users' }),
        es: pluralized({ one: 'usuario', other: 'usuarios' })
      });
      
      expect(translator.translate(userRef, { locale: 'en', quantity: 1 })).toBe('user');
      expect(translator.translate(userRef, { locale: 'en', quantity: 5 })).toBe('users');
      expect(translator.translate(userRef, { locale: 'es', quantity: 1 })).toBe('usuario');
      expect(translator.translate(userRef, { locale: 'es', quantity: 5 })).toBe('usuarios');
    });
  });

  describe('locale fallback in LocalizedRef', () => {
    it('should fallback from region to base locale', () => {
      const userRef = localized({
        en: 'user',
        es: 'usuario'
      });
      
      expect(translator.translate(userRef, { locale: 'es-MX' })).toBe('usuario');
      expect(translator.translate(userRef, { locale: 'es-ES' })).toBe('usuario');
    });

    it('should fallback to first available locale', () => {
      const userRef = localized({
        en: 'user',
        es: 'usuario'
      });
      
      expect(translator.translate(userRef, { locale: 'fr' })).toBe('user');
    });

    it('should return undefined if no locales available', () => {
      const emptyRef = localized({});
      
      expect(translator.translate(emptyRef, { locale: 'en' })).toBeUndefined();
    });
  });

  describe('LocalizedRef isolation', () => {
    it('should not use translator registry for LocalizedRef', () => {
      // Define something in the translator registry
      translator.define('en', 'user', 'registry-user');
      
      // Create LocalizedRef with different value
      const userRef = localized({
        en: 'localized-user'
      });
      
      // Should use LocalizedRef value, not registry value
      expect(translator.translate(userRef, { locale: 'en' })).toBe('localized-user');
    });

    it('should not fallback to parent translator for LocalizedRef', () => {
      const parent = new Translator();
      const child = new Translator(parent);
      
      // Define in parent
      parent.define('en', 'user', 'parent-user');
      
      // Create LocalizedRef in child
      const userRef = localized({
        en: 'localized-user'
      });
      
      // Should use LocalizedRef value, not parent value
      expect(child.translate(userRef, { locale: 'en' })).toBe('localized-user');
    });
  });

  describe('nested resolution', () => {
    it('should resolve nested PluralRef in LocalizedRef', () => {
      const userRef = localized({
        en: pluralized({ one: 'user', other: 'users' }),
        es: pluralized({ one: 'usuario', other: 'usuarios' })
      });
      
      expect(translator.translate(userRef, { locale: 'en', quantity: 1 })).toBe('user');
      expect(translator.translate(userRef, { locale: 'en', quantity: 5 })).toBe('users');
      expect(translator.translate(userRef, { locale: 'es', quantity: 1 })).toBe('usuario');
      expect(translator.translate(userRef, { locale: 'es', quantity: 5 })).toBe('usuarios');
    });
  });

  describe('define with LocalizedRef', () => {
    it('should define LocalizedRef in phrases', () => {
      const userRef = localized({
        en: 'user',
        es: 'usuario'
      });
      
      // Define in both locales to test LocalizedRef resolution
      translator.define('en', 'user', userRef);
      translator.define('es', 'user', userRef);
      
      // When translating the token, it should use the LocalizedRef
      expect(translator.translate('user', { locale: 'en' })).toBe('user');
      expect(translator.translate('user', { locale: 'es' })).toBe('usuario');
    });
  });
});
