import { describe, it, expect } from 'vitest';
import {
  extractRequirementsDeterministicFallback,
  generateDeterministicExplanation,
} from '../lib/gemini';
import { CompatibilityValidationResult } from '../lib/compatibility/types';

describe('CartGuard Gemini Graceful Fallback & Deterministic Extraction', () => {
  it('should accurately extract device brand, wattage, connector, and budget from natural language', () => {
    const prompt =
      'I need a charger for my Lenovo Legion 5 Pro gaming laptop that requires 135W power. My budget is ₹3,500.';
    const result = extractRequirementsDeterministicFallback(prompt);

    expect(result.deviceBrand).toBe('Lenovo');
    expect(result.deviceModel).toBe('Legion 5 Pro');
    expect(result.requiredWattage).toBe(135);
    expect(result.connectorType).toBe('Slim Tip');
    expect(result.budget).toBe(3500);
  });

  it('should extract DDR5 RAM requirements for ASUS ROG Zephyrus G14', () => {
    const prompt = 'Looking for 32GB DDR5 RAM upgrade for my Asus ROG Zephyrus G14 laptop.';
    const result = extractRequirementsDeterministicFallback(prompt);

    expect(result.deviceBrand).toBe('Asus');
    expect(result.deviceModel).toBe('ROG Zephyrus G14');
    expect(result.ramGen).toBe('DDR5');
  });

  it('should generate informative deterministic explanations when Gemini API is offline', () => {
    const mockValidationResult: CompatibilityValidationResult = {
      overallRiskScore: 85,
      compatibilityStatus: 'Incompatible',
      detectedIssues: [
        {
          productId: 'p1',
          productName: '65W USB-C Charger',
          issueType: 'wattage_mismatch',
          severity: 'critical',
          title: 'Insufficient Power Delivery',
          description: 'Deficit of 70W detected.',
          conflictingSpecs: { required: '135W', actual: '65W' },
          actionableAdvice: 'Switch to a 135W charger.',
        },
      ],
      missingInformation: [],
      itemStatuses: {},
    };

    const explanation = generateDeterministicExplanation(
      mockValidationResult,
      { deviceBrand: 'Lenovo', deviceModel: 'Legion 5 Pro' },
      []
    );

    expect(explanation).toContain('Critical Incompatibility Detected');
    expect(explanation).toContain('Insufficient Power Delivery');
  });

  it('should generate reassuring explanation when all items are compatible', () => {
    const mockValidationResult: CompatibilityValidationResult = {
      overallRiskScore: 10,
      compatibilityStatus: 'Compatible',
      detectedIssues: [],
      missingInformation: [],
      itemStatuses: {},
    };

    const explanation = generateDeterministicExplanation(
      mockValidationResult,
      { deviceBrand: 'Apple', deviceModel: 'MacBook Air M2' },
      []
    );

    expect(explanation).toContain('Verified Safe to Purchase');
    expect(explanation).toContain('passed validation');
  });
});
