import mongoose, { Schema, Document, Model } from 'mongoose';

export type EventType =
  | 'product_viewed'
  | 'product_added'
  | 'cart_analyzed'
  | 'incompatibility_detected'
  | 'alternative_accepted'
  | 'product_removed'
  | 'checkout_completed';

export interface IAnalyticsEvent extends Document {
  sessionId: string;
  eventType: EventType;
  productId?: string;
  category?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const AnalyticsEventSchema: Schema<IAnalyticsEvent> = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    eventType: {
      type: String,
      required: true,
      enum: [
        'product_viewed',
        'product_added',
        'cart_analyzed',
        'incompatibility_detected',
        'alternative_accepted',
        'product_removed',
        'checkout_completed',
      ],
      index: true,
    },
    productId: { type: String },
    category: { type: String, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

AnalyticsEventSchema.index({ eventType: 1, createdAt: -1 });
AnalyticsEventSchema.index({ sessionId: 1, eventType: 1 });

export const AnalyticsEvent: Model<IAnalyticsEvent> =
  mongoose.models.AnalyticsEvent ||
  mongoose.model<IAnalyticsEvent>('AnalyticsEvent', AnalyticsEventSchema);

export default AnalyticsEvent;
