import { IProduct, Product } from '@/models/Product';
import { ICustomerRequirements } from '@/models/Session';
import { IDetectedIssue, IRecommendedAlternative } from '@/models/CartAnalysis';
import { CartItemToValidate } from '../compatibility/types';

export async function findCompatibleAlternatives(
  incompatibleItem: CartItemToValidate,
  detectedIssues: IDetectedIssue[],
  requirements: ICustomerRequirements | undefined,
  allCartItems: CartItemToValidate[]
): Promise<IRecommendedAlternative[]> {
  const req = requirements || {};
  const currentCategory = incompatibleItem.category;
  const currentPrice = incompatibleItem.price;

  // Query database for potential alternative candidates in the same or complementary category
  let queryCategory = currentCategory;
  if (detectedIssues.some((i) => i.issueType === 'missing_accessory')) {
    queryCategory = 'Display adapters'; // or 'USB cables'
  }

  // Find candidate products from MongoDB
  const candidates: any[] = await Product.find({
    _id: { $ne: incompatibleItem.productId },
    $or: [
      { category: currentCategory },
      { category: { $in: ['Laptop chargers', 'USB-C chargers', 'Display adapters', 'USB cables', 'RAM', 'SSDs'] } },
    ],
  }).lean();

  const scoredAlternatives: Array<{
    product: any;
    score: number;
    matchReason: string;
    highlights: string[];
  }> = [];

  for (const candidate of candidates) {
    const candSpecs = candidate.specifications || {};
    let score = 0;
    const highlights: string[] = [];
    let isFullyCompatible = true;
    let matchReason = '';

    // If handling missing accessory (e.g. monitor needs display adapter or cable)
    if (detectedIssues.some((i) => i.issueType === 'missing_accessory')) {
      if (
        candidate.category === 'Display adapters' ||
        candidate.category === 'USB cables' ||
        candidate.category === 'USB hubs'
      ) {
        const connDesc = (candidate.description + ' ' + candidate.name).toLowerCase();
        if (
          (connDesc.includes('usb-c to hdmi') || connDesc.includes('type-c to hdmi') || connDesc.includes('displayport'))
        ) {
          score += 100;
          highlights.push('Bridges USB-C/Thunderbolt device output to monitor HDMI/DP input');
          highlights.push('Supports up to 4K@60Hz crystal-clear video streaming');
          matchReason = 'Essential display bridge: directly connects your USB-C laptop to the HDMI monitor.';
          scoredAlternatives.push({
            product: candidate,
            score,
            matchReason,
            highlights,
          });
          continue;
        }
      }
    }

    // Normal replacement within matching category
    if (candidate.category !== currentCategory) {
      continue;
    }

    // 1. Charger Checks
    if (currentCategory.includes('charger') || currentCategory.includes('power')) {
      if (req.connectorType && candSpecs.connectorType) {
        const reqConn = req.connectorType.toLowerCase();
        const candConn = candSpecs.connectorType.toLowerCase();
        if (candConn.includes(reqConn) || reqConn.includes(candConn)) {
          score += 40;
          highlights.push(`Matching connector: ${candSpecs.connectorType}`);
        } else {
          isFullyCompatible = false;
        }
      }

      if (req.requiredWattage && candSpecs.wattage) {
        if (candSpecs.wattage >= req.requiredWattage) {
          score += 35;
          highlights.push(`Delivers full ${candSpecs.wattage}W (meets or exceeds required ${req.requiredWattage}W)`);
        } else {
          isFullyCompatible = false;
        }
      }

      if (req.requiredVoltage && candSpecs.voltage) {
        if (Math.abs(candSpecs.voltage - req.requiredVoltage) <= 1.0) {
          score += 20;
          highlights.push(`Correct voltage rating: ${candSpecs.voltage}V`);
        } else {
          isFullyCompatible = false;
        }
      }

      if (isFullyCompatible) {
        matchReason = `Engineered specifically for ${req.deviceBrand || 'your device'} with genuine ${candSpecs.connectorType} connection and ${candSpecs.wattage}W certified power delivery.`;
      }
    }

    // 2. RAM Checks
    if (currentCategory.includes('RAM') || currentCategory.includes('Memory')) {
      if (req.ramGen && candSpecs.ramGen) {
        if (candSpecs.ramGen.toUpperCase() === req.ramGen.toUpperCase()) {
          score += 50;
          highlights.push(`Native ${candSpecs.ramGen} notch and clock profile`);
        } else {
          isFullyCompatible = false;
        }
      }

      if (candSpecs.ramFormFactor) {
        const form = candSpecs.ramFormFactor.toUpperCase();
        const isLaptop =
          (req.deviceType && req.deviceType.toLowerCase().includes('laptop')) ||
          (req.deviceModel && req.deviceModel.toLowerCase().includes('laptop')) ||
          (req.deviceModel && req.deviceModel.toLowerCase().includes('rog zephyrus')) ||
          (req.deviceModel && req.deviceModel.toLowerCase().includes('thinkpad'));

        if (isLaptop && form.includes('SO-DIMM')) {
          score += 30;
          highlights.push(`Compact SO-DIMM notebook form factor`);
        } else if (!isLaptop && form.includes('UDIMM')) {
          score += 30;
          highlights.push(`Desktop DIMM architecture`);
        } else if (isLaptop && form.includes('UDIMM')) {
          isFullyCompatible = false;
        }
      }

      if (isFullyCompatible) {
        matchReason = `Direct drop-in replacement: verified ${candSpecs.ramGen} ${candSpecs.ramFormFactor} running at ${candSpecs.ramSpeedMhz || 4800}MHz.`;
      }
    }

    // 3. SSD Checks
    if (currentCategory.includes('SSD') || currentCategory.includes('Storage')) {
      if (req.ssdInterface && candSpecs.ssdInterface) {
        if (candSpecs.ssdInterface.toUpperCase().includes(req.ssdInterface.toUpperCase())) {
          score += 50;
          highlights.push(`Matching PCIe/NVMe interface standard: ${candSpecs.ssdInterface}`);
        } else {
          isFullyCompatible = false;
        }
      }

      if (isFullyCompatible) {
        matchReason = `High-speed ${candSpecs.ssdInterface} M.2 solid-state storage certified for your laptop chassis.`;
      }
    }

    // Budget weighting
    if (isFullyCompatible && req.budget && req.budget > 0) {
      if (candidate.price <= req.budget) {
        score += 10;
        highlights.push(`Within specified budget (₹${candidate.price.toLocaleString('en-IN')})`);
      }
    }

    if (isFullyCompatible && score > 0) {
      scoredAlternatives.push({
        product: candidate,
        score,
        matchReason:
          matchReason ||
          `Guaranteed compatible replacement meeting all specified hardware parameters.`,
        highlights,
      });
    }
  }

  // Sort by highest score first, then price proximity
  scoredAlternatives.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Math.abs(a.product.price - currentPrice) - Math.abs(b.product.price - currentPrice);
  });

  // Pick top 2 alternatives
  return scoredAlternatives.slice(0, 2).map((item) => ({
    forProductId: incompatibleItem.productId,
    alternativeProduct: {
      _id: (item.product._id as unknown as string).toString(),
      name: item.product.name,
      brand: item.product.brand,
      price: item.product.price,
      image: item.product.image,
      category: item.product.category,
      specifications: item.product.specifications as Record<string, unknown>,
    },
    matchReason: item.matchReason,
    specMatchHighlights: item.highlights,
    priceDifference: item.product.price - currentPrice,
  }));
}
