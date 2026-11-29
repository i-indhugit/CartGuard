import { connectToDatabase, isDatabaseConfigured } from './mongodb';
import { Session, ISession } from '@/models/Session';
import { Product } from '@/models/Product';
import { sampleProducts } from '@/data/demoCatalog';
import mongoose from 'mongoose';

// Fallback in-memory session storage for testing/unconfigured DB
const memorySessionStore = new Map<string, {
  customerRequirements: Record<string, unknown>;
  cartItems: Array<{
    productId: string;
    quantity: number;
    addedAt: Date;
  }>;
}>();

export async function getSessionData(sessionId: string) {
  if (!isDatabaseConfigured()) {
    const mem = memorySessionStore.get(sessionId) || {
      customerRequirements: {},
      cartItems: [],
    };
    memorySessionStore.set(sessionId, mem);

    // Resolve products from sample catalog
    const populatedItems = mem.cartItems.map((ci) => {
      const idx = parseInt(ci.productId.replace('demo_prod_', ''), 10) - 1;
      const prod = sampleProducts[idx] || sampleProducts.find((p) => p.name === ci.productId);
      return {
        product: prod ? { ...prod, _id: ci.productId } : null,
        quantity: ci.quantity,
        addedAt: ci.addedAt,
      };
    }).filter((ci) => ci.product !== null);

    return {
      sessionId,
      customerRequirements: mem.customerRequirements,
      cartItems: populatedItems,
      dataSource: 'local_memory_fallback',
    };
  }

  await connectToDatabase();
  let session: any = await Session.findOne({ sessionId }).populate('cartItems.productId').lean();

  if (!session) {
    const created = await Session.create({
      sessionId,
      customerRequirements: {},
      cartItems: [],
    });
    session = created.toObject();
  }

  const populatedItems = (session.cartItems || []).map((ci: any) => ({
    product: ci.productId,
    quantity: ci.quantity,
    addedAt: ci.addedAt,
  })).filter((ci: any) => ci.product !== null);

  return {
    sessionId,
    customerRequirements: session.customerRequirements || {},
    cartItems: populatedItems,
    dataSource: 'mongodb',
  };
}

export async function updateSessionRequirements(sessionId: string, requirements: Record<string, unknown>) {
  if (!isDatabaseConfigured()) {
    const mem = memorySessionStore.get(sessionId) || { customerRequirements: {}, cartItems: [] };
    mem.customerRequirements = { ...mem.customerRequirements, ...requirements };
    memorySessionStore.set(sessionId, mem);
    return mem.customerRequirements;
  }

  await connectToDatabase();
  const session = await Session.findOneAndUpdate(
    { sessionId },
    { $set: { customerRequirements: requirements } },
    { new: true, upsert: true }
  ).lean();

  return session.customerRequirements;
}

export async function addItemToCart(sessionId: string, productId: string, quantity = 1) {
  if (!isDatabaseConfigured()) {
    const mem = memorySessionStore.get(sessionId) || { customerRequirements: {}, cartItems: [] };
    const existing = mem.cartItems.find((i) => i.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      mem.cartItems.push({ productId, quantity, addedAt: new Date() });
    }
    memorySessionStore.set(sessionId, mem);
    return getSessionData(sessionId);
  }

  await connectToDatabase();
  const session = await Session.findOne({ sessionId });
  if (!session) {
    await Session.create({
      sessionId,
      cartItems: [{ productId, quantity, addedAt: new Date() }],
    });
  } else {
    const existingIndex = session.cartItems.findIndex(
      (item) => item.productId.toString() === productId
    );
    if (existingIndex > -1) {
      session.cartItems[existingIndex].quantity += quantity;
    } else {
      session.cartItems.push({
        productId: new mongoose.Types.ObjectId(productId),
        quantity,
        addedAt: new Date(),
      });
    }
    await session.save();
  }

  return getSessionData(sessionId);
}

export async function updateCartItemQuantity(sessionId: string, productId: string, quantity: number) {
  if (!isDatabaseConfigured()) {
    const mem = memorySessionStore.get(sessionId) || { customerRequirements: {}, cartItems: [] };
    if (quantity <= 0) {
      mem.cartItems = mem.cartItems.filter((i) => i.productId !== productId);
    } else {
      const existing = mem.cartItems.find((i) => i.productId === productId);
      if (existing) existing.quantity = quantity;
    }
    memorySessionStore.set(sessionId, mem);
    return getSessionData(sessionId);
  }

  await connectToDatabase();
  const session = await Session.findOne({ sessionId });
  if (!session) return getSessionData(sessionId);

  if (quantity <= 0) {
    session.cartItems = session.cartItems.filter(
      (item) => item.productId.toString() !== productId
    );
  } else {
    const existing = session.cartItems.find((item) => item.productId.toString() === productId);
    if (existing) {
      existing.quantity = quantity;
    }
  }
  await session.save();
  return getSessionData(sessionId);
}

export async function removeCartItem(sessionId: string, productId?: string) {
  if (!isDatabaseConfigured()) {
    const mem = memorySessionStore.get(sessionId) || { customerRequirements: {}, cartItems: [] };
    if (!productId) {
      mem.cartItems = [];
    } else {
      mem.cartItems = mem.cartItems.filter((i) => i.productId !== productId);
    }
    memorySessionStore.set(sessionId, mem);
    return getSessionData(sessionId);
  }

  await connectToDatabase();
  if (!productId) {
    await Session.findOneAndUpdate({ sessionId }, { $set: { cartItems: [] } });
  } else {
    await Session.findOneAndUpdate(
      { sessionId },
      { $pull: { cartItems: { productId: new mongoose.Types.ObjectId(productId) } } }
    );
  }
  return getSessionData(sessionId);
}
