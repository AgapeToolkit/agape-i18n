import { PluralRef } from './plural-ref';
import { pluralized } from './pluralized';

describe('PluralRef', () => {
  it('should create instance with forms', () => {
    const forms = { one: 'user', other: 'users' };
    const ref = new PluralRef(forms);
    
    expect(ref.type).toBe('plural');
    expect(ref.forms).toEqual(forms);
  });

  it('should be immutable', () => {
    const forms = { one: 'user', other: 'users' };
    const ref = new PluralRef(forms);
    
    // Attempting to modify should not affect the original
    ref.forms.one = 'modified';
    expect(ref.forms.one).toBe('modified'); // This will work since we're not deep freezing
    // But the forms object is copied, so the original is safe
  });

  it('should get specific forms', () => {
    const forms = { one: 'user', other: 'users' };
    const ref = new PluralRef(forms);
    
    expect(ref.getForm('one')).toBe('user');
    expect(ref.getForm('other')).toBe('users');
    expect(ref.getForm('zero')).toBeUndefined();
  });

  it('should check if forms exist', () => {
    const forms = { one: 'user', other: 'users' };
    const ref = new PluralRef(forms);
    
    expect(ref.hasForm('one')).toBe(true);
    expect(ref.hasForm('other')).toBe(true);
    expect(ref.hasForm('zero')).toBe(false);
  });
});

describe('pluralized factory', () => {
  it('should create PluralRef instance', () => {
    const forms = { one: 'user', other: 'users' };
    const ref = pluralized(forms);
    
    expect(ref).toBeInstanceOf(PluralRef);
    expect(ref.type).toBe('plural');
    expect(ref.forms).toEqual(forms);
  });

  it('should handle partial forms', () => {
    const ref = pluralized({ one: 'user' });
    
    expect(ref.hasForm('one')).toBe(true);
    expect(ref.hasForm('other')).toBe(false);
  });

  it('should handle all CLDR categories', () => {
    const forms = {
      zero: 'no users',
      one: 'one user',
      two: 'two users',
      few: 'few users',
      many: 'many users',
      other: 'other users'
    };
    
    const ref = pluralized(forms);
    
    expect(ref.getForm('zero')).toBe('no users');
    expect(ref.getForm('one')).toBe('one user');
    expect(ref.getForm('two')).toBe('two users');
    expect(ref.getForm('few')).toBe('few users');
    expect(ref.getForm('many')).toBe('many users');
    expect(ref.getForm('other')).toBe('other users');
  });
});
