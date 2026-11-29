import React from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  Cpu,
  Layers,
  Database,
  Sparkles,
  CheckCircle2,
  Lock,
  Server,
  Zap,
  ArrowRight,
  TrendingDown,
  FileCode2,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="space-y-3 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Product Overview & System Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          CartGuard AI Architecture
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Prevent wrong purchases before they happen. An end-to-end engineered intelligence platform
          uniting Google Gemini reasoning with deterministic hardware rules.
        </p>
      </div>

      {/* Problem & Solution Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl border border-rose-200 dark:border-rose-950/80 bg-rose-50/40 dark:bg-rose-950/20 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
            !
          </div>
          <h2 className="text-lg font-bold text-rose-950 dark:text-rose-200">
            The E-Commerce Electronics Return Crisis
          </h2>
          <p className="text-xs sm:text-sm text-rose-900/80 dark:text-rose-300 leading-relaxed">
            In modern consumer electronics e-commerce, <strong>20% to 25% of all orders are returned</strong>.
            Over 50% of these returns stem not from defective products, but from customer technical
            misunderstandings: ordering 65W chargers for 135W gaming laptops, buying DDR4 RAM for DDR5
            motherboards, or lacking HDMI-to-USB-C display adapters. This incurs massive reverse-logistics
            costs (~₹850 per return) and destroys consumer goodwill.
          </p>
        </div>

        <div className="p-6 rounded-3xl border border-emerald-200 dark:border-emerald-950/80 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            ✓
          </div>
          <h2 className="text-lg font-bold text-emerald-950 dark:text-emerald-200">
            The CartGuard AI Solution
          </h2>
          <p className="text-xs sm:text-sm text-emerald-900/80 dark:text-emerald-300 leading-relaxed">
            CartGuard AI introduces proactive pre-purchase verification. Rather than diagnosing returns
            after delivery, CartGuard inspects the customer&apos;s shopping cart while they shop, checks
            pin connectors, wattage thresholds, RAM generation slots, and video protocols against their
            specific device profile, and suggests verified alternatives in one click.
          </p>
        </div>
      </div>

      {/* System Architecture Flow */}
      <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
        <div className="flex items-center space-x-2.5">
          <Layers className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            End-to-End System Flow Architecture
          </h2>
        </div>

        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs overflow-x-auto text-slate-800 dark:text-slate-200">
          <div className="min-w-[650px] space-y-2">
            <p className="text-blue-600 dark:text-blue-400 font-bold">
              [Customer Browser]
            </p>
            <p className="pl-4">
              ↓ Natural Language Input (&ldquo;I need a charger for my Legion 5 Pro, 135W&rdquo;) / Cart Actions
            </p>
            <p className="text-indigo-600 dark:text-indigo-400 font-bold">
              [Next.js App Router (Client & Server Components)]
            </p>
            <p className="pl-4">
              ↓ Secure API Routes (Node.js runtime, Zod validated, Session Isolated)
            </p>
            <p className="text-emerald-600 dark:text-emerald-400 font-bold">
              [CartGuard Intelligence Engine]
            </p>
            <div className="pl-8 border-l-2 border-emerald-500 space-y-1 my-1">
              <p>1. Google Gemini SDK (@google/genai): Structured Requirement Extraction</p>
              <p>2. MongoDB Atlas Mongoose: Authoritative Product Specs & Prices</p>
              <p>3. Modular Deterministic Validator: Mathematical Pin, Wattage & Bus Rules</p>
              <p>4. Verified Recommendation Engine: Database-Only Candidate Matcher</p>
              <p>5. Gemini Synthesis Engine: Technical Explanation & Advice</p>
            </div>
            <p className="text-amber-600 dark:text-amber-400 font-bold">
              [Persistence & Merchant Analytics]
            </p>
            <p className="pl-4">
              → Real-time CartAnalyses, AnalyticsEvents & Simulated Orders persisted in MongoDB Atlas
            </p>
          </div>
        </div>
      </div>

      {/* Hybrid Reasoning Principle */}
      <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
        <div className="flex items-center space-x-2.5">
          <Cpu className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Hybrid Reasoning: Why Deterministic Rules Guardrail LLMs
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          In mission-critical hardware compatibility, an LLM alone is insufficient because probabilistic models
          can occasionally hallucinate physical connector sizes or claim a 65W charger can safely run a 135W
          gaming rig under load. CartGuard solves this with strict separation:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
          <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 space-y-2">
            <h3 className="font-bold text-blue-900 dark:text-blue-200">
              Deterministic Hardware Rule Engine
            </h3>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
              <li>Absolute wattage deficit thresholds (135W vs 65W = Critical Failure)</li>
              <li>RAM generation notch check (DDR4 vs DDR5 = Incompatible)</li>
              <li>RAM form factor check (SO-DIMM vs UDIMM = Incompatible)</li>
              <li>Missing display video cable detection</li>
              <li>Authoritative price verification directly from MongoDB</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 space-y-2">
            <h3 className="font-bold text-indigo-900 dark:text-indigo-200">
              Google Gemini AI Engine (@google/genai)
            </h3>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
              <li>Natural-language intent and device specification extraction</li>
              <li>Clear technical explanations citing precise physical parameters</li>
              <li>Empathetic pre-purchase guidance to reassure consumers</li>
              <li>Graceful deterministic template fallback if API limits or errors occur</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Database Schema Overview */}
      <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
        <div className="flex items-center space-x-2.5">
          <Database className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            MongoDB Atlas Collections Architecture
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="font-mono font-bold text-blue-600">Products</span>
            <p className="text-[11px] text-slate-500">
              Authoritative catalog with hardware specs (wattage, voltage, connector, RAM gen, SSD interface).
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="font-mono font-bold text-blue-600">Devices</span>
            <p className="text-[11px] text-slate-500">
              Predefined hardware profiles (Lenovo Legion, ROG Zephyrus, MacBook Air, ThinkPad T14).
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="font-mono font-bold text-blue-600">Sessions</span>
            <p className="text-[11px] text-slate-500">
              Secure anonymous session store maintaining customer requirements and cart state.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="font-mono font-bold text-blue-600">CartAnalyses</span>
            <p className="text-[11px] text-slate-500">
              Immutable pre-purchase audit trail: risk score, issues, alternatives, and Gemini summary.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="font-mono font-bold text-blue-600">AnalyticsEvents</span>
            <p className="text-[11px] text-slate-500">
              Fine-grained telemetry: product_added, cart_analyzed, alternative_accepted, checkout.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="font-mono font-bold text-blue-600">Orders</span>
            <p className="text-[11px] text-slate-500">
              Simulated demonstration orders recording compatibility status and verified totals.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Bottom */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-3xl bg-blue-600 text-white gap-4">
        <div>
          <h3 className="font-bold text-lg">Test the Intelligence Engine Live</h3>
          <p className="text-xs text-blue-100">
            Launch one of the 3 demonstration scenarios in under 90 seconds.
          </p>
        </div>
        <Link
          href="/cart?demo=demo-charger"
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-white text-blue-700 hover:bg-blue-50 shadow-sm transition-colors whitespace-nowrap"
        >
          Launch Demo in Cart →
        </Link>
      </div>
    </div>
  );
}
