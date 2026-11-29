'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ShoppingCart,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load product');
        }
        setProduct(data.product);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      setIsAdding(true);
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
        }),
      });

      if (!res.ok) throw new Error('Failed to add product to cart');

      toast.success(`Added "${product.name}" to cart`, {
        description: 'Verify compatibility against your device in Smart Cart.',
        action: {
          label: 'Open Cart',
          onClick: () => router.push('/cart'),
        },
      });

      window.dispatchEvent(new Event('cart-updated'));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
            <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Product Not Found</h2>
        <p className="text-sm text-slate-500">{error || 'This product does not exist in our catalog.'}</p>
        <Link
          href="/shop"
          className="inline-flex items-center space-x-2 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Catalog</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Button */}
      <Link
        href="/shop"
        className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Product Catalog</span>
      </Link>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Product Image */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm overflow-hidden flex items-center justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-80 sm:h-96 object-cover rounded-2xl"
          />
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                {product.category}
              </span>
              <span className="text-xs font-semibold text-slate-500">{product.brand}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {product.name}
            </h1>
            <p className="text-3xl font-black text-blue-600 dark:text-blue-400">
              ₹{product.price.toLocaleString('en-IN')}
            </p>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {product.description}
          </p>

          {/* CartGuard Pre-Purchase Assurance Badge */}
          <div className="p-4 rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/40 flex items-start space-x-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold text-blue-900 dark:text-blue-200">
                Protected by CartGuard AI Intelligence Engine
              </p>
              <p className="text-blue-700 dark:text-blue-300">
                Add this product to your cart to verify voltage, wattage, memory notch pins, and required
                cables before committing to checkout.
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleAddToCart}
              disabled={isAdding}
              className="flex-1 flex items-center justify-center space-x-2 py-3.5 px-6 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white shadow-md transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isAdding ? 'Adding to Cart...' : 'Add to Cart & Verify'}</span>
            </button>
            <Link
              href="/cart"
              className="px-5 py-3.5 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs shadow-sm transition-colors"
            >
              View Cart
            </Link>
          </div>

          {/* Stock & Genuine Guarantee */}
          <div className="flex items-center space-x-4 text-xs text-slate-500">
            <span className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>In Stock ({product.stock} units)</span>
            </span>
            <span>• 100% Genuine Certified</span>
            <span>• 7-Day Replacement</span>
          </div>
        </div>
      </div>

      {/* Specifications Grid */}
      <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
        <div className="flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Technical Hardware Specifications
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          {Object.entries(product.specifications || {}).map(([key, val]) => (
            <div
              key={key}
              className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800"
            >
              <span className="text-slate-400 block capitalize font-medium mb-1">
                {key.replace(/([A-Z])/g, ' $1')}
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                {String(val)}
              </span>
            </div>
          ))}
        </div>

        {/* Known Compatible Devices */}
        {product.compatibleDevices && product.compatibleDevices.length > 0 && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Tested & Certified Device Models
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.compatibleDevices.map((dev: string) => (
                <span
                  key={dev}
                  className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-medium"
                >
                  ✓ {dev}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
