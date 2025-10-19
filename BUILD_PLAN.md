# 🕊️ Build Plan: `@agape/i18n`

**Purpose:**  
Provide a universal, declarative, and hierarchical translation system for Agape applications and libraries, featuring type-safe translation definitions, dynamic locale fallback, and developer-friendly helpers for both runtime and metadata use.

---

## 🧩 1. Core Goals

* Provide a **simple, extensible** i18n system for Node, Angular, and React.
* Support **hierarchical translators** with parent-child relationships.
* Allow **locale fallback** (`es-US` → `es` → `root`).
* Distinguish **phrases** (flat strings) from **structured keys** (nested paths).
* Provide `.define()` and `.load()` for translation registration (no separate `.ingest()`).
* Offer both declarative (`t\`...\``) and programmatic (`translate()`) APIs.
* Maintain predictable fallback and overwrite semantics.

---

## 🧱 2. Core Classes

### **Translator**

Responsible for managing translations, locale resolution, and inheritance.

#### **Constructor**
```ts
constructor(parent?: Translator | null)
```

* `parent` — optional parent translator.
  * If omitted → uses global root translator (`i18n`).
  * If `null` → isolated translator (no parent).

#### **Internal Structure**
```ts
interface LocaleData {
  phrases: Record<string, string | (() => string)>;
  keys: Record<string, any>; // Nested tree of structured translations
}

private map: Map<string, LocaleData>;
private parent?: Translator | null;
```

---

## 🧩 3. Data Model & Separation Rules

### Two Independent Namespaces per Locale

| Namespace   | Stores                                        | Example                              |
| ----------- | --------------------------------------------- | ------------------------------------ |
| **phrases** | Single words or natural phrases               | `boyfriend → novio`, `page → página` |
| **keys**    | Structured tokens (dot-separated identifiers) | `page.header.title → Encabezado`     |

These namespaces are **completely separate**, allowing:

```ts
i18n.define('es', 'page', 'página');
i18n.define('es', 'page.header.title', 'Encabezado');
```

Both are valid and coexist.

---

## ⚙️ 4. `.define()` Behavior

### Signature

```ts
define(locale: string, token: string, value: any): void
```

### Logic

| Case                                                     | Behavior                           | Affects   |
| -------------------------------------------------------- | ---------------------------------- | --------- |
| Phrase (`token` not structured, `value` string/function) | Assign to `phrases[token]`         | `phrases` |
| Structured key (`token` dotted) with object value        | Replace target node                | `keys`    |
| Structured key (`token` dotted) with primitive value     | Merge at depth (preserve siblings) | `keys`    |

### Example

```ts
translator.define('es', 'page', 'página'); // phrase
translator.define('es', 'page.header', { headerText: 'Encabezado', subText: 'Subtexto' }); // replaces node
translator.define('es', 'page.header.buttonText', 'Guardar'); // merges
```

### Internal Rules

```ts
// Replace entire object if assigning an object directly to a path
define('page.header', { buttonText: '...' });
// Merge shallowly if assigning a primitive deeper down
define('page.header.buttonText', '...');
```

---

## 🧱 5. `.load()` — Translation Loader (Overloaded)

### Signatures

```ts
// Single-locale form
load(locale: string, data: Record<string, any>): void;

// Multi-locale form
load(data: Record<string, Record<string, any>>): void;
```

### Behavior

- When called with **two arguments**:
  - Loads translations for a **single locale**.
  - Calls `.define()` for each key in the given locale’s dictionary.
- When called with **one argument**:
  - Treats the argument as a **multi-locale map**.
  - Iterates through its entries and loads each locale recursively.
  - **Locales are merged** if already defined.
  - **Dictionary keys/tokens are overwritten** when redefined.

### Implementation Notes

- Internal detection uses:
  ```ts
  if (typeof arguments[0] === 'string' && arguments.length === 2)
    // single locale
  else
    // multi-locale
  ```
- The logic of `.define()` and merge/replace rules remain identical across both forms.

### Example

```ts
// Single locale
i18n.load('es', {
  months: { '01': 'Enero', '02': 'Febrero' },
  page: { header: { title: 'Encabezado' } },
});

// Multiple locales
i18n.load({
  en: { greeting: { morning: 'Good morning' } },
  es: { greeting: { morning: 'Buenos días' } },
});
```

### ✅ The Verid™

| Concern | Decision |
|----------|-----------|
| Should there be a separate `.ingest()`? | ❌ No — merged into `.load()` |
| `.load()` call signatures | ✅ Overloaded: `(locale, data)` and `(data)` |
| Behavior difference | ✅ Auto-detects based on argument count/type |
| Locale merging | ✅ Locales are merged when reloaded |
| Dictionary overwrites | ✅ Keys/tokens are overwritten when redefined |

---

## 🧩 6. Lookup & Translation Logic

### `.translate(token: string | TranslationRef, locale?: string): string | undefined`

