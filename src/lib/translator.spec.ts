import { Translator, i18n, t, TranslationRef } from '../index';

describe('Translator', () => {
  let translator: Translator;

  beforeEach(() => {
    translator = new Translator();
  });

  describe('constructor', () => {
    it('should create a translator with no parent by default', () => {
      const t = new Translator();
      expect(t).toBeInstanceOf(Translator);
    });

    it('should create a translator with null parent when explicitly passed', () => {
      const t = new Translator(null);
      expect(t).toBeInstanceOf(Translator);
    });

    it('should create a translator with a parent', () => {
      const parent = new Translator();
      const child = new Translator(parent);
      expect(child).toBeInstanceOf(Translator);
    });
  });

  describe('define', () => {
    it('should define a phrase translation', () => {
      translator.define('en', 'hello', 'Hello');
      expect(translator.translate('hello', 'en')).toBe('Hello');
    });

    it('should define a structured key translation', () => {
      translator.define('en', 'page.title', 'Welcome');
      expect(translator.translate('page.title', 'en')).toBe('Welcome');
    });

    it('should define nested object translations', () => {
      translator.define('en', 'page.header', { title: 'Welcome', subtitle: 'Subtitle' });
      expect(translator.translate('page.header.title', 'en')).toBe('Welcome');
      expect(translator.translate('page.header.subtitle', 'en')).toBe('Subtitle');
    });

    it('should merge primitive values into existing objects', () => {
      translator.define('en', 'page.header', { title: 'Welcome' });
      translator.define('en', 'page.header.subtitle', 'Subtitle');
      expect(translator.translate('page.header.title', 'en')).toBe('Welcome');
      expect(translator.translate('page.header.subtitle', 'en')).toBe('Subtitle');
    });

    it('should replace entire object when assigning object to structured key', () => {
      translator.define('en', 'page.header', { title: 'Welcome', subtitle: 'Subtitle' });
      translator.define('en', 'page.header', { title: 'New Title' });
      expect(translator.translate('page.header.title', 'en')).toBe('New Title');
      expect(translator.translate('page.header.subtitle', 'en')).toBeUndefined();
    });
  });

  describe('load', () => {
    it('should load single locale data', () => {
      translator.load('en', {
        hello: 'Hello',
        'page.title': 'Welcome'
      });
      expect(translator.translate('hello', 'en')).toBe('Hello');
      expect(translator.translate('page.title', 'en')).toBe('Welcome');
    });

    it('should load multi-locale data', () => {
      translator.load({
        en: { hello: 'Hello' },
        es: { hello: 'Hola' }
      });
      expect(translator.translate('hello', 'en')).toBe('Hello');
      expect(translator.translate('hello', 'es')).toBe('Hola');
    });

    it('should merge locales when reloaded', () => {
      translator.load('en', { hello: 'Hello' });
      translator.load('en', { goodbye: 'Goodbye' });
      expect(translator.translate('hello', 'en')).toBe('Hello');
      expect(translator.translate('goodbye', 'en')).toBe('Goodbye');
    });
  });

  describe('translate', () => {
    beforeEach(() => {
      translator.define('en', 'hello', 'Hello');
      translator.define('en', 'page.title', 'Welcome');
      translator.define('es', 'hello', 'Hola');
      translator.define('es', 'page.title', 'Bienvenido');
    });

    it('should translate phrases', () => {
      expect(translator.translate('hello', 'en')).toBe('Hello');
      expect(translator.translate('hello', 'es')).toBe('Hola');
    });

    it('should translate structured keys', () => {
      expect(translator.translate('page.title', 'en')).toBe('Welcome');
      expect(translator.translate('page.title', 'es')).toBe('Bienvenido');
    });

    it('should return undefined for missing structured keys', () => {
      expect(translator.translate('page.missing', 'en')).toBeUndefined();
    });

    it('should return token for missing phrases', () => {
      expect(translator.translate('missing', 'en')).toBe('missing');
    });

    it('should work with TranslationRef objects', () => {
      const ref = new TranslationRef('hello', 'hello');
      expect(translator.translate(ref, 'en')).toBe('Hello');
    });

    it('should handle function values', () => {
      translator.define('en', 'dynamic', () => 'Dynamic Value');
      expect(translator.translate('dynamic', 'en')).toBe('Dynamic Value');
    });
  });

  describe('locale fallback', () => {
    beforeEach(() => {
      translator.define('en', 'hello', 'Hello');
      translator.define('es', 'hello', 'Hola');
    });

    it('should fallback to language when specific locale not found', () => {
      translator.define('es', 'hello', 'Hola');
      expect(translator.translate('hello', 'es-MX')).toBe('Hola');
    });

    it('should fallback to root when language not found', () => {
      translator.define('root', 'hello', 'Root Hello');
      expect(translator.translate('hello', 'fr')).toBe('Root Hello');
    });
  });

  describe('case sensitivity', () => {
    beforeEach(() => {
      translator.define('en', 'hello', 'hello');
      translator.define('en', 'first name', 'first name');
    });

    it('should match exact case first', () => {
      expect(translator.translate('hello', 'en')).toBe('hello');
    });

    it('should fallback to lowercase and preserve case pattern', () => {
      expect(translator.translate('HELLO', 'en')).toBe('HELLO');
      expect(translator.translate('Hello', 'en')).toBe('Hello');
    });

    it('should handle multi-word case patterns', () => {
      expect(translator.translate('First Name', 'en')).toBe('First Name');
      expect(translator.translate('FIRST NAME', 'en')).toBe('FIRST NAME');
      expect(translator.translate('first name', 'en')).toBe('first name');
    });
  });

  describe('hierarchical translators', () => {
    let parent: Translator;
    let child: Translator;

    beforeEach(() => {
      parent = new Translator();
      child = new Translator(parent);
      
      parent.define('en', 'common', 'Parent Common');
      parent.define('en', 'parent-only', 'Parent Only');
      child.define('en', 'common', 'Child Common');
      child.define('en', 'child-only', 'Child Only');
    });

    it('should use child translations when available', () => {
      expect(child.translate('common', 'en')).toBe('Child Common');
    });

    it('should fallback to parent when child translation missing', () => {
      expect(child.translate('parent-only', 'en')).toBe('Parent Only');
    });

    it('should not see child translations from parent', () => {
      expect(parent.translate('child-only', 'en')).toBe('child-only');
    });
  });
});

