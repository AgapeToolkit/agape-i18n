# 🧩 Build Plan: Pluralization and Localization Support in `@agape/i18n`

## 🏗️ Objective
Extend the i18n system with **pluralization** and **localization** support by introducing:
- A new `pluralized()` factory and `PluralRef` class for quantity-based translations.
- A new `localized()` factory and `LocalizedRef` class for per-locale, inline translations.
- A refactored `translate()` method that accepts an `options` argument and correctly resolves `PluralRef` and `LocalizedRef` instances.
- CLDR-compatible plural category resolution per locale.

---

## 1️⃣ Create `PluralRef` Class
- Add a new class named `PluralRef`.
- Represents pluralized translation references.
- Contains:
  - A `type` property (`'plural'`).
  - A `forms` property holding up to six plural categories (`zero`, `one`, `two`, `few`, `many`, `other`).
- Instances are immutable.
- Used internally to distinguish pluralized tokens during translation.

---

## 2️⃣ Create `pluralized()` Factory
- Add a new exported factory function named `pluralized()`.
- Accepts an object defining plural forms (one or more of the six CLDR categories).
- Returns a `PluralRef` instance.
- Used when defining pluralizable tokens via `i18n.define()` or metadata decorators like `@Noun()`.

---

## 3️⃣ Create `LocalizedRef` Class
- Add a new class named `LocalizedRef`.
- Represents per-locale translation definitions for a single token or phrase.
- Contains:
  - A `type` property (`'localized'`).
  - A `locales` property: a record of locale codes (`'en'`, `'es'`, `'fr'`, etc.) mapped to their translations.
  - Each locale entry may contain:
    - A **string** (simple translation)
    - A **function** which returns a translated string
    - A **PluralRef**
- Instances are immutable.
- Used to represent localized text stored directly in model metadata or inline code, without needing registration in the translator registry.

---

## 4️⃣ Create `localized()` Factory
- Add a new exported factory function named `localized()`.
- Accepts a record of locales mapping to their translations.
  ```ts
  localized({
    en: pluralized({ one: 'user', other: 'users' }),
    es: pluralized({ one: 'usuario', other: 'usuarios' }),
  });
  ```
- Returns a `LocalizedRef` instance.
- Each locale entry may include:
  - A string
  - A `TranslationRef`
  - A `PluralRef`
- Allows defining fully localized metadata directly at the model or field level.

---

## 5️⃣ Update Translator Definition Handling
- Allow `i18n.define()` to store `PluralRef` instances alongside strings and functions
- The translator registry should store the supported types:
  - `string`
  - `translation function`
  - `PluralRef`

---

## 6️⃣ Refactor `translate()` Signature
- Change from `translate(key, locale?)` to `translate(key, options?)`.
- `options` must support:
  - `locale` (optional string)
  - `quantity` (optional number or one of the six plural categories as strings)
- Ensure the function can handle plain strings, `TranslationRef`s, `PluralRef`s, and `LocalizedRef`s transparently.
- Maintain recursion: `i18n.translate()` should automatically resolve nested refs (e.g., a `LocalizedRef` containing `PluralRef`s).

---

## 7️⃣ Implement Quantity Resolution Logic
- If `quantity` is **not provided**, default to the singular (`one`) form.
- If `quantity` is a **string**, it must be one of the six CLDR plural categories:
  - `zero`, `one`, `two`, `few`, `many`, `other`
- If `quantity` is a **number**, resolve it into a plural category using locale-specific pluralization rules.

---

## 8️⃣ Implement LocalizedRef Translation Behavior
- When a `LocalizedRef` is passed to `i18n.translate()`:
  - Only the translations **defined inside the `LocalizedRef`** are considered.
  - No registry lookups occur in the translator or root translator.
  - The translator resolves the correct locale by:
    - Using `options.locale`, if provided.
    - Falling back to the active locale of the current translator.
  - Once the locale is selected:
    - If that locale’s value is a `PluralRef`, resolve it with `options.quantity`.
    - If it’s a string or `TranslationRef`, translate it normally.
  - If no matching locale exists, attempt fallback by:
    - Stripping region codes (e.g., `es-MX` → `es`).
    - Falling back to root locale
- This behavior ensures inline localized definitions are self-contained and independent of global dictionaries.

---

## 9️⃣ Translation Behavior Summary
| Input Type | Behavior |
|-------------|-----------|
| `string` | Returned as-is |
| `TranslationRef` | Looked up in translator registry |
| `PluralRef` | Returns correct plural form via `quantity` |
| `LocalizedRef` | Resolves per-locale definitions directly; does **not** use registry |
| Nested Refs | Resolved recursively (`LocalizedRef` → `PluralRef` → `string`) |

---

## 🔟 Testing & Validation
- Verify `.define()` can register `PluralRef` 
- Verify `.translate()` correctly returns:
  - Singular form when no `quantity` is passed.
  - Correct plural variant when `quantity` is a number or category string.
  - Correct localized variant when `LocalizedRef` is provided.
  - Fallback to `"other"` when requested plural variant is undefined.
- Verify locale fallback resolution works for region codes (e.g., `es-MX` → `es`).
- Verify that `LocalizedRef` translation ignores registry and only uses internal locale data.
- Ensure nested pluralized/localized combinations resolve correctly.

---

## ✅ Acceptance Criteria

| Requirement | Description |
|--------------|-------------|
| PluralRef class | Exists and represents plural definitions |
| pluralized() factory | Returns PluralRef instances |
| LocalizedRef class | Exists and represents per-locale definitions |
| localized() factory | Returns LocalizedRef instances |
| i18n.define() | Accepts both PluralRef and LocalizedRef as values |
| translate() | Refactored to accept `options` object |
| options.locale | Optional, overrides translator locale |
| options.quantity | Optional, accepts string or number |
| quantity resolution | Uses locale plural rules |
| missing plural variant | Falls back to `"other"` |
| missing locale | Falls back to base locale or default |
| LocalizedRef isolation | Uses only internal locale definitions, not global registry |
| default behavior | Returns singular (`one`) form if no quantity provided |
