import { IProductSpecifications } from '@/models/Product';
import { ICustomerRequirements } from '@/models/Session';
import { IDetectedIssue, IRecommendedAlternative } from '@/models/CartAnalysis';

export interface CartItemToValidate {
  productId: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  quantity: number;
  specifications: IProductSpecifications;
  compatibleDevices?: string[];
  requiredAccessories?: string[];
}

export interface CompatibilityValidationResult {
  overallRiskScore: number; // 0 to 100
  compatibilityStatus: 'Compatible' | 'Needs Verification' | 'Incompatible';
  detectedIssues: IDetectedIssue[];
  missingInformation: string[];
  itemStatuses: Record<string, {
    status: 'Compatible' | 'Needs Verification' | 'Incompatible';
    issues: IDetectedIssue[];
  }>;
}

export interface FullAnalysisResult extends CompatibilityValidationResult {
  recommendedAlternatives: IRecommendedAlternative[];
  aiExplanation: string;
  analysisMode: 'gemini_enhanced' | 'deterministic_fallback';
}
