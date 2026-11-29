import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDeviceSpecifications {
  requiredWattage?: number;
  requiredVoltage?: number;
  chargingConnector?: string;
  chargingProtocol?: string;
  supportedRamGen?: string;
  ramFormFactor?: string;
  ramSlots?: number;
  maxRamCapacityGb?: number;
  ssdInterface?: string;
  ssdFormFactor?: string;
  displayOutputPorts?: string[];
  nativePorts?: string[];
  [key: string]: unknown;
}

export interface IDevice {
  brand: string;
  model: string;
  category: string; // 'Laptop', 'Desktop', 'Tablet', 'Smartphone'
  specifications: IDeviceSpecifications;
  supportedAccessories: string[];
  createdAt?: Date;
}

const DeviceSchema: Schema<IDevice> = new Schema(
  {
    brand: { type: String, required: true, trim: true, index: true },
    model: { type: String, required: true, trim: true, index: true },
    category: { type: String, required: true, trim: true },
    specifications: { type: Schema.Types.Mixed, default: {} },
    supportedAccessories: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

DeviceSchema.index({ brand: 1, model: 1 }, { unique: true });

export const Device: Model<IDevice> =
  mongoose.models.Device || mongoose.model<IDevice>('Device', DeviceSchema);

export default Device;
