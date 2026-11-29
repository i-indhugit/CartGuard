import { describe, it, expect } from 'vitest';
import { runDeterministicValidation } from '../lib/compatibility/engine';
import { CartItemToValidate } from '../lib/compatibility/types';

describe('CartGuard Deterministic Compatibility Engine', () => {
  // Test 1: Compatible Charger
  it('should validate a fully compatible charger as Compatible with low risk score', () => {
    const item: CartItemToValidate = {
      productId: 'p1',
      name: 'Lenovo 135W Slim Tip Adapter',
      brand: 'Lenovo',
      category: 'Laptop chargers',
      price: 3299,
      quantity: 1,
      specifications: {
        wattage: 135,
        voltage: 20.0,
        connectorType: 'Slim Tip',
      },
    };

    const requirements = {
      deviceBrand: 'Lenovo',
      deviceModel: 'Legion 5 Pro',
      requiredWattage: 135,
      requiredVoltage: 20.0,
      connectorType: 'Slim Tip',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Compatible');
    expect(result.overallRiskScore).toBeLessThanOrEqual(15);
    expect(result.detectedIssues.length).toBe(0);
  });

  // Test 2: Incorrect Wattage (Underpowered)
  it('should flag underpowered charger (< required wattage) as Incompatible with critical severity', () => {
    const item: CartItemToValidate = {
      productId: 'p2',
      name: 'Universal 65W USB-C Charger',
      brand: 'VoltFast',
      category: 'Laptop chargers',
      price: 1899,
      quantity: 1,
      specifications: {
        wattage: 65,
        voltage: 20.0,
        connectorType: 'USB-C',
      },
    };

    const requirements = {
      deviceBrand: 'Lenovo',
      deviceModel: 'Legion 5 Pro',
      requiredWattage: 135,
      connectorType: 'USB-C',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    expect(result.overallRiskScore).toBeGreaterThanOrEqual(75);
    const issue = result.detectedIssues.find((i) => i.issueType === 'wattage_mismatch');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  // Test 3: Incorrect Voltage
  it('should flag dangerous voltage mismatch with critical severity', () => {
    const item: CartItemToValidate = {
      productId: 'p3',
      name: 'Legacy 12V DC Adapter',
      brand: 'Generic',
      category: 'Laptop chargers',
      price: 1200,
      quantity: 1,
      specifications: {
        wattage: 100,
        voltage: 12.0,
        connectorType: 'Barrel 4.5mm',
      },
    };

    const requirements = {
      deviceBrand: 'HP',
      requiredWattage: 65,
      requiredVoltage: 19.5,
      connectorType: 'Barrel 4.5mm',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    const issue = result.detectedIssues.find((i) => i.issueType === 'voltage_mismatch');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  // Test 4: Incorrect Connector Type
  it('should flag connector mismatch (e.g. Slim Tip vs Barrel) as Incompatible', () => {
    const item: CartItemToValidate = {
      productId: 'p4',
      name: 'Asus 150W Barrel Charger',
      brand: 'Asus',
      category: 'Laptop chargers',
      price: 3499,
      quantity: 1,
      specifications: {
        wattage: 150,
        voltage: 20.0,
        connectorType: 'Barrel 6.0mm',
      },
    };

    const requirements = {
      deviceBrand: 'Lenovo',
      requiredWattage: 135,
      connectorType: 'Slim Tip',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    const issue = result.detectedIssues.find((i) => i.issueType === 'connector_mismatch');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  // Test 5: Missing Specifications
  it('should return Needs Verification if critical charger specs are missing', () => {
    const item: CartItemToValidate = {
      productId: 'p5',
      name: 'Unbranded Replacement Brick',
      brand: 'OEM',
      category: 'Laptop chargers',
      price: 1000,
      quantity: 1,
      specifications: {},
    };

    const requirements = {
      deviceBrand: 'Dell',
      requiredWattage: 65,
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Needs Verification');
    const issue = result.detectedIssues.find((i) => i.issueType === 'missing_specifications');
    expect(issue).toBeDefined();
  });

  // Test 6: RAM Generation Mismatch (DDR4 in DDR5 slot)
  it('should flag DDR4 module on a DDR5 system as Incompatible with critical severity', () => {
    const item: CartItemToValidate = {
      productId: 'p6',
      name: 'Corsair 16GB DDR4 RAM',
      brand: 'Corsair',
      category: 'RAM',
      price: 2699,
      quantity: 1,
      specifications: {
        ramGen: 'DDR4',
        ramFormFactor: 'SO-DIMM',
        ramCapacityGb: 16,
      },
    };

    const requirements = {
      deviceBrand: 'Asus',
      deviceModel: 'ROG Zephyrus G14',
      ramGen: 'DDR5',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    const issue = result.detectedIssues.find((i) => i.issueType === 'ram_gen_mismatch');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  // Test 7: RAM Form Factor Mismatch (Desktop UDIMM for Laptop)
  it('should flag full-size desktop UDIMM RAM selected for a laptop', () => {
    const item: CartItemToValidate = {
      productId: 'p7',
      name: 'Kingston 32GB Desktop DDR5 UDIMM',
      brand: 'Kingston',
      category: 'RAM',
      price: 8499,
      quantity: 1,
      specifications: {
        ramGen: 'DDR5',
        ramFormFactor: 'UDIMM',
        ramCapacityGb: 32,
      },
    };

    const requirements = {
      deviceType: 'Laptop',
      deviceModel: 'ROG Zephyrus G14',
      ramGen: 'DDR5',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    const issue = result.detectedIssues.find((i) => i.issueType === 'ram_form_factor_mismatch');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  // Test 8: SSD Interface Mismatch (SATA vs NVMe)
  it('should flag SATA SSD selected when motherboard requires NVMe PCIe', () => {
    const item: CartItemToValidate = {
      productId: 'p8',
      name: 'Crucial BX500 1TB SATA SSD',
      brand: 'Crucial',
      category: 'SSDs',
      price: 4499,
      quantity: 1,
      specifications: {
        ssdInterface: 'SATA III',
        ssdFormFactor: '2.5 inch',
      },
    };

    const requirements = {
      deviceBrand: 'Lenovo',
      ssdInterface: 'NVMe PCIe 4.0',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    const issue = result.detectedIssues.find((i) => i.issueType === 'ssd_interface_mismatch');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });

  // Test 9: Missing Accessory (Monitor on USB-C-only device without adapter)
  it('should flag missing display adapter for USB-C-only device with HDMI monitor', () => {
    const item: CartItemToValidate = {
      productId: 'p9',
      name: 'Dell UltraSharp 4K Monitor',
      brand: 'Dell',
      category: 'Monitors',
      price: 46999,
      quantity: 1,
      specifications: {
        displayConnector: 'HDMI 2.0 / DisplayPort 1.4',
      },
    };

    const requirements = {
      deviceBrand: 'Apple',
      deviceModel: 'MacBook Air M2',
      connectorType: 'USB-C',
    };

    const result = runDeterministicValidation([item], requirements);

    expect(result.compatibilityStatus).toBe('Incompatible');
    const issue = result.detectedIssues.find((i) => i.issueType === 'missing_accessory');
    expect(issue).toBeDefined();
    expect(issue?.severity).toBe('critical');
  });
});
