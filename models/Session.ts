import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICustomerRequirements {
  rawPrompt?: string;
  deviceType?: string;
  deviceBrand?: string;
  deviceModel?: string;
  category?: string;
  requiredWattage?: number;
  requiredVoltage?: number;
  connectorType?: string;
  chargingProtocol?: string;
  ramGen?: string;
  ramCapacityGb?: number;
  ssdInterface?: string;
  budget?: number;
  intendedUsage?: string;
  missingInfo?: string[];
  isConfirmed?: boolean;
}

export interface ICartItem {
  productId: mongoose.Types.ObjectId | string;
  quantity: number;
  addedAt: Date;
}

export interface ISession extends Document {
  sessionId: string;
  customerRequirements?: ICustomerRequirements;
  cartItems: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const SessionSchema: Schema<ISession> = new Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    customerRequirements: { type: Schema.Types.Mixed, default: {} },
    cartItems: [CartItemSchema],
  },
  {
    timestamps: true,
  }
);

export const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);

export default Session;
