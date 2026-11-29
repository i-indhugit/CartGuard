export interface DemoScenario {
  id: string;
  title: string;
  tagline: string;
  device: {
    brand: string;
    model: string;
    category: string;
    specs: {
      requiredWattage?: number;
      requiredVoltage?: number;
      connectorType?: string;
      ramGen?: string;
      ramCapacityGb?: number;
      ssdInterface?: string;
      budget?: number;
    };
  };
  incompatibleProduct: {
    name: string;
    brand: string;
    category: string;
    price: number;
    image: string;
    specs: Record<string, unknown>;
  };
  issueHeadline: string;
  expectedIssueType: string;
  alternativeProduct: {
    name: string;
    brand: string;
    category: string;
    price: number;
    image: string;
    specs: Record<string, unknown>;
  };
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'demo-charger',
    title: 'Demo 1: Wrong Laptop Charger',
    tagline: 'Underpowered 65W USB-C charger added to a 135W Lenovo Legion gaming laptop.',
    device: {
      brand: 'Lenovo',
      model: 'Legion 5 Pro',
      category: 'Laptop',
      specs: {
        requiredWattage: 135,
        requiredVoltage: 20.0,
        connectorType: 'Slim Tip',
        budget: 3500,
      },
    },
    incompatibleProduct: {
      name: 'Universal 65W USB-C Travel Charger',
      brand: 'VoltFast',
      category: 'Laptop chargers',
      price: 1899,
      image: 'https://images.unsplash.com/photo-1610492461142-6e93149ca696?w=600&auto=format&fit=crop&q=80',
      specs: {
        wattage: 65,
        voltage: 20.0,
        amperage: 3.25,
        connectorType: 'USB-C',
        chargingProtocol: 'PD 3.0',
      },
    },
    issueHeadline: 'Insufficient Power (65W vs 135W) & Connector Incompatibility (USB-C vs Slim Tip)',
    expectedIssueType: 'connector_mismatch',
    alternativeProduct: {
      name: 'Lenovo Original 135W Slim-Tip AC Power Adapter',
      brand: 'Lenovo',
      category: 'Laptop chargers',
      price: 3299,
      image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&auto=format&fit=crop&q=80',
      specs: {
        wattage: 135,
        voltage: 20.0,
        amperage: 6.75,
        connectorType: 'Slim Tip',
        chargingProtocol: 'Proprietary Lenovo DC',
      },
    },
  },
  {
    id: 'demo-ram',
    title: 'Demo 2: Wrong Laptop RAM',
    tagline: 'DDR4 memory module chosen for DDR5-only ASUS ROG Zephyrus laptop.',
    device: {
      brand: 'Asus',
      model: 'ROG Zephyrus G14',
      category: 'Laptop',
      specs: {
        ramGen: 'DDR5',
        ramCapacityGb: 32,
        budget: 4500,
      },
    },
    incompatibleProduct: {
      name: 'Corsair Vengeance 16GB DDR4 SO-DIMM 3200MHz',
      brand: 'Corsair',
      category: 'RAM',
      price: 2699,
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
      specs: {
        ramGen: 'DDR4',
        ramFormFactor: 'SO-DIMM',
        ramSpeedMhz: 3200,
        ramCapacityGb: 16,
      },
    },
    issueHeadline: 'RAM Generation Architecture Incompatibility (DDR4 vs DDR5)',
    expectedIssueType: 'ram_gen_mismatch',
    alternativeProduct: {
      name: 'Crucial 16GB DDR5 4800MHz SO-DIMM Laptop RAM',
      brand: 'Crucial',
      category: 'RAM',
      price: 3899,
      image: 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=600&auto=format&fit=crop&q=80',
      specs: {
        ramGen: 'DDR5',
        ramFormFactor: 'SO-DIMM',
        ramSpeedMhz: 4800,
        ramCapacityGb: 16,
      },
    },
  },
  {
    id: 'demo-display',
    title: 'Demo 3: Missing Display Accessory',
    tagline: 'HDMI 4K monitor purchased for a USB-C/Thunderbolt-only MacBook Air without required video adapter.',
    device: {
      brand: 'Apple',
      model: 'MacBook Air M2',
      category: 'Laptop',
      specs: {
        connectorType: 'USB-C',
        budget: 50000,
      },
    },
    incompatibleProduct: {
      name: 'Dell UltraSharp 27-inch 4K UHD USB-C Monitor (U2723QE)',
      brand: 'Dell',
      category: 'Monitors',
      price: 46999,
      image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
      specs: {
        displayConnector: 'HDMI 2.0 / DisplayPort 1.4',
        maxResolution: '4K@60Hz',
      },
    },
    issueHeadline: 'Missing Video Bridge: USB-C to 4K HDMI cable required to connect monitor',
    expectedIssueType: 'missing_accessory',
    alternativeProduct: {
      name: 'Anker USB-C to 4K HDMI 60Hz Braided Cable (1.8m)',
      brand: 'Anker',
      category: 'Display adapters',
      price: 1499,
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
      specs: {
        displayConnector: 'USB-C to HDMI',
        maxResolution: '4K@60Hz',
        cableLengthMeters: 1.8,
      },
    },
  },
];
