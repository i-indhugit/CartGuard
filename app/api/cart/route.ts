import { NextResponse } from 'next/server';
import { getSessionIdFromRequest } from '@/lib/session';
import {
  getSessionData,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  updateSessionRequirements,
} from '@/lib/sessionStore';
import { AddToCartSchema, UpdateCartSchema } from '@/lib/validation/schemas';
import { AnalyticsEvent } from '@/models/AnalyticsEvent';
import { isDatabaseConfigured, connectToDatabase } from '@/lib/mongodb';
import { DEMO_SCENARIOS } from '@/data/demoScenarios';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const data = await getSessionData(sessionId);

    return NextResponse.json({
      success: true,
      sessionId,
      customerRequirements: data.customerRequirements,
      cartItems: data.cartItems,
      dataSource: data.dataSource,
    });
  } catch (error) {
    console.error('Cart GET Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve cart data.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const body = await req.json();

    // Check if this is a demo scenario loader
    if (body.action === 'load_demo') {
      const scenarioId = body.scenarioId;
      const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
      if (!scenario) {
        return NextResponse.json({ error: 'Scenario not found' }, { status: 404 });
      }

      // Clear existing cart
      await removeCartItem(sessionId);

      // Set customer requirements
      await updateSessionRequirements(sessionId, {
        rawPrompt: `I need accessories for my ${scenario.device.brand} ${scenario.device.model}.`,
        deviceType: scenario.device.category,
        deviceBrand: scenario.device.brand,
        deviceModel: scenario.device.model,
        ...scenario.device.specs,
        isConfirmed: true,
      });

      // Add the demo scenario's incompatible product
      // Find product in DB or sample
      let targetProductId = 'demo_prod_1';
      if (isDatabaseConfigured()) {
        await connectToDatabase();
        const { Product } = await import('@/models/Product');
        const prod = await Product.findOne({ name: scenario.incompatibleProduct.name });
        if (prod) targetProductId = prod._id.toString();
      }

      await addItemToCart(sessionId, targetProductId, 1);
      const updated = await getSessionData(sessionId);

      return NextResponse.json({
        success: true,
        message: `Loaded ${scenario.title}`,
        sessionId,
        customerRequirements: updated.customerRequirements,
        cartItems: updated.cartItems,
      });
    }

    // Check if updating requirements
    if (body.action === 'update_requirements') {
      const updatedRequirements = await updateSessionRequirements(sessionId, body.requirements || {});
      return NextResponse.json({
        success: true,
        requirements: updatedRequirements,
      });
    }

    // Standard Add to Cart
    const parse = AddToCartSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json(
        { error: 'Invalid product details provided.', details: parse.error.format() },
        { status: 400 }
      );
    }

    const { productId, quantity } = parse.data;
    const updated = await addItemToCart(sessionId, productId, quantity);

    // Track analytics event asynchronously
    if (isDatabaseConfigured()) {
      try {
        await connectToDatabase();
        await AnalyticsEvent.create({
          sessionId,
          eventType: 'product_added',
          productId,
          metadata: { quantity },
        });
      } catch {
        // non-blocking analytics
      }
    }

    return NextResponse.json({
      success: true,
      sessionId,
      cartItems: updated.cartItems,
      customerRequirements: updated.customerRequirements,
    });
  } catch (error) {
    console.error('Cart POST Error:', error);
    return NextResponse.json({ error: 'Failed to update shopping cart.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const body = await req.json();

    const parse = UpdateCartSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ error: 'Invalid quantity payload' }, { status: 400 });
    }

    const { productId, quantity } = parse.data;
    const updated = await updateCartItemQuantity(sessionId, productId, quantity);

    return NextResponse.json({
      success: true,
      cartItems: updated.cartItems,
    });
  } catch (error) {
    console.error('Cart PATCH Error:', error);
    return NextResponse.json({ error: 'Failed to update item quantity.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId') || undefined;

    const updated = await removeCartItem(sessionId, productId);

    if (isDatabaseConfigured() && productId) {
      try {
        await connectToDatabase();
        await AnalyticsEvent.create({
          sessionId,
          eventType: 'product_removed',
          productId,
        });
      } catch {
        // ignore
      }
    }

    return NextResponse.json({
      success: true,
      cartItems: updated.cartItems,
    });
  } catch (error) {
    console.error('Cart DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to remove product from cart.' }, { status: 500 });
  }
}