#### Steps:
1. Normalize locale → `locale ?? getLocale()` (import getLocale() from @agape/locale)
2. Lookup order: `locale` → language → root)
3. For each locale tier:
  - Check `phrases` for exact match (case-sensitive)
  - Check `phrases` again with lowercase version (if not found)
  - If lowercase match found, apply case preservation rules (see below)
  - Check `keys` by walking the path (`a.b.c`)
  - If not found, recurse into parent translator chain
4. If still missing:
  - If **structured key**, return `undefined`
  - If **phrase**, return the token text

#### **Structured Key Detection**
A structured key is defined as a continuous dot-separated identifier chain **without spaces**:
```regex
/^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/
```
Any string not matching this is treated as a phrase (even if it contains punctuation or sentences).

---

## 🧩 7. Nested Object Storage

Dotted tokens correspond to deep object paths in `keys`:
```ts
{
  page: {
    header: {
      title: 'Encabezado',
      subText: 'Subtexto'
    }
  }
}
```

Both of these definitions are equivalent:
```ts
define('es', 'page.header', { title: 'Encabezado' });
define('es', 'page.header.title', 'Encabezado');
```

Objects assigned to a path **replace** that node.  
Primitives assigned deeper down **merge** at that depth.

---

## 🧩 8. Hierarchical Translator Chain

```
root (i18n)
  ↳ appTranslator
      ↳ pageTranslator
```

When translating, traversal follows:
```
locale → language → root
within each: self → parent → ancestor
```

Total lookup sequence for `pageTranslator.translate('token', 'es-US')`:
```
page(es-US) → app(es-US) → root(es-US)
page(es) → app(es) → root(es)
page(root) → app(root) → root(root)
```

---

## 🧩 9. Tagged Template Function

### **t``**
Creates declarative translation references.
```ts
@Label(t`Email Address`)
@Field
email: string;
```
Returns:
```ts
{ token: 'Email Address', source: 'Email Address' }
```
The translator can later resolve it using `.translate(ref)`.

---

## 🧩 10. Capitalization and Case Sensitivity Rules

### Core Principle
Translations are **case-sensitive**, but fallback lookup allows matching lowercase versions if an exact match is not found.

### Lookup Order
1. Search for **exact case** match of the phrase.
2. If not found, search for **lowercase** version of the phrase.
3. If lowercase match found, apply **case pattern** from source to the translated result.
4. If still not found, return the original source phrase.

### Case Pattern Application
| Source Case | Example Input | Result Example |
|--------------|----------------|----------------|
| **All lowercase** | `boyfriend` | → `novio` |
| **Title case** | `Boyfriend` | → `Novio` |
| **All uppercase** | `BOYFRIEND` | → `NOVIO` |
| **Irregular/mixed** | `fIrSt NaMe` | → `nombre` |

### Example Multi-word Case Handling
| Source | Stored Translation | Output |
|---------|--------------------|---------|
| `"First Name"` | `{ "first name": "nombre" }` | `"Nombre"` |
| `"FIRST NAME"` | `{ "first name": "nombre" }` | `"NOMBRE"` |
| `"first name"` | `{ "first name": "nombre" }` | `"nombre"` |
| `"First Name"` | `{ "First Name": "Nombre Propia" }` | `"Nombre Propia"` |

### Behavior Summary
- Stored keys remain **exactly as defined**.
- Lowercase fallback is only used if an exact match fails.
- Output respects the **capitalization pattern** of the input source.
- Case rules apply only to **phrases**, not structured tokens.

---

## 🧠 11. Folder Structure

```
libs/i18n/
├── src/
│   ├── index.ts
│   ├── lib/
│   │   ├── translator.ts
│   │   ├── t.ts
├── README.md
└── package.json
```

---

## 🧠 12. Example Usage

```ts
import { i18n, Translator, t } from '@agape/i18n';

i18n.define('es', 'boyfriend', 'novio');
i18n.define('es', 'page.header.title', 'Encabezado');
i18n.define('es', 'page.header.buttonText', 'Guardar');

i18n.load('es', {
  months: { '01': 'Enero', '02': 'Febrero' },
  page: { header: { title: 'Encabezado' } },
});

i18n.load({
  en: { greeting: { morning: 'Good morning' } },
  es: { greeting: { morning: 'Buenos días' } },
});

const app = new Translator(i18n);
const page = new Translator(app);

page.translate('page.header.title', 'es'); // → 'Encabezado'
page.translate('boyfriend', 'es');          // → 'novio'
```

---

## ✅ 13. The Verid™

| Concern | Decision |
|----------|-----------|
| Phrases vs structured keys | Stored separately in `phrases` and `keys` |
| Defining nested objects | Replaces target node |
| Defining deeper keys | Merges at that level |
| Locale fallback | `es-US → es → root` |
| Hierarchical fallback | child → parent → root |
| Missing phrase | Returns input text |
| Missing structured key | Returns `undefined` |
| Bulk imports | `.load()` now handles all cases |
| Locale merging | ✅ Locales are merged when reloaded |
| Dictionary overwrites | ✅ Keys/tokens are overwritten when redefined |
| Casing rules | Exact match → lowercase fallback → apply case pattern |

