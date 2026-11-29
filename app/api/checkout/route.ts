import { NextResponse } from 'next/server';
import { getSessionIdFromRequest } from '@/lib/session';
import { getSessionData, removeCartItem } from '@/lib/sessionStore';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { Order } from '@/models/Order';
import { AnalyticsEvent } from '@/models/AnalyticsEvent';
import { CheckoutSchema } from '@/lib/validation/schemas';
import crypto from 'crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const body = await req.json().catch(() => ({}));

    CheckoutSchema.parse(body);

    const sessionData = await getSessionData(sessionId);
    const { cartItems, customerRequirements } = sessionData;

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty. Cannot checkout.' }, { status: 400 });
    }

    // Server-side authoritative calculation
    const items = cartItems.map((ci: any) => ({
      productId: ci.product._id?.toString() || ci.product.name,
      name: ci.product.name,
      price: ci.product.price,
      quantity: ci.quantity,
      category: ci.product.category,
    }));

    const totalAmount = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
    const orderNumber = 'CG-ORD-' + crypto.randomBytes(4).toString('hex').toUpperCase();

    let orderId = orderNumber;

    if (isDatabaseConfigured()) {
      try {
        await connectToDatabase();
        const order = await Order.create({
          sessionId,
          items,
          totalAmount,
          compatibilityStatus: 'Verified / Checkout Completed',
          customerRequirements: customerRequirements || {},
        });
        orderId = order._id.toString();

        await AnalyticsEvent.create({
          sessionId,
          eventType: 'checkout_completed',
          metadata: {
            orderId,
            orderNumber,
            totalAmount,
            itemCount: items.length,
          },
        });
      } catch (dbErr) {
        console.warn('Failed to persist order to MongoDB:', (dbErr as Error).message);
      }
    }

    // Clear cart after checkout
    await removeCartItem(sessionId);

    return NextResponse.json({
      success: true,
      message: 'Simulated checkout completed successfully! No payment was processed.',
      order: {
        orderId,
        orderNumber,
        items,
        totalAmount,
        customerName: body.customerName || 'Demo Customer',
        placedAt: new Date().toISOString(),
        isSimulated: true,
      },
    });
  } catch (error) {
    console.error('Checkout API Error:', error);
    return NextResponse.json({ error: 'Checkout processing failed.' }, { status: 500 });
  }
}
