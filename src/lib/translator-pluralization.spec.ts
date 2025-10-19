import { Translator, i18n, pluralized, TranslationRef } from '../index';

describe('Translator Pluralization', () => {
  let translator: Translator;

  beforeEach(() => {
    translator = new Translator();
  });

  describe('define with PluralRef', () => {
    it('should define PluralRef in phrases', () => {
      const userRef = pluralized({ one: 'user', other: 'users' });
      translator.define('en', 'user', userRef);
      
      expect(translator.translate('user', { quantity: 1 })).toBe('user');
      expect(translator.translate('user', { quantity: 5 })).toBe('users');
    });

    it('should define PluralRef in structured keys', () => {
      const messageRef = pluralized({ 
        zero: 'no messages',
        one: 'one message', 
        other: '{count} messages' 
      });
      translator.define('en', 'message.count', messageRef);
      
      expect(translator.translate('message.count', { quantity: 0 })).toBe('{count} messages'); // 0 = other in English
      expect(translator.translate('message.count', { quantity: 1 })).toBe('one message');
      expect(translator.translate('message.count', { quantity: 5 })).toBe('{count} messages');
    });
  });

  describe('translate with quantity', () => {
    beforeEach(() => {
      const userRef = pluralized({ one: 'user', other: 'users' });
      translator.define('en', 'user', userRef);
    });

    it('should use quantity as number', () => {
      expect(translator.translate('user', { quantity: 1 })).toBe('user');
      expect(translator.translate('user', { quantity: 5 })).toBe('users');
    });

    it('should use quantity as string category', () => {
      expect(translator.translate('user', { quantity: 'one' })).toBe('user');
      expect(translator.translate('user', { quantity: 'other' })).toBe('users');
    });

    it('should default to singular when no quantity provided', () => {
      expect(translator.translate('user')).toBe('user');
      expect(translator.translate('user', { locale: 'en' })).toBe('user');
    });

    it('should fallback to other form when specific form missing', () => {
      const partialRef = pluralized({ other: 'users' });
      translator.define('en', 'partial', partialRef);
      
      expect(translator.translate('partial', { quantity: 1 })).toBe('users');
      expect(translator.translate('partial', { quantity: 5 })).toBe('users');
    });
  });

  describe('locale-specific plural rules', () => {
    it('should use correct plural rules for different locales', () => {
      // English: 1 = one, others = other
      const enRef = pluralized({ one: 'user', other: 'users' });
      translator.define('en', 'user', enRef);
      
      // Russian: 1 = one, 2-4 = few, others = many
      const ruRef = pluralized({ one: 'пользователь', few: 'пользователя', many: 'пользователей' });
      translator.define('ru', 'user', ruRef);
      
      expect(translator.translate('user', { locale: 'en', quantity: 1 })).toBe('user');
      expect(translator.translate('user', { locale: 'en', quantity: 5 })).toBe('users');
      
      expect(translator.translate('user', { locale: 'ru', quantity: 1 })).toBe('пользователь');
      expect(translator.translate('user', { locale: 'ru', quantity: 2 })).toBe('пользователя');
      expect(translator.translate('user', { locale: 'ru', quantity: 5 })).toBe('пользователей');
    });
  });

  describe('backward compatibility', () => {
    beforeEach(() => {
      const userRef = pluralized({ one: 'user', other: 'users' });
      translator.define('en', 'user', userRef);
    });

    it('should work with old translate signature', () => {
      expect(translator.translate('user', { locale: 'en' })).toBe('user');
    });

    it('should work with TranslationRef', () => {
      const ref = new TranslationRef('user', 'user');
      expect(translator.translate(ref, { quantity: 5 })).toBe('users');
    });
  });
});
