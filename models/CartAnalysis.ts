import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDetectedIssue {
  productId: string;
  productName: string;
  issueType:
    | 'wattage_mismatch'
    | 'voltage_mismatch'
    | 'connector_mismatch'
    | 'protocol_mismatch'
    | 'ram_gen_mismatch'
    | 'ram_form_factor_mismatch'
    | 'ram_capacity_limit'
    | 'ssd_interface_mismatch'
    | 'ssd_form_factor_mismatch'
    | 'display_port_mismatch'
    | 'missing_accessory'
    | 'budget_exceeded'
    | 'missing_specifications'
    | 'duplicate_item';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  conflictingSpecs: {
    required?: string | number;
    actual?: string | number;
  };
  actionableAdvice: string;
}

export interface IRecommendedAlternative {
  forProductId: string;
  alternativeProduct: {
    _id: string;
    name: string;
    brand: string;
    price: number;
    image: string;
    category: string;
    specifications: Record<string, unknown>;
  };
  matchReason: string;
  specMatchHighlights: string[];
  priceDifference: number; // positive = more expensive, negative = cheaper
}

export interface ICartAnalysis extends Document {
  sessionId: string;
  customerRequirements: Record<string, unknown>;
  cartSnapshot: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    category: string;
    specifications: Record<string, unknown>;
  }>;
  overallRiskScore: number; // 0 to 100 heuristic indicator
  compatibilityStatus: 'Compatible' | 'Needs Verification' | 'Incompatible';
  detectedIssues: IDetectedIssue[];
  recommendedAlternatives: IRecommendedAlternative[];
  analysisMode: 'gemini_enhanced' | 'deterministic_fallback';
  aiExplanation?: string;
  createdAt: Date;
}

const CartAnalysisSchema: Schema<ICartAnalysis> = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    customerRequirements: { type: Schema.Types.Mixed, default: {} },
    cartSnapshot: [{ type: Schema.Types.Mixed }],
    overallRiskScore: { type: Number, required: true, min: 0, max: 100 },
    compatibilityStatus: {
      type: String,
      required: true,
      enum: ['Compatible', 'Needs Verification', 'Incompatible'],
    },
    detectedIssues: [{ type: Schema.Types.Mixed }],
    recommendedAlternatives: [{ type: Schema.Types.Mixed }],
    analysisMode: {
      type: String,
      required: true,
      enum: ['gemini_enhanced', 'deterministic_fallback'],
    },
    aiExplanation: { type: String },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

CartAnalysisSchema.index({ sessionId: 1, createdAt: -1 });

export const CartAnalysis: Model<ICartAnalysis> =
  mongoose.models.CartAnalysis ||
  mongoose.model<ICartAnalysis>('CartAnalysis', CartAnalysisSchema);

export default CartAnalysis;
