# @agape/i18n

A universal, type-safe, and hierarchical internationalization (i18n) system with locale and language fallback for Node.js, Angular, and React applications.

## Features

- **Hierarchical Translators**: Create parent-child translator relationships for modular translation management
- **Locale Fallback**: Automatic fallback from specific locales to language codes to root (`es-US` → `es` → `root`)
- **Case-Sensitive Matching**: Exact case matching with intelligent lowercase fallback and case pattern preservation
- **Dual Namespace System**: Separate storage for phrases (flat strings) and structured keys (nested objects)
- **Pluralization Support**: CLDR-compliant plural forms with quantity-based translation resolution
- **Inline Localization**: Per-locale translation definitions for self-contained localized content
- **Type-Safe**: Full TypeScript support with `TranslationRef`, `PluralRef`, and `LocalizedRef` classes for runtime instanceof checks
- **Declarative & Programmatic APIs**: Both tagged template (`t\`...\``) and function-based (`translate()`) interfaces
- **Dynamic Values**: Support for function-based translations that resolve at runtime
- **Nested Resolution**: Recursive resolution of nested pluralized/localized references

## Installation

```bash
npm install @agape/i18n
```

## Quick Start

```typescript
import { i18n, Translator, t } from '@agape/i18n';

// Define translations
i18n.define('en', 'hello', 'Hello');
i18n.define('en', 'page.title', 'Welcome');
i18n.define('es', 'hello', 'Hola');
i18n.define('es', 'page.title', 'Bienvenido');

// Translate strings
console.log(i18n.translate('hello', { locale: 'en' }));        // "Hello"
console.log(i18n.translate('page.title', { locale: 'es' }));   // "Bienvenido"

// Use tagged templates
const ref = t`Email Address`;
console.log(i18n.translate(ref, { locale: 'en' }));            // "Email Address"

// Pluralization
const userRef = pluralized({ one: 'user', other: 'users' });
i18n.define('en', 'user', userRef);
console.log(i18n.translate('user', { quantity: 1 }));  // "user"
console.log(i18n.translate('user', { quantity: 5 }));  // "users"

// Inline localization
const localizedRef = localized({
  en: 'user',
  es: 'usuario',
  fr: 'utilisateur'
});
console.log(i18n.translate(localizedRef, { locale: 'es' }));  // "usuario"
```

## Core Concepts

### Translation Namespaces

The library uses two separate namespaces for different types of translations:

- **Phrases**: Single words or natural phrases (`"hello"`, `"first name"`)
- **Structured Keys**: Dot-separated identifiers (`"page.title"`, `"user.profile.name"`)

```typescript
// These coexist without conflict
i18n.define('en', 'page', 'page');                    // phrase
i18n.define('en', 'page.title', 'Welcome');          // structured key
```

### Case Sensitivity

Translations are case-sensitive with intelligent fallback:

```typescript
i18n.define('en', 'first name', 'first name');       // stored in lowercase

// All these work correctly:
i18n.translate('first name', { locale: 'en' });                  // "first name"
i18n.translate('First Name', { locale: 'en' });                  // "First Name" (preserves case)
i18n.translate('FIRST NAME', { locale: 'en' });                  // "FIRST NAME" (preserves case)
```

### Locale Fallback

Automatic fallback through locale hierarchy:

```typescript
i18n.define('es', 'hello', 'Hola');
i18n.define('root', 'hello', 'Hello');

// Falls back through: es-MX → es → root
i18n.translate('hello', { locale: 'es-MX' });                    // "Hola"
i18n.translate('hello', { locale: 'fr' });                       // "Hello" (from root)
```

### Pluralization

The library supports CLDR-compliant plural forms for quantity-based translations:

