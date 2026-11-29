import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductSpecifications {
  // Power / Charging
  wattage?: number;
  voltage?: number;
  amperage?: number;
  connectorType?: string; // 'USB-C', 'Barrel 4.5mm', 'Slim Tip', 'MagSafe', 'Surface Connect'
  chargingProtocol?: string; // 'PD 3.0', 'Proprietary', 'QC 4.0', 'PPS'
  
  // Memory (RAM)
  ramGen?: string; // 'DDR4', 'DDR5', 'LPDDR5'
  ramFormFactor?: string; // 'SO-DIMM', 'UDIMM'
  ramSpeedMhz?: number;
  ramCapacityGb?: number;

  // Storage (SSD)
  ssdInterface?: string; // 'NVMe PCIe 4.0', 'NVMe PCIe 3.0', 'SATA III'
  ssdFormFactor?: string; // 'M.2 2280', 'M.2 2242', '2.5 inch'
  ssdCapacityGb?: number;

  // Display / Adapters / Hubs
  displayConnector?: string; // 'HDMI 2.1', 'DisplayPort 1.4', 'USB-C DP Alt Mode'
  maxResolution?: string; // '4K@60Hz', '8K@60Hz'
  cableLengthMeters?: number;
  cablePowerRatingWatts?: number;
  upstreamPorts?: string[];
  downstreamPorts?: string[];

  // General
  [key: string]: unknown;
}

export interface IProduct extends Document {
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  specifications: IProductSpecifications;
  compatibleDevices: string[];
  requiredAccessories: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema<IProduct> = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    category: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    stock: { type: Number, required: true, default: 50 },
    specifications: { type: Schema.Types.Mixed, default: {} },
    compatibleDevices: [{ type: String }],
    requiredAccessories: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ category: 1, price: 1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
