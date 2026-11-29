import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  category: string;
}

export interface IOrder extends Document {
  sessionId: string;
  items: IOrderItem[];
  totalAmount: number;
  compatibilityStatus: string;
  customerRequirements?: Record<string, unknown>;
  createdAt: Date;
}

const OrderSchema: Schema<IOrder> = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    items: [{ type: Schema.Types.Mixed, required: true }],
    totalAmount: { type: Number, required: true },
    compatibilityStatus: { type: String, required: true },
    customerRequirements: { type: Schema.Types.Mixed },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

OrderSchema.index({ sessionId: 1, createdAt: -1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;
