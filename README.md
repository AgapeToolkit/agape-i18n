# @agape/i18n

A universal, type-safe, and hierarchical internationalization (i18n) system with locale and language fallback for Node.js, Angular, and React applications.

## Features

- **Hierarchical Translators**: Create parent-child translator relationships for modular translation management
- **Locale Fallback**: Automatic fallback from specific locales to language codes to root (`es-US` → `es` → `root`)
- **Case-Sensitive Matching**: Exact case matching with intelligent lowercase fallback and case pattern preservation
- **Dual Namespace System**: Separate storage for phrases (flat strings) and structured keys (nested objects)
- **Type-Safe**: Full TypeScript support with `TranslationRef` class for runtime instanceof checks
- **Declarative & Programmatic APIs**: Both tagged template (`t\`...\``) and function-based (`translate()`) interfaces
- **Dynamic Values**: Support for function-based translations that resolve at runtime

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
console.log(i18n.translate('hello', 'en'));        // "Hello"
console.log(i18n.translate('page.title', 'es'));   // "Bienvenido"

// Use tagged templates
const ref = t`Email Address`;
console.log(i18n.translate(ref, 'en'));            // "Email Address"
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
i18n.translate('first name', 'en');                  // "first name"
i18n.translate('First Name', 'en');                  // "First Name" (preserves case)
i18n.translate('FIRST NAME', 'en');                  // "FIRST NAME" (preserves case)
```

### Locale Fallback

Automatic fallback through locale hierarchy:

```typescript
i18n.define('es', 'hello', 'Hola');
i18n.define('root', 'hello', 'Hello');

// Falls back through: es-MX → es → root
i18n.translate('hello', 'es-MX');                    // "Hola"
i18n.translate('hello', 'fr');                       // "Hello" (from root)
```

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

##### `translate(token: string | TranslationRef, locale?: string): string | undefined`

Translates a token to the specified locale.

```typescript
// String tokens
translator.translate('hello', 'en');                 // "Hello"

// TranslationRef objects
const ref = t`Email Address`;
translator.translate(ref, 'en');                     // "Email Address"

// Uses current locale if not specified
translator.translate('hello');                       // Uses getLocale()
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
i18n.translate('hello', 'en');                       // "Hello"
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
pageTranslator.translate('common.save', 'en');        // "Save Page"
pageTranslator.translate('common.cancel', 'en');     // "Cancel" (from app)
```

### Dynamic Translations

Use functions for dynamic content:

```typescript
i18n.define('en', 'current-time', () => new Date().toLocaleTimeString());
i18n.translate('current-time', 'en');                // "2:30:45 PM"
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
  const title = i18n.translate('page.title', 'en');
  const emailLabel = i18n.translate(t`Email Address`, 'en');
  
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