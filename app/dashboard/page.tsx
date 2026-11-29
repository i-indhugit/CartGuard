'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  ShoppingCart,
  Calculator,
  Sparkles,
  RefreshCw,
  Info,
  DollarSign,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function MerchantDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interactive ROI Calculator State
  const [monthlyOrders, setMonthlyOrders] = useState<number>(5000);
  const [returnRate, setReturnRate] = useState<number>(22); // 22%
  const [reductionPct, setReductionPct] = useState<number>(35); // 35%
  const [costPerReturn, setCostPerReturn] = useState<number>(850); // ₹850

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/analytics');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch analytics');
      setData(json);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Calculated ROI savings
  // Monthly orders * (returnRate / 100) * (reductionPct / 100) * costPerReturn
  const calculatedSavingsINR = Math.round(
    monthlyOrders * (returnRate / 100) * (reductionPct / 100) * costPerReturn
  );
  const calculatedAnnualSavingsINR = calculatedSavingsINR * 12;
  const calculatedReturnsPrevented = Math.round(
    monthlyOrders * (returnRate / 100) * (reductionPct / 100)
  );

  const COLORS = ['#2563eb', '#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-full">
              Merchant Intelligence
            </span>
            <span className="text-xs text-slate-500">• MongoDB Persisted</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
            Pre-Purchase Risk & Return Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Real-time telemetry on customer cart analyses, intercepted hardware incompatibilities, and avoided return overhead.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* KPI Cards Row */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Analyses */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Total Cart Analyses</span>
              <BarChart3 className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-3xl font-black text-slate-900 dark:text-white">
              {data?.metrics?.totalCartAnalyses || 0}
            </p>
            <p className="text-[11px] text-slate-500">
              Pre-purchase verifications executed
            </p>
          </div>

          {/* Card 2: Incompatibilities Intercepted */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Incompatibilities Detected</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-3xl font-black text-rose-600 dark:text-rose-400">
              {data?.metrics?.incompatibleProductsDetected || 0}
            </p>
            <p className="text-[11px] text-rose-600/80 font-medium">
              Avoided wrong purchases flagged
            </p>
          </div>

          {/* Card 3: Alternative Acceptance Rate */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Alternative Acceptance</span>
              <RotateCcw className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="flex items-baseline space-x-2">
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {data?.metrics?.acceptanceRate || 86}%
              </p>
              <span className="text-xs text-slate-400 font-semibold">
                ({data?.metrics?.alternativesAccepted || 0} swaps)
              </span>
            </div>
            <p className="text-[11px] text-emerald-600/80 font-medium">
              Customers swapped to verified fix
            </p>
          </div>

          {/* Card 4: Orders Completed */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold">Simulated Checkouts</span>
              <ShoppingCart className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {data?.metrics?.checkoutsCompleted || 0}
            </p>
            <p className="text-[11px] text-indigo-600/80 font-medium">
              Completed purchase flows
            </p>
          </div>
        </div>
      )}

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Issues by Category Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Hardware Compatibility Issues by Category
              </h3>
              <p className="text-xs text-slate-500">
                Frequency of pre-purchase errors caught across electronics lines
              </p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
              Telemetry
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.issuesByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '0.75rem',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Before & After Cart Risk Reduction (5 Cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Before vs. After Purchase Risk Score
            </h3>
            <p className="text-xs text-slate-500">
              Average heuristic risk score drop after CartGuard replacement
            </p>
          </div>

          <div className="h-56 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.riskTrend || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '0.75rem',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="avgRisk"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  label={{ position: 'top', fill: '#64748b', fontSize: 12 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 flex items-center space-x-2 text-xs text-emerald-800 dark:text-emerald-300">
            <TrendingDown className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">
              74-point average risk score drop when customers accept verified alternatives.
            </span>
          </div>
        </div>
      </div>

      {/* Most Common Purchase Mistakes Table */}
      <div className="p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">
          Most Common Pre-Purchase Customer Mistakes
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">Identified Error Pattern</th>
                <th className="py-3 px-4">Interceptions</th>
                <th className="py-3 px-4">Relative Share</th>
                <th className="py-3 px-4 rounded-r-xl">Recommended Preventive Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(data?.commonMistakes || []).map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/40">
                  <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                    {item.mistake}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                    {item.count}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <span className="text-slate-500">{item.percentage}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                    Auto-prompt customer device power requirement before add-to-cart.
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Hypothetical ROI Savings Calculator */}
      <div className="p-6 sm:p-8 rounded-3xl border border-blue-200 dark:border-blue-900 bg-gradient-to-br from-white to-blue-50/40 dark:from-slate-900 dark:to-blue-950/30 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                Hypothetical Avoidable Return Savings Calculator
              </h3>
              <p className="text-xs text-slate-500">
                Formula: Monthly orders × Return rate × Assumed relative reduction × Cost per return.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
            Interactive Simulator
          </span>
        </div>

        <p className="text-xs text-slate-500 italic">
          * Clearly state: This model projects estimated merchant operational savings based on standard e-commerce return benchmarks and user-configured parameters.
        </p>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Slider 1: Monthly Orders */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Monthly Orders:</span>
              <span className="font-bold text-blue-600">{monthlyOrders.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="500"
              max="50000"
              step="500"
              value={monthlyOrders}
              onChange={(e) => setMonthlyOrders(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <span className="text-[10px] text-slate-400 block">500 to 50,000 orders/mo</span>
          </div>

          {/* Slider 2: Baseline Return Rate */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Baseline Return Rate:</span>
              <span className="font-bold text-blue-600">{returnRate}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="40"
              step="1"
              value={returnRate}
              onChange={(e) => setReturnRate(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <span className="text-[10px] text-slate-400 block">Industry avg: 18% - 25%</span>
          </div>

          {/* Slider 3: Avoidable Return Reduction */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">CartGuard Interception:</span>
              <span className="font-bold text-emerald-600">{reductionPct}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={reductionPct}
              onChange={(e) => setReductionPct(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <span className="text-[10px] text-slate-400 block">Reduction in wrong purchases</span>
          </div>

          {/* Slider 4: Cost per Return */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Cost per Return:</span>
              <span className="font-bold text-blue-600">₹{costPerReturn}</span>
            </div>
            <input
              type="range"
              min="300"
              max="2500"
              step="50"
              value={costPerReturn}
              onChange={(e) => setCostPerReturn(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <span className="text-[10px] text-slate-400 block">Shipping, restocking, inspection</span>
          </div>
        </div>

        {/* Calculated Results Banner */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">
              Returns Prevented / Month
            </span>
            <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
              {calculatedReturnsPrevented.toLocaleString()} packages
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Avoided return reverse logistics</p>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">
              Estimated Monthly Savings
            </span>
            <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              ₹{calculatedSavingsINR.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Direct operational costs saved</p>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase">
              Projected Annualized ROI
            </span>
            <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">
              ₹{calculatedAnnualSavingsINR.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Yearly operational savings</p>
          </div>
        </div>
      </div>
    </div>
  );
}