```typescript
import { pluralized } from '@agape/i18n';

// Define plural forms
const userRef = pluralized({ 
  one: 'user', 
  other: 'users' 
});

// Define in translator
i18n.define('en', 'user', userRef);

// Translate with quantity
i18n.translate('user', { quantity: 1 });              // "user"
i18n.translate('user', { quantity: 5 });              // "users"

// Use string categories directly
i18n.translate('user', { quantity: 'one' });          // "user"
i18n.translate('user', { quantity: 'other' });       // "users"
```

**Supported CLDR Categories:**
- `zero`: Zero items (e.g., "no users")
- `one`: One item (e.g., "one user") 
- `two`: Two items (e.g., "two users")
- `few`: Few items (e.g., "few users")
- `many`: Many items (e.g., "many users")
- `other`: Default/other quantities (e.g., "users")

**Locale-Specific Plural Rules:**
```typescript
// English: 1 = one, others = other
const enRef = pluralized({ one: 'user', other: 'users' });
i18n.define('en', 'user', enRef);

// Russian: 1 = one, 2-4 = few, others = many  
const ruRef = pluralized({ one: 'пользователь', few: 'пользователя', many: 'пользователей' });
i18n.define('ru', 'user', ruRef);

i18n.translate('user', { locale: 'en', quantity: 1 });  // "user"
i18n.translate('user', { locale: 'ru', quantity: 2 }); // "пользователя"
```

### Inline Localization

Create self-contained localized content that doesn't require global registry:

```typescript
import { localized } from '@agape/i18n';

// Simple localization
const userRef = localized({
  en: 'user',
  es: 'usuario', 
  fr: 'utilisateur'
});

i18n.translate(userRef, { locale: 'es' });            // "usuario"

// Mixed value types
const messageRef = localized({
  en: 'Hello',
  es: () => 'Hola',  // Dynamic function
  fr: pluralized({ one: 'Bonjour', other: 'Salutations' })  // Nested pluralization
});

i18n.translate(messageRef, { locale: 'es' });         // "Hola"
i18n.translate(messageRef, { locale: 'fr', quantity: 1 }); // "Bonjour"
```

**Locale Fallback in LocalizedRef:**
- Falls back from region codes: `es-MX` → `es`
- Falls back to first available locale if requested locale not found
- Never uses global translator registry (self-contained)

## API Reference

### Translator Class

The main translation manager with hierarchical support.

#### Constructor

```typescript
new Translator(parent?: Translator | null)
```

- `parent`: Optional parent translator. If `undefined`, uses global `i18n`. If `null`, creates isolated translator.

#### Methods

##### `define(locale: string, token: string, value: any): void`

Adds a translation for a specific locale and token.

```typescript
// Phrases
translator.define('en', 'hello', 'Hello');

// Structured keys
translator.define('en', 'page.title', 'Welcome');

// Nested objects (replaces entire node)
translator.define('en', 'page.header', { 
  title: 'Welcome', 
  subtitle: 'Subtitle' 
});

// Merging into existing objects
translator.define('en', 'page.header.buttonText', 'Save');

// PluralRef
const userRef = pluralized({ one: 'user', other: 'users' });
translator.define('en', 'user', userRef);

// LocalizedRef
const localizedRef = localized({ en: 'user', es: 'usuario' });
translator.define('en', 'user', localizedRef);
```

##### `load(locale: string, data: Record<string, any>): void`
##### `load(data: Record<string, Record<string, any>>): void`

Bulk load translations for single or multiple locales.

```typescript
// Single locale
i18n.load('en', {
  hello: 'Hello',
  'page.title': 'Welcome',
  page: { header: { title: 'Welcome' } }
});

// Multiple locales
i18n.load({
  en: { hello: 'Hello' },
  es: { hello: 'Hola' },
  fr: { hello: 'Bonjour' }
});
```

##### `translate(token: string | TranslationRef | PluralRef | LocalizedRef, options?: TranslateOptions): string | undefined`

Translates a token to the specified locale.

