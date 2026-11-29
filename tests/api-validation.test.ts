import { describe, it, expect } from 'vitest';
import {
  AddToCartSchema,
  ReplaceProductSchema,
  ExtractRequirementsSchema,
  CustomerRequirementsSchema,
} from '../lib/validation/schemas';
import { isValidSessionId, generateSessionId } from '../lib/session';

describe('CartGuard API Validation & Session Security', () => {
  it('should validate valid AddToCart payload and reject negative quantities', () => {
    const valid = AddToCartSchema.safeParse({ productId: 'prod_123', quantity: 2 });
    expect(valid.success).toBe(true);

    const invalid = AddToCartSchema.safeParse({ productId: 'prod_123', quantity: -1 });
    expect(invalid.success).toBe(false);
  });

  it('should validate ReplaceProduct payload', () => {
    const valid = ReplaceProductSchema.safeParse({
      oldProductId: 'p_old',
      newProductId: 'p_new',
    });
    expect(valid.success).toBe(true);

    const invalid = ReplaceProductSchema.safeParse({ oldProductId: '' });
    expect(invalid.success).toBe(false);
  });

  it('should reject empty user prompts for requirement extraction', () => {
    const invalid = ExtractRequirementsSchema.safeParse({ userPrompt: 'hi' });
    expect(invalid.success).toBe(false);

    const valid = ExtractRequirementsSchema.safeParse({
      userPrompt: 'Need charger for my Lenovo laptop 135W',
    });
    expect(valid.success).toBe(true);
  });

  it('should generate secure session IDs with cg_ prefix and validate format', () => {
    const sessionId = generateSessionId();
    expect(sessionId.startsWith('cg_')).toBe(true);
    expect(isValidSessionId(sessionId)).toBe(true);
    expect(isValidSessionId('invalid/characters!')).toBe(false);
    expect(isValidSessionId('')).toBe(false);
  });
});
