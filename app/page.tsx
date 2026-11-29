import React from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Cpu,
  Layers,
  BarChart3,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { DEMO_SCENARIOS } from '@/data/demoScenarios';

export default function HomePage() {
  return (
    <div className="flex flex-col space-y-16 sm:space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 sm:pt-20 lg:pt-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.blue.100),theme(colors.slate.50))] dark:bg-[radial-gradient(45rem_50rem_at_top,theme(colors.blue.950),theme(colors.slate.950))] opacity-70" />
        
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs sm:text-sm font-semibold shadow-sm animate-pulse">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>AI Pre-Purchase Verification Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Prevent wrong purchases{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-300">
              before they happen.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
            CartGuard AI analyzes customer device requirements, identifies technical
            incompatibilities, alerts you to missing cables & adapters, and recommends verified
            alternatives before checkout.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/cart?demo=demo-charger"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch 90-Sec Live Demo</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors shadow-sm"
            >
              <Search className="w-4 h-4" />
              <span>Explore Products</span>
            </Link>

            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-semibold border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Merchant Analytics</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">35%+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Avoidable Return Reduction
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">&lt; 90s</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Demonstration Verification
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">100%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Deterministic Rule Guardrail
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-2xl font-bold text-amber-500 dark:text-amber-400">₹850</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Est. Savings per Saved Return
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Prominent Live Demos Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full">
            <Zap className="w-3.5 h-3.5" />
            <span>Interactive Buildathon Scenarios</span>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            Try the 3 Live Demonstration Scenarios
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Click any scenario to immediately load the customer profile, populate the cart with an
            incompatible item, and watch CartGuard AI diagnose the mismatch and recommend the verified fix.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_SCENARIOS.map((scenario, index) => (
            <div
              key={scenario.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-600" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                    Scenario 0{index + 1}
                  </span>
                  <span className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Incompatibility Test</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    {scenario.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {scenario.tagline}
                  </p>
                </div>

                {/* Device & Conflict Details */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Customer Device:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {scenario.device.brand} {scenario.device.model}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cart Addition:</span>
                    <span className="font-semibold text-rose-600 dark:text-rose-400 truncate max-w-[170px]">
                      {scenario.incompatibleProduct.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fix Recommendation:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-[170px]">
                      {scenario.alternativeProduct.name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <Link
                  href={`/cart?demo=${scenario.id}`}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Run Scenario {index + 1} in Cart</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture & How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 overflow-hidden relative shadow-xl">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
          
          <div className="max-w-3xl space-y-3 mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
              CartGuard Intelligence Engine
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Hybrid Reasoning: Gemini LLM + Deterministic Hardware Rules
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              LLMs can hallucinate; hardware specifications cannot be guessed. CartGuard enforces a strict
              two-tier architecture: deterministic validation guarantees mathematical precision, while
              Gemini provides human-intelligible explanation and intent extraction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-bold text-base text-white">Natural Language Intake</h3>
              <p className="text-xs text-slate-300">
                Customer inputs requirements in plain language. Gemini structures them into verified Zod
                schema parameters.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-bold text-base text-white">Deterministic Rules</h3>
              <p className="text-xs text-slate-300">
                Hardware checks for connector pins, wattage deficit, RAM DDR generation, and video protocol
                mismatches.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-bold text-base text-white">Verified Alternatives</h3>
              <p className="text-xs text-slate-300">
                Recommended alternatives are queried strictly from MongoDB catalog. No hallucinated
                SKUs or invalid prices.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                4
              </div>
              <h3 className="font-bold text-base text-white">Merchant Value</h3>
              <p className="text-xs text-slate-300">
                Drastically cuts avoidable return logistics, customer frustration, and restocking expenses
                with real-time analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Ready to experience pre-purchase verification?
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          Explore the live catalog, add products to test your custom device specifications, or run the
          merchant analytics dashboard.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/cart"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Open Smart Cart</span>
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <Cpu className="w-4 h-4" />
            <span>Read Architecture Docs</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
