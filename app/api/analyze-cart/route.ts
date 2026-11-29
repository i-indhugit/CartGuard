import { NextResponse } from 'next/server';
import { getSessionIdFromRequest } from '@/lib/session';
import { getSessionData } from '@/lib/sessionStore';
import { runDeterministicValidation } from '@/lib/compatibility/engine';
import { findCompatibleAlternatives } from '@/lib/recommendations/finder';
import { generateAIPurchaseExplanation } from '@/lib/gemini';
import { CartItemToValidate, FullAnalysisResult } from '@/lib/compatibility/types';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { CartAnalysis, IRecommendedAlternative } from '@/models/CartAnalysis';
import { AnalyticsEvent } from '@/models/AnalyticsEvent';
import { ICustomerRequirements } from '@/models/Session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const sessionData = await getSessionData(sessionId);

    const { cartItems, customerRequirements } = sessionData;

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({
        success: true,
        analysis: {
          overallRiskScore: 0,
          compatibilityStatus: 'Compatible',
          detectedIssues: [],
          missingInformation: [],
          recommendedAlternatives: [],
          aiExplanation: 'Your cart is empty. Add products to test compatibility against your device profile.',
          analysisMode: 'deterministic_fallback',
          itemStatuses: {},
        },
      });
    }

    // Map to CartItemToValidate format
    const itemsToValidate: CartItemToValidate[] = cartItems.map((ci: any) => ({
      productId: ci.product._id?.toString() || ci.product.name,
      name: ci.product.name,
      brand: ci.product.brand,
      category: ci.product.category,
      price: ci.product.price,
      quantity: ci.quantity,
      specifications: ci.product.specifications || {},
      compatibleDevices: ci.product.compatibleDevices || [],
      requiredAccessories: ci.product.requiredAccessories || [],
    }));

    // 1. Run deterministic rule validation
    const validationResult = runDeterministicValidation(
      itemsToValidate,
      customerRequirements as ICustomerRequirements
    );

    // 2. Discover verified alternatives for incompatible items or missing accessories
    const recommendedAlternatives: IRecommendedAlternative[] = [];
    const incompatibleItems = itemsToValidate.filter(
      (item) => validationResult.itemStatuses[item.productId]?.status === 'Incompatible'
    );

    for (const incompItem of incompatibleItems) {
      const itemIssues = validationResult.itemStatuses[incompItem.productId]?.issues || [];
      const alts = await findCompatibleAlternatives(
        incompItem,
        itemIssues,
        customerRequirements as ICustomerRequirements,
        itemsToValidate
      );
      recommendedAlternatives.push(...alts);
    }

    // 3. Generate AI explanation via Gemini (with graceful rule fallback)
    const { explanation, mode } = await generateAIPurchaseExplanation(
      itemsToValidate,
      validationResult,
      customerRequirements as ICustomerRequirements,
      recommendedAlternatives
    );

    const fullAnalysis: FullAnalysisResult = {
      ...validationResult,
      recommendedAlternatives,
      aiExplanation: explanation,
      analysisMode: mode,
    };

    // 4. Persist analysis & log analytics in MongoDB Atlas if connected
    if (isDatabaseConfigured()) {
      try {
        await connectToDatabase();
        await CartAnalysis.create({
          sessionId,
          customerRequirements: customerRequirements || {},
          cartSnapshot: itemsToValidate.map((i) => ({
            productId: i.productId,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            category: i.category,
            specifications: i.specifications,
          })),
          overallRiskScore: fullAnalysis.overallRiskScore,
          compatibilityStatus: fullAnalysis.compatibilityStatus,
          detectedIssues: fullAnalysis.detectedIssues,
          recommendedAlternatives: fullAnalysis.recommendedAlternatives,
          analysisMode: fullAnalysis.analysisMode,
          aiExplanation: fullAnalysis.aiExplanation,
        });

        // Event: cart_analyzed
        await AnalyticsEvent.create({
          sessionId,
          eventType: 'cart_analyzed',
          metadata: {
            riskScore: fullAnalysis.overallRiskScore,
            status: fullAnalysis.compatibilityStatus,
            issuesCount: fullAnalysis.detectedIssues.length,
          },
        });

        if (fullAnalysis.detectedIssues.length > 0) {
          await AnalyticsEvent.create({
            sessionId,
            eventType: 'incompatibility_detected',
            metadata: {
              issues: fullAnalysis.detectedIssues.map((i) => i.issueType),
            },
          });
        }
      } catch (dbErr) {
        console.warn('Failed to persist cart analysis to MongoDB:', (dbErr as Error).message);
      }
    }

    return NextResponse.json({
      success: true,
      analysis: fullAnalysis,
      dataSource: sessionData.dataSource,
    });
  } catch (error) {
    console.error('Analyze Cart API Error:', error);
    return NextResponse.json(
      { error: 'An error occurred while analyzing the shopping cart.' },
      { status: 500 }
    );
  }
}