```typescript
// String tokens
translator.translate('hello', { locale: 'en' });      // "Hello"

// TranslationRef objects
const ref = t`Email Address`;
translator.translate(ref, { locale: 'en' });          // "Email Address"

// PluralRef with quantity
const userRef = pluralized({ one: 'user', other: 'users' });
translator.translate(userRef, { quantity: 5 });       // "users"

// LocalizedRef
const localizedRef = localized({ en: 'user', es: 'usuario' });
translator.translate(localizedRef, { locale: 'es' }); // "usuario"

// Uses current locale if not specified
translator.translate('hello');                        // Uses getLocale()
```

**TranslateOptions Interface:**
```typescript
interface TranslateOptions {
  locale?: string;                                    // Override locale
  quantity?: number | 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';  // For pluralization
}
```

### TranslationRef Class

A class representing a translation reference for tagged templates.

```typescript
class TranslationRef {
  constructor(
    public readonly token: string,
    public readonly source: string
  ) {}
}
```

#### Runtime Type Checking

```typescript
const ref = t`test`;
console.log(ref instanceof TranslationRef);          // true
```

### PluralRef Class

A class representing pluralized translation forms for quantity-based translations.

```typescript
class PluralRef {
  public readonly type = 'plural';
  public readonly forms: Partial<PluralForms>;
  
  constructor(forms: Partial<PluralForms>);
  getForm(category: PluralCategory): string | undefined;
  hasForm(category: PluralCategory): boolean;
}
```

#### Runtime Type Checking

```typescript
const ref = pluralized({ one: 'user', other: 'users' });
console.log(ref instanceof PluralRef);               // true
```

### LocalizedRef Class

A class representing per-locale translation definitions for inline localization.

```typescript
class LocalizedRef {
  public readonly type = 'localized';
  public readonly locales: LocalizedForms;
  
  constructor(locales: LocalizedForms);
  getLocale(locale: string): LocalizedValue | undefined;
  hasLocale(locale: string): boolean;
  getAvailableLocales(): string[];
}
```

#### Runtime Type Checking

```typescript
const ref = localized({ en: 'user', es: 'usuario' });
console.log(ref instanceof LocalizedRef);             // true
```

### Factory Functions

#### `pluralized(forms: Partial<PluralForms>): PluralRef`

Creates a `PluralRef` from plural form definitions.

```typescript
const userRef = pluralized({ one: 'user', other: 'users' });
const messageRef = pluralized({ 
  zero: 'no messages',
  one: 'one message', 
  other: '{count} messages' 
});
```

#### `localized(locales: LocalizedForms): LocalizedRef`

Creates a `LocalizedRef` from locale-to-translation mappings.

```typescript
const userRef = localized({
  en: 'user',
  es: 'usuario',
  fr: 'utilisateur'
});

const pluralizedRef = localized({
  en: pluralized({ one: 'user', other: 'users' }),
  es: pluralized({ one: 'usuario', other: 'usuarios' })
});
```

### Tagged Template Function

#### `t(strings: TemplateStringsArray, ...values: any[]): TranslationRef`

Creates a `TranslationRef` from a template string.

```typescript
const ref1 = t`Email Address`;
const ref2 = t`Hello ${name}`;                       // Supports interpolation
```

### Global Instance

#### `i18n: Translator`

The global root translator instance.

```typescript
import { i18n } from '@agape/i18n';

i18n.define('en', 'hello', 'Hello');
i18n.translate('hello', { locale: 'en' });                       // "Hello"
```

## Advanced Usage

### Hierarchical Translators

Create modular translation hierarchies:

```typescript
import { i18n, Translator } from '@agape/i18n';

// App-level translations
const appTranslator = new Translator(i18n);
appTranslator.define('en', 'common.save', 'Save');
appTranslator.define('en', 'common.cancel', 'Cancel');

// Page-level translations
const pageTranslator = new Translator(appTranslator);
pageTranslator.define('en', 'common.save', 'Save Page');  // Overrides app-level

// Lookup order: page → app → root
pageTranslator.translate('common.save', { locale: 'en' });        // "Save Page"
pageTranslator.translate('common.cancel', { locale: 'en' });     // "Cancel" (from app)
```

