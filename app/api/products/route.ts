import { NextResponse } from 'next/server';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { Product } from '@/models/Product';
import { sampleProducts } from '@/data/demoCatalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search')?.trim();
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
    const sort = searchParams.get('sort') || 'name_asc';

    if (!isDatabaseConfigured()) {
      // In-memory fallback for local demo when MongoDB URI is unset
      let list = [...sampleProducts].map((p, idx) => ({
        ...p,
        _id: `demo_prod_${idx + 1}`,
      }));

      if (category && category !== 'All') {
        list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(s) ||
            p.brand.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s)
        );
      }
      if (minPrice !== undefined) {
        list = list.filter((p) => p.price >= minPrice);
      }
      if (maxPrice !== undefined) {
        list = list.filter((p) => p.price <= maxPrice);
      }

      if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
      else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
      else list.sort((a, b) => a.name.localeCompare(b.name));

      return NextResponse.json({
        products: list,
        total: list.length,
        dataSource: 'local_demo_catalog',
        message: 'MongoDB URI not configured. Showing demonstration catalog.',
      });
    }

    await connectToDatabase();

    const query: Record<string, unknown> = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) (query.price as Record<string, number>).$gte = minPrice;
      if (maxPrice !== undefined) (query.price as Record<string, number>).$lte = maxPrice;
    }

    let sortOptions: Record<string, 1 | -1> = { name: 1 };
    if (sort === 'price_asc') sortOptions = { price: 1 };
    else if (sort === 'price_desc') sortOptions = { price: -1 };
    else if (sort === 'newest') sortOptions = { createdAt: -1 };

    const products = await Product.find(query).sort(sortOptions).lean();

    return NextResponse.json({
      products,
      total: products.length,
      dataSource: 'mongodb',
    });
  } catch (error) {
    console.error('Products API Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve products. Please verify database connectivity.' },
      { status: 500 }
    );
  }
}
