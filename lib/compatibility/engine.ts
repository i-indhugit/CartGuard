import { ICustomerRequirements } from '@/models/Session';
import { CartItemToValidate, CompatibilityValidationResult } from './types';
import { IDetectedIssue } from '@/models/CartAnalysis';

export function runDeterministicValidation(
  cartItems: CartItemToValidate[],
  requirements?: ICustomerRequirements
): CompatibilityValidationResult {
  const issues: IDetectedIssue[] = [];
  const missingInfo: string[] = [];
  const itemStatuses: CompatibilityValidationResult['itemStatuses'] = {};

  // If cart is empty
  if (!cartItems || cartItems.length === 0) {
    return {
      overallRiskScore: 0,
      compatibilityStatus: 'Compatible',
      detectedIssues: [],
      missingInformation: [],
      itemStatuses: {},
    };
  }

  // Initialize itemStatuses
  cartItems.forEach((item) => {
    itemStatuses[item.productId] = {
      status: 'Compatible',
      issues: [],
    };
  });

  const req = requirements || {};

  // Check general missing device info if user has some requirements but missing critical specs
  if (req.deviceBrand && !req.requiredWattage && !req.ramGen && !req.connectorType) {
    missingInfo.push('Device power & interface specifications are not fully specified.');
  }

  // 1. Validate Power & Charger Items (Laptop chargers, USB-C chargers, Power banks)
  cartItems.forEach((item) => {
    const cat = item.category.toLowerCase();
    const specs = item.specifications || {};

    if (
      cat.includes('charger') ||
      cat.includes('power bank') ||
      cat.includes('power supply')
    ) {
      // Validate Connector Type
      if (req.connectorType && specs.connectorType) {
        const reqConn = req.connectorType.toLowerCase().trim();
        const itemConn = specs.connectorType.toLowerCase().trim();

        const isConnMatch =
          itemConn.includes(reqConn) ||
          reqConn.includes(itemConn) ||
          (reqConn.includes('usb-c') && itemConn.includes('type-c')) ||
          (reqConn.includes('type-c') && itemConn.includes('usb-c'));

        if (!isConnMatch) {
          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'connector_mismatch',
            severity: 'critical',
            title: 'Physical Connector Incompatibility',
            description: `This charger features a "${specs.connectorType}" connector, but your device requires a "${req.connectorType}" port. It will not physically fit into your device.`,
            conflictingSpecs: {
              required: req.connectorType,
              actual: specs.connectorType,
            },
            actionableAdvice: `Select a charger with a verified ${req.connectorType} connector.`,
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          itemStatuses[item.productId].status = 'Incompatible';
        }
      }

      // Validate Wattage
      if (req.requiredWattage && specs.wattage) {
        const reqWatt = Number(req.requiredWattage);
        const itemWatt = Number(specs.wattage);

        // For gaming laptops or high-wattage proprietary devices (e.g., 100W+ or barrel), lower wattage will fail or drain battery
        if (itemWatt < reqWatt) {
          const deficit = reqWatt - itemWatt;
          const isCritical =
            reqWatt >= 100 ||
            deficit >= 30 ||
            (req.connectorType && !req.connectorType.toLowerCase().includes('usb-c'));

          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'wattage_mismatch',
            severity: isCritical ? 'critical' : 'warning',
            title: isCritical
              ? 'Insufficient Power Delivery (Underpowered)'
              : 'Sub-optimal Charging Speed',
            description: `Your ${req.deviceBrand || 'device'} requires ${reqWatt}W of power, but this charger delivers only ${itemWatt}W (${deficit}W deficit). ${
              isCritical
                ? 'Your device may fail to charge, drop performance under load, or deplete the battery while plugged in.'
                : 'Charging will be significantly slower than standard operation.'
            }`,
            conflictingSpecs: {
              required: `${reqWatt}W`,
              actual: `${itemWatt}W`,
            },
            actionableAdvice: `Choose a charger rated for at least ${reqWatt}W matching your device specifications.`,
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          if (isCritical) {
            itemStatuses[item.productId].status = 'Incompatible';
          } else if (itemStatuses[item.productId].status !== 'Incompatible') {
            itemStatuses[item.productId].status = 'Needs Verification';
          }
        }
      }

      // Validate Voltage (for proprietary barrel or DC chargers)
      if (req.requiredVoltage && specs.voltage) {
        const reqVolt = Number(req.requiredVoltage);
        const itemVolt = Number(specs.voltage);
        // Voltage tolerance typically +/- 5%
        const diff = Math.abs(reqVolt - itemVolt);
        if (diff > 1.5 && (!specs.connectorType || !specs.connectorType.toLowerCase().includes('usb-c'))) {
          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'voltage_mismatch',
            severity: 'critical',
            title: 'Dangerous Voltage Mismatch',
            description: `Your device expects ${reqVolt}V, but this charger outputs fixed ${itemVolt}V. Connecting an incompatible voltage can cause permanent hardware damage or fire risk.`,
            conflictingSpecs: {
              required: `${reqVolt}V`,
              actual: `${itemVolt}V`,
            },
            actionableAdvice: `Replace with a charger matching exactly ${reqVolt}V.`,
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          itemStatuses[item.productId].status = 'Incompatible';
        }
      }

      // Validate missing specs
      if (!specs.wattage || !specs.connectorType) {
        const issue: IDetectedIssue = {
          productId: item.productId,
          productName: item.name,
          issueType: 'missing_specifications',
          severity: 'warning',
          title: 'Unverified Charger Specifications',
          description:
            'Critical technical specifications (wattage or connector pin size) are incomplete for this product.',
          conflictingSpecs: {},
          actionableAdvice: 'Verify pin dimensions and voltage with the manufacturer before ordering.',
        };
        issues.push(issue);
        itemStatuses[item.productId].issues.push(issue);
        if (itemStatuses[item.productId].status !== 'Incompatible') {
          itemStatuses[item.productId].status = 'Needs Verification';
        }
      }
    }

    // 2. Validate RAM (Memory)
    if (cat.includes('ram') || cat.includes('memory')) {
      // RAM Generation Check (DDR4 vs DDR5)
      if (req.ramGen && specs.ramGen) {
        const reqGen = req.ramGen.toUpperCase().trim();
        const itemGen = specs.ramGen.toUpperCase().trim();

        if (reqGen !== itemGen) {
          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'ram_gen_mismatch',
            severity: 'critical',
            title: 'RAM Generation Architecture Mismatch',
            description: `Your system motherboard supports ${reqGen} memory slots, but this module is ${itemGen}. ${reqGen} and ${itemGen} have different physical notch positions, pin counts, and voltage rails—they cannot physically or electrically plug in.`,
            conflictingSpecs: {
              required: reqGen,
              actual: itemGen,
            },
            actionableAdvice: `Switch to a verified ${reqGen} RAM module.`,
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          itemStatuses[item.productId].status = 'Incompatible';
        }
      }

      // RAM Form Factor Check (SO-DIMM vs UDIMM/DIMM)
      const isLaptop =
        (req.deviceType && req.deviceType.toLowerCase().includes('laptop')) ||
        (req.deviceModel && req.deviceModel.toLowerCase().includes('laptop')) ||
        (req.deviceModel && req.deviceModel.toLowerCase().includes('thinkpad')) ||
        (req.deviceModel && req.deviceModel.toLowerCase().includes('macbook')) ||
        (req.deviceModel && req.deviceModel.toLowerCase().includes('rog zephyrus')) ||
        (req.deviceModel && req.deviceModel.toLowerCase().includes('dell xps'));

      if (isLaptop && specs.ramFormFactor) {
        const formFactor = specs.ramFormFactor.toUpperCase();
        if (formFactor.includes('UDIMM') || (formFactor.includes('DIMM') && !formFactor.includes('SO-DIMM'))) {
          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'ram_form_factor_mismatch',
            severity: 'critical',
            title: 'Desktop RAM Selected for Laptop',
            description: `This is full-size desktop ${specs.ramFormFactor} RAM (133mm length). Your laptop requires compact SO-DIMM RAM (67.6mm length).`,
            conflictingSpecs: {
              required: 'SO-DIMM (Laptop)',
              actual: specs.ramFormFactor,
            },
            actionableAdvice: 'Select SO-DIMM RAM for laptop upgrades.',
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          itemStatuses[item.productId].status = 'Incompatible';
        }
      }

      // RAM Capacity check
      if (req.ramCapacityGb && specs.ramCapacityGb) {
        if (specs.ramCapacityGb > req.ramCapacityGb) {
          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'ram_capacity_limit',
            severity: 'warning',
            title: 'Exceeds Device Tested Memory Limit',
            description: `This module is ${specs.ramCapacityGb}GB, exceeding your device specified ceiling of ${req.ramCapacityGb}GB.`,
            conflictingSpecs: {
              required: `Up to ${req.ramCapacityGb}GB`,
              actual: `${specs.ramCapacityGb}GB`,
            },
            actionableAdvice: `Select a module within your device's maximum ${req.ramCapacityGb}GB threshold.`,
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          if (itemStatuses[item.productId].status !== 'Incompatible') {
            itemStatuses[item.productId].status = 'Needs Verification';
          }
        }
      }
    }

    // 3. Validate SSD (Storage)
    if (cat.includes('ssd') || cat.includes('storage')) {
      if (req.ssdInterface && specs.ssdInterface) {
        const reqIf = req.ssdInterface.toUpperCase();
        const itemIf = specs.ssdInterface.toUpperCase();

        if (
          (reqIf.includes('NVME') && itemIf.includes('SATA')) ||
          (reqIf.includes('SATA') && itemIf.includes('NVME'))
        ) {
          const issue: IDetectedIssue = {
            productId: item.productId,
            productName: item.name,
            issueType: 'ssd_interface_mismatch',
            severity: 'critical',
            title: 'Storage Protocol Interface Incompatibility',
            description: `Your motherboard slot supports ${req.ssdInterface}, but this SSD uses ${specs.ssdInterface}. The drive will not be recognized by your BIOS/system bus.`,
            conflictingSpecs: {
              required: req.ssdInterface,
              actual: specs.ssdInterface,
            },
            actionableAdvice: `Choose an SSD matching the ${req.ssdInterface} standard.`,
          };
          issues.push(issue);
          itemStatuses[item.productId].issues.push(issue);
          itemStatuses[item.productId].status = 'Incompatible';
        }
      }
    }
  });

  // 4. Validate Cross-Product & Missing Accessories (e.g. Monitors + Adapters / Cables)
  const hasMonitor = cartItems.some((i) => i.category.toLowerCase().includes('monitor'));
  const hasDisplayAdapterOrCable = cartItems.some(
    (i) =>
      i.category.toLowerCase().includes('adapter') ||
      i.category.toLowerCase().includes('cable') ||
      i.category.toLowerCase().includes('hub')
  );

  if (hasMonitor) {
    const monitorItem = cartItems.find((i) => i.category.toLowerCase().includes('monitor'))!;
    const monitorSpecs = monitorItem.specifications || {};
    
    // Check if customer device only has USB-C / Thunderbolt and no HDMI/DP
    const devicePorts = req.connectorType?.toLowerCase() || '';
    const isUsbCOnlyDevice =
      (req.deviceModel && (
        req.deviceModel.toLowerCase().includes('macbook air') ||
        req.deviceModel.toLowerCase().includes('macbook pro 13') ||
        req.deviceModel.toLowerCase().includes('dell xps 13') ||
        req.deviceModel.toLowerCase().includes('surface pro')
      )) ||
      (devicePorts.includes('usb-c') && !devicePorts.includes('hdmi'));

    if (isUsbCOnlyDevice && !hasDisplayAdapterOrCable) {
      const monitorPort = monitorSpecs.displayConnector || 'HDMI / DisplayPort';
      const issue: IDetectedIssue = {
        productId: monitorItem.productId,
        productName: monitorItem.name,
        issueType: 'missing_accessory',
        severity: 'critical',
        title: 'Missing Essential Display Connection Cable/Adapter',
        description: `Your ${req.deviceBrand || ''} ${req.deviceModel || 'device'} features USB-C/Thunderbolt video output, but this monitor requires a direct ${monitorPort} connection. Without a USB-C to ${monitorPort} adapter or cable, you cannot plug this monitor in out of the box.`,
        conflictingSpecs: {
          required: 'USB-C to HDMI/DisplayPort Adapter or Cable',
          actual: 'Standard HDMI/DP Cable included with monitor',
        },
        actionableAdvice: 'Add a verified USB-C to HDMI/DP 4K adapter or cable to your cart to connect upon arrival.',
      };
      issues.push(issue);
      itemStatuses[monitorItem.productId].issues.push(issue);
      itemStatuses[monitorItem.productId].status = 'Incompatible';
    }
  }

  // 5. Duplicate Items Warning
  const productCountMap = new Map<string, number>();
  cartItems.forEach((item) => {
    productCountMap.set(item.productId, (productCountMap.get(item.productId) || 0) + item.quantity);
  });
  cartItems.forEach((item) => {
    const qty = productCountMap.get(item.productId) || 0;
    const cat = item.category.toLowerCase();
    if (qty > 1 && (cat.includes('charger') || cat.includes('ram') && qty > 2)) {
      const issue: IDetectedIssue = {
        productId: item.productId,
        productName: item.name,
        issueType: 'duplicate_item',
        severity: 'info',
        title: 'Multiple Identical Units in Cart',
        description: `You have ${qty} units of this ${item.category} in your cart. Please ensure this quantity is intended.`,
        conflictingSpecs: {},
        actionableAdvice: 'Review cart quantities before checking out.',
      };
      issues.push(issue);
      itemStatuses[item.productId].issues.push(issue);
    }
  });

  // 6. Budget Check
  const totalCartCost = cartItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  if (req.budget && req.budget > 0 && totalCartCost > req.budget) {
    const diff = totalCartCost - req.budget;
    const issue: IDetectedIssue = {
      productId: cartItems[0].productId,
      productName: 'Cart Total',
      issueType: 'budget_exceeded',
      severity: 'warning',
      title: 'Cart Total Exceeds Target Budget',
      description: `Your total cart is ₹${totalCartCost.toLocaleString('en-IN')}, exceeding your target budget of ₹${req.budget.toLocaleString('en-IN')} by ₹${diff.toLocaleString('en-IN')}.`,
      conflictingSpecs: {
        required: `₹${req.budget.toLocaleString('en-IN')}`,
        actual: `₹${totalCartCost.toLocaleString('en-IN')}`,
      },
      actionableAdvice: 'Consider budget-friendly compatible alternatives or remove optional accessories.',
    };
    issues.push(issue);
  }

  // Compute Overall Compatibility Status and Heuristic Risk Score (0 - 100)
  const criticalCount = issues.filter((i) => i.severity === 'critical').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const infoCount = issues.filter((i) => i.severity === 'info').length;

  let compatibilityStatus: CompatibilityValidationResult['compatibilityStatus'] = 'Compatible';
  let overallRiskScore = 10; // baseline safe heuristic

  if (criticalCount > 0) {
    compatibilityStatus = 'Incompatible';
    // Score between 75 and 98 based on number of critical issues
    overallRiskScore = Math.min(98, 75 + criticalCount * 10 + warningCount * 4);
  } else if (warningCount > 0 || missingInfo.length > 0) {
    compatibilityStatus = 'Needs Verification';
    // Score between 35 and 65
    overallRiskScore = Math.min(65, 35 + warningCount * 10 + infoCount * 5);
  } else {
    compatibilityStatus = 'Compatible';
    overallRiskScore = Math.max(5, 10 + infoCount * 5);
  }

  return {
    overallRiskScore,
    compatibilityStatus,
    detectedIssues: issues,
    missingInformation: missingInfo,
    itemStatuses,
  };
}