describe('t tagged template', () => {
  it('should create TranslationRef from simple string', () => {
    const ref = t`hello`;
    expect(ref).toBeInstanceOf(TranslationRef);
    expect(ref.token).toBe('hello');
    expect(ref.source).toBe('hello');
  });

  it('should create TranslationRef from multi-word string', () => {
    const ref = t`Email Address`;
    expect(ref).toBeInstanceOf(TranslationRef);
    expect(ref.token).toBe('Email Address');
    expect(ref.source).toBe('Email Address');
  });

  it('should work with interpolated values', () => {
    const name = 'World';
    const ref = t`Hello ${name}`;
    expect(ref).toBeInstanceOf(TranslationRef);
    expect(ref.token).toBe('Hello World');
    expect(ref.source).toBe('Hello World');
  });

  it('should support instanceof checks', () => {
    const ref = t`test`;
    expect(ref instanceof TranslationRef).toBe(true);
    
    // Test that it's not just any object
    const plainObj = { token: 'test', source: 'test' };
    expect(plainObj instanceof TranslationRef).toBe(false);
  });
});

describe('i18n global instance', () => {
  beforeEach(() => {
    // Clear any existing translations
    i18n.load({});
  });

  it('should be a Translator instance', () => {
    expect(i18n).toBeInstanceOf(Translator);
  });

  it('should work with define and translate', () => {
    i18n.define('en', 'test', 'Test Value');
    expect(i18n.translate('test', 'en')).toBe('Test Value');
  });

  it('should work with load', () => {
    i18n.load('en', { test: 'Test Value' });
    expect(i18n.translate('test', 'en')).toBe('Test Value');
  });
});
