import { NextResponse } from 'next/server';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { Product } from '@/models/Product';
import { sampleProducts } from '@/data/demoCatalog';
import mongoose from 'mongoose';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!isDatabaseConfigured()) {
      const idx = parseInt(id.replace('demo_prod_', ''), 10) - 1;
      const found = sampleProducts[idx] || sampleProducts.find((p) => p.name.toLowerCase().includes(id.toLowerCase()));
      if (!found) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }
      return NextResponse.json({
        product: { ...found, _id: id },
        dataSource: 'local_demo_catalog',
      });
    }

    await connectToDatabase();

    let product = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id).lean();
    } else {
      product = await Product.findOne({ name: new RegExp(id, 'i') }).lean();
    }

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product, dataSource: 'mongodb' });
  } catch (error) {
    console.error('Product Details API Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve product details.' },
      { status: 500 }
    );
  }
}
