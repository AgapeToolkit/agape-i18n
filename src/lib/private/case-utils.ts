import { CasePattern } from '../types';

/**
 * Detects the case pattern of a given text string.
 * 
 * @param text - The text to analyze
 * @returns The detected case pattern
 */
export function detectCasePattern(text: string): CasePattern {
  if (text === text.toLowerCase()) {
    return 'lowercase';
  }
  
  if (text === text.toUpperCase()) {
    return 'uppercase';
  }
  
  // Check for title case (each word starts with capital letter)
  const words = text.split(' ');
  const titleCase = words.map(word => 
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ).join(' ');
  if (text === titleCase) {
    return 'titlecase';
  }
  
  return 'mixed';
}

/**
 * Applies a case pattern to a given text string.
 * 
 * @param text - The text to transform
 * @param pattern - The case pattern to apply
 * @returns The text with the applied case pattern
 */
export function applyCasePattern(text: string, pattern: CasePattern): string {
  switch (pattern) {
    case 'lowercase':
      return text.toLowerCase();
    case 'uppercase':
      return text.toUpperCase();
    case 'titlecase':
      return text.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ');
    case 'mixed':
      // For mixed case, we can't reliably transform, so return as-is
      return text;
    default:
      return text;
  }
}
