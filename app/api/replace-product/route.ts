import { NextResponse } from 'next/server';
import { getSessionIdFromRequest } from '@/lib/session';
import { ReplaceProductSchema } from '@/lib/validation/schemas';
import { removeCartItem, addItemToCart, getSessionData } from '@/lib/sessionStore';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { AnalyticsEvent } from '@/models/AnalyticsEvent';
import { runDeterministicValidation } from '@/lib/compatibility/engine';
import { findCompatibleAlternatives } from '@/lib/recommendations/finder';
import { generateAIPurchaseExplanation } from '@/lib/gemini';
import { CartItemToValidate, FullAnalysisResult } from '@/lib/compatibility/types';
import { ICustomerRequirements } from '@/models/Session';
import { CartAnalysis } from '@/models/CartAnalysis';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const body = await req.json();

    const parse = ReplaceProductSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ error: 'Invalid product replacement payload' }, { status: 400 });
    }

    const { oldProductId, newProductId } = parse.data;

    // 1. Swap products in cart
    await removeCartItem(sessionId, oldProductId);
    await addItemToCart(sessionId, newProductId, 1);

    // 2. Log event in MongoDB
    if (isDatabaseConfigured()) {
      try {
        await connectToDatabase();
        await AnalyticsEvent.create({
          sessionId,
          eventType: 'alternative_accepted',
          productId: newProductId,
          metadata: { replacedProductId: oldProductId },
        });
      } catch {
        // non-blocking
      }
    }

    // 3. Immediately re-analyze updated cart
    const sessionData = await getSessionData(sessionId);
    const { cartItems, customerRequirements } = sessionData;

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

    const validationResult = runDeterministicValidation(
      itemsToValidate,
      customerRequirements as ICustomerRequirements
    );

    const recommendedAlternatives = [];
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

    const { explanation, mode } = await generateAIPurchaseExplanation(
      itemsToValidate,
      validationResult,
      customerRequirements as ICustomerRequirements,
      recommendedAlternatives
    );

    const reanalysis: FullAnalysisResult = {
      ...validationResult,
      recommendedAlternatives,
      aiExplanation: explanation,
      analysisMode: mode,
    };

    if (isDatabaseConfigured()) {
      try {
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
          overallRiskScore: reanalysis.overallRiskScore,
          compatibilityStatus: reanalysis.compatibilityStatus,
          detectedIssues: reanalysis.detectedIssues,
          recommendedAlternatives: reanalysis.recommendedAlternatives,
          analysisMode: reanalysis.analysisMode,
          aiExplanation: reanalysis.aiExplanation,
        });
      } catch {
        // ignore
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Product successfully replaced and cart re-analyzed.',
      cartItems: sessionData.cartItems,
      analysis: reanalysis,
    });
  } catch (error) {
    console.error('Replace Product API Error:', error);
    return NextResponse.json({ error: 'Failed to replace product in cart.' }, { status: 500 });
  }
}
