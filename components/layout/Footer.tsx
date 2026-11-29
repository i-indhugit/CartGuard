import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-white">
                CartGuard AI
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm">
              Prevent wrong purchases before they happen. An intelligent e-commerce pre-purchase
              verification engine combining Gemini reasoning with deterministic hardware rules.
            </p>
            <div className="flex items-center space-x-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Production-ready e-commerce return prevention platform</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Application
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/shop" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Product Catalog
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Smart Cart Verification
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Merchant Analytics
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Architecture & Intelligence Engine
                </Link>
              </li>
            </ul>
          </div>

          {/* 3 Live Demos */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              90-Sec Demonstrations
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  href="/cart?demo=demo-charger"
                  className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center space-x-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>Demo 1: Wrong Charger</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cart?demo=demo-ram"
                  className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center space-x-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>Demo 2: Wrong RAM Gen</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cart?demo=demo-display"
                  className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center space-x-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>Demo 3: Missing Video Adapter</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory exact footer attribution line */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Built by Indhu Priya Yanamala | CartGuard AI
          </p>
          <p className="mt-2 sm:mt-0">
            Next.js App Router • Google Gemini AI • MongoDB Atlas • TypeScript
          </p>
        </div>
      </div>
    </footer>
  );
}