### Dynamic Translations

Use functions for dynamic content:

```typescript
i18n.define('en', 'current-time', () => new Date().toLocaleTimeString());
i18n.translate('current-time', { locale: 'en' });                // "2:30:45 PM"
```

### Dynamic Translations

Use functions for dynamic content:

```typescript
i18n.define('en', 'current-time', () => new Date().toLocaleTimeString());
i18n.translate('current-time', { locale: 'en' });                // "2:30:45 PM"
```

### Nested Pluralization and Localization

Combine pluralization and localization for complex scenarios:

```typescript
// Nested: LocalizedRef containing PluralRef
const userRef = localized({
  en: pluralized({ one: 'user', other: 'users' }),
  es: pluralized({ one: 'usuario', other: 'usuarios' }),
  ru: pluralized({ one: 'пользователь', few: 'пользователя', many: 'пользователей' })
});

i18n.translate(userRef, { locale: 'en', quantity: 5 });  // "users"
i18n.translate(userRef, { locale: 'es', quantity: 1 });   // "usuario"
i18n.translate(userRef, { locale: 'ru', quantity: 2 });  // "пользователя"

// Complex nested structures
const messageRef = localized({
  en: {
    welcome: pluralized({ one: 'Welcome, {name}!', other: 'Welcome, {name}s!' }),
    goodbye: 'Goodbye!'
  },
  es: {
    welcome: pluralized({ one: '¡Bienvenido, {name}!', other: '¡Bienvenidos, {name}s!' }),
    goodbye: '¡Adiós!'
  }
});

i18n.translate(messageRef.welcome, { locale: 'es', quantity: 1 });  // "¡Bienvenido, {name}!"
```

### Structured Key Management

```typescript
// Replace entire object
i18n.define('en', 'page.header', { 
  title: 'Welcome',
  subtitle: 'Subtitle' 
});

// Merge additional properties
i18n.define('en', 'page.header.buttonText', 'Save');

// Result:
// {
//   page: {
//     header: {
//       title: 'Welcome',
//       subtitle: 'Subtitle',
//       buttonText: 'Save'
//     }
//   }
// }
```

## Integration Examples

### React Component

```typescript
import React from 'react';
import { i18n, t } from '@agape/i18n';

const MyComponent = () => {
  const title = i18n.translate('page.title', { locale: 'en' });
  const emailLabel = i18n.translate(t`Email Address`, { locale: 'en' });
  
  return (
    <div>
      <h1>{title}</h1>
      <label>{emailLabel}</label>
    </div>
  );
};
```

### Angular Service

```typescript
import { Injectable } from '@angular/core';
import { i18n, Translator } from '@agape/i18n';

@Injectable()
export class TranslationService {
  private translator = new Translator(i18n);
  
  translate(key: string, locale?: string): string {
    return this.translator.translate(key, locale) || key;
  }
}
```

### Node.js Application

```typescript
import { i18n } from '@agape/i18n';

// Load translations from files
const enTranslations = require('./locales/en.json');
const esTranslations = require('./locales/es.json');

i18n.load('en', enTranslations);
i18n.load('es', esTranslations);

// Use in Express route
app.get('/api/hello', (req, res) => {
  const locale = req.headers['accept-language'] || 'en';
  const message = i18n.translate('hello', locale);
  res.json({ message });
});
```

## Dependencies

- `@agape/locale`: For locale detection and normalization

## License

MIT

## Contributing

Contributions are welcome! Please read our contributing guidelines and submit pull requests to our repository.

## Support

For questions, issues, or feature requests, please visit our [GitHub repository](https://github.com/AgapeToolkit/AgapeToolkit).