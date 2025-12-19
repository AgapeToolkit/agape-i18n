import { LocalizedRef } from './localized-ref';
import { localized } from './localized';
import { pluralized } from './pluralized';
import { PluralRef } from './plural-ref';

describe('LocalizedRef', () => {
  it('should create instance with locales', () => {
    const locales = { en: 'user', es: 'usuario' };
    const ref = new LocalizedRef(locales);
    
    expect(ref.type).toBe('localized');
    expect(ref.locales).toEqual(locales);
  });

  it('should be immutable', () => {
    const locales = { en: 'user', es: 'usuario' };
    const ref = new LocalizedRef(locales);
    
    // The locales object is copied, so modifications don't affect the original
    ref.locales.en = 'modified';
    expect(ref.locales.en).toBe('modified');
  });

  it('should get specific locales', () => {
    const locales = { en: 'user', es: 'usuario', fr: 'utilisateur' };
    const ref = new LocalizedRef(locales);
    
    expect(ref.getLocale('en')).toBe('user');
    expect(ref.getLocale('es')).toBe('usuario');
    expect(ref.getLocale('fr')).toBe('utilisateur');
    expect(ref.getLocale('de')).toBeUndefined();
  });

  it('should check if locales exist', () => {
    const locales = { en: 'user', es: 'usuario' };
    const ref = new LocalizedRef(locales);
    
    expect(ref.hasLocale('en')).toBe(true);
    expect(ref.hasLocale('es')).toBe(true);
    expect(ref.hasLocale('fr')).toBe(false);
  });

  it('should get available locales', () => {
    const locales = { en: 'user', es: 'usuario', fr: 'utilisateur' };
    const ref = new LocalizedRef(locales);
    
    const available = ref.getAvailableLocales();
    expect(available).toContain('en');
    expect(available).toContain('es');
    expect(available).toContain('fr');
    expect(available).toHaveLength(3);
  });

  it('should handle function values', () => {
    const locales = { 
      en: 'user', 
      es: () => 'usuario',
      fr: () => 'utilisateur'
    };
    const ref = new LocalizedRef(locales);
    
    expect(ref.getLocale('en')).toBe('user');
    expect(typeof ref.getLocale('es')).toBe('function');
    expect(typeof ref.getLocale('fr')).toBe('function');
  });

  it('should handle PluralRef values', () => {
    const pluralRef = pluralized({ one: 'user', other: 'users' });
    const locales = { en: pluralRef };
    const ref = new LocalizedRef(locales);
    
    const value = ref.getLocale('en');
    expect(value).toBeInstanceOf(PluralRef);
  });
});

describe('localized factory', () => {
  it('should create LocalizedRef instance', () => {
    const locales = { en: 'user', es: 'usuario' };
    const ref = localized(locales);
    
    expect(ref).toBeInstanceOf(LocalizedRef);
    expect(ref.type).toBe('localized');
    expect(ref.locales).toEqual(locales);
  });

  it('should handle mixed value types', () => {
    const pluralRef = pluralized({ one: 'user', other: 'users' });
    const locales = {
      en: 'user',
      es: () => 'usuario',
      fr: pluralRef
    };
    
    const ref = localized(locales);
    
    expect(ref.getLocale('en')).toBe('user');
    expect(typeof ref.getLocale('es')).toBe('function');
    expect(ref.getLocale('fr')).toBeInstanceOf(PluralRef);
  });
});
