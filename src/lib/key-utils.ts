/**
 * Regular expression to detect structured keys (dotted identifiers).
 * Matches patterns like "page.header.title" but not "page header" or "page.header."
 */
const STRUCTURED_KEY_REGEX = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/;

/**
 * Determines if a token is a structured key (dotted path) or a phrase.
 * 
 * @param token - The token to check
 * @returns True if the token is a structured key, false if it's a phrase
 */
export function isStructuredKey(token: string): boolean {
  return STRUCTURED_KEY_REGEX.test(token);
}

/**
 * Gets a nested value from an object using a dot-separated path.
 * 
 * @param obj - The object to traverse
 * @param path - The dot-separated path (e.g., "page.header.title")
 * @returns The value at the path, or undefined if not found
 */
export function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  if (!obj || typeof obj !== 'object') {
    return undefined;
  }
  
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key] as Record<string, unknown>;
  }
  
  return current;
}

/**
 * Sets a nested value in an object using a dot-separated path.
 * 
 * @param obj - The object to modify
 * @param path - The dot-separated path (e.g., "page.header.title")
 * @param value - The value to set
 * @param merge - If true, merges with existing object; if false, replaces the entire node
 */
export function setNestedValue(obj: Record<string, unknown>, path: string, value: unknown, merge: boolean = true): void {
  const keys = path.split('.');
  let current = obj;
  
  // Navigate to the parent of the target key
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    
    if (current[key] === undefined || current[key] === null) {
      current[key] = {};
    } else if (typeof current[key] !== 'object') {
      // If the existing value is not an object, replace it with an object
      current[key] = {};
    }
    
    current = current[key] as Record<string, unknown>;
  }
  
  const finalKey = keys[keys.length - 1];
  
  if (merge && typeof value === 'object' && value !== null && typeof current[finalKey] === 'object' && current[finalKey] !== null) {
    // Merge objects
    Object.assign(current[finalKey], value);
  } else {
    // Replace the value
    current[finalKey] = value;
  }
}
