'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Zap,
  ArrowRight,
  RotateCcw,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Info,
  Cpu,
  RefreshCw,
  ShoppingBag,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  X,
  CreditCard,
} from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_SCENARIOS, DemoScenario } from '@/data/demoScenarios';

interface CartItem {
  product: {
    _id: string;
    name: string;
    brand: string;
    category: string;
    price: number;
    image: string;
    specifications: Record<string, any>;
  };
  quantity: number;
}

interface CustomerRequirements {
  rawPrompt?: string;
  deviceType?: string;
  deviceBrand?: string;
  deviceModel?: string;
  category?: string;
  requiredWattage?: number;
  requiredVoltage?: number;
  connectorType?: string;
  chargingProtocol?: string;
  ramGen?: string;
  ramCapacityGb?: number;
  ssdInterface?: string;
  budget?: number;
  intendedUsage?: string;
  missingInfo?: string[];
  isConfirmed?: boolean;
}

interface DetectedIssue {
  productId: string;
  productName: string;
  issueType: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  conflictingSpecs: {
    required?: string | number;
    actual?: string | number;
  };
  actionableAdvice: string;
}

interface Alternative {
  forProductId: string;
  alternativeProduct: {
    _id: string;
    name: string;
    brand: string;
    price: number;
    image: string;
    category: string;
    specifications: Record<string, any>;
  };
  matchReason: string;
  specMatchHighlights: string[];
  priceDifference: number;
}

interface AnalysisResult {
  overallRiskScore: number;
  compatibilityStatus: 'Compatible' | 'Needs Verification' | 'Incompatible';
  detectedIssues: DetectedIssue[];
  missingInformation: string[];
  recommendedAlternatives: Alternative[];
  aiExplanation: string;
  analysisMode: 'gemini_enhanced' | 'deterministic_fallback';
  itemStatuses?: Record<string, { status: string; issues: DetectedIssue[] }>;
}

function SmartCartContent() {
  const searchParams = useSearchParams();
  const demoParam = searchParams.get('demo');

  // State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [requirements, setRequirements] = useState<CustomerRequirements>({});
  const [userPrompt, setUserPrompt] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [previousRiskScore, setPreviousRiskScore] = useState<number | null>(null);
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Editable Profile fields
  const [editBrand, setEditBrand] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editWattage, setEditWattage] = useState<number | ''>('');
  const [editConnector, setEditConnector] = useState('');
  const [editRamGen, setEditRamGen] = useState('');
  const [editBudget, setEditBudget] = useState<number | ''>('');

  // 1. Fetch Cart and Session Requirements
  const fetchCartData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/cart');
      const data = await res.json();
      if (data.cartItems) setCartItems(data.cartItems);
      if (data.customerRequirements) {
        setRequirements(data.customerRequirements);
        syncEditFields(data.customerRequirements);
      }
    } catch {
      toast.error('Failed to load cart state');
    } finally {
      setLoading(false);
    }
  };

  const syncEditFields = (req: CustomerRequirements) => {
    setEditBrand(req.deviceBrand || '');
    setEditModel(req.deviceModel || '');
    setEditWattage(req.requiredWattage || '');
    setEditConnector(req.connectorType || '');
    setEditRamGen(req.ramGen || '');
    setEditBudget(req.budget || '');
    if (req.rawPrompt && !userPrompt) {
      setUserPrompt(req.rawPrompt);
    }
  };

  // 2. Load Demo Scenario if requested
  const loadScenario = async (scenarioId: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'load_demo', scenarioId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load scenario');

      setCartItems(data.cartItems || []);
      setRequirements(data.customerRequirements || {});
      syncEditFields(data.customerRequirements || {});
      setAnalysis(null);
      setPreviousRiskScore(null);
      window.dispatchEvent(new Event('cart-updated'));

      toast.success(`Loaded ${data.message}`, {
        description: 'Analyzing cart with CartGuard Intelligence Engine...',
      });

      // Auto trigger analysis
      setTimeout(() => {
        runCartAnalysis();
      }, 300);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (demoParam) {
      loadScenario(demoParam);
    } else {
      fetchCartData();
    }
  }, [demoParam]);

  // 3. Extract Requirements with Gemini
  const handleExtractRequirements = async () => {
    if (!userPrompt.trim()) {
      toast.error('Please enter details about your device or hardware needs.');
      return;
    }
    try {
      setIsExtracting(true);
      const res = await fetch('/api/extract-requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Extraction failed');

      setRequirements(data.requirements);
      syncEditFields(data.requirements);

      toast.success(data.message, {
        description: `Identified: ${data.requirements.deviceBrand || ''} ${data.requirements.deviceModel || 'Device'} (${data.requirements.requiredWattage ? data.requirements.requiredWattage + 'W' : ''} ${data.requirements.connectorType || ''})`,
      });

      // If cart has items, run analysis
      if (cartItems.length > 0) {
        runCartAnalysis();
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsExtracting(false);
    }
  };

  // 4. Save Manual Profile Changes
  const handleSaveProfile = async () => {
    try {
      const updated: CustomerRequirements = {
        ...requirements,
        deviceBrand: editBrand,
        deviceModel: editModel,
        requiredWattage: editWattage !== '' ? Number(editWattage) : undefined,
        connectorType: editConnector,
        ramGen: editRamGen,
        budget: editBudget !== '' ? Number(editBudget) : undefined,
        isConfirmed: true,
      };

      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_requirements',
          requirements: updated,
        }),
      });

      if (!res.ok) throw new Error('Failed to save profile');

      setRequirements(updated);
      setIsProfileEditing(false);
      toast.success('Hardware profile updated');

      if (cartItems.length > 0) {
        runCartAnalysis();
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  // 5. Analyze Cart
  const runCartAnalysis = async () => {
    if (cartItems.length === 0) {
      toast.error('Add at least one product to analyze compatibility.');
      return;
    }
    try {
      setIsAnalyzing(true);
      if (analysis) {
        setPreviousRiskScore(analysis.overallRiskScore);
      }

      const res = await fetch('/api/analyze-cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      setAnalysis(data.analysis);

      if (data.analysis.compatibilityStatus === 'Incompatible') {
        toast.warning('Compatibility Incompatibility Detected', {
          description: `Identified ${data.analysis.detectedIssues.length} issue(s). Verified alternatives are available below.`,
        });
      } else if (data.analysis.compatibilityStatus === 'Compatible') {
        toast.success('All Products Verified Compatible', {
          description: 'Safe to purchase. Hardware specifications match your profile.',
        });
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 6. 1-Click Replace Product
  const handleReplaceProduct = async (oldProductId: string, newProductId: string) => {
    try {
      setIsReplacing(true);
      if (analysis) {
        setPreviousRiskScore(analysis.overallRiskScore);
      }

      const res = await fetch('/api/replace-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldProductId, newProductId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Replacement failed');

      setCartItems(data.cartItems || []);
      setAnalysis(data.analysis);
      window.dispatchEvent(new Event('cart-updated'));

      toast.success('Product replaced & cart re-analyzed!', {
        description: `Risk score dropped from ${previousRiskScore ?? 85} to ${data.analysis.overallRiskScore}.`,
      });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsReplacing(false);
    }
  };

  // 7. Cart Quantity and Removal
  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json();
      setCartItems(data.cartItems || []);
      window.dispatchEvent(new Event('cart-updated'));
      setAnalysis(null); // invalidate analysis after cart mutation
    } catch {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      const res = await fetch(`/api/cart?productId=${productId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      setCartItems(data.cartItems || []);
      window.dispatchEvent(new Event('cart-updated'));
      setAnalysis(null);
      toast.info('Item removed from cart');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  // 8. Simulated Checkout
  const handleSimulatedCheckout = async () => {
    try {
      setIsCheckingOut(true);
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: 'Indhu Priya (Demo)' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed');

      setCompletedOrder(data.order);
      setCartItems([]);
      setAnalysis(null);
      window.dispatchEvent(new Event('cart-updated'));
      toast.success('Simulated Checkout Completed!', {
        description: `Order ${data.order.orderNumber} recorded in database.`,
      });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const totalAmount = cartItems.reduce(
    (acc, item) => acc + (item.product?.price || 0) * item.quantity,
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner: 3 One-Click Demonstration Scenarios */}
      <div className="rounded-3xl border border-blue-200 dark:border-blue-900 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-blue-950/60 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                One-Click 90-Second Demonstration Scenarios
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Instantly load preconfigured customer device requirements and incompatible cart items to verify CartGuard AI.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DEMO_SCENARIOS.map((scenario) => {
            const isActive =
              requirements.deviceModel === scenario.device.model &&
              cartItems.some((ci) => ci.product?.name === scenario.incompatibleProduct.name);
            return (
              <button
                key={scenario.id}
                onClick={() => loadScenario(scenario.id)}
                className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                  isActive
                    ? 'border-blue-600 bg-blue-600 text-white shadow-md'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-blue-300 text-slate-800 dark:text-slate-200 shadow-sm'
                }`}
              >
                <div className="space-y-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isActive
                        ? 'bg-blue-700 text-white'
                        : 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    {scenario.title.split(':')[0]}
                  </span>
                  <h4 className="font-bold text-xs line-clamp-1">{scenario.title.split(':')[1]}</h4>
                  <p
                    className={`text-[11px] line-clamp-2 ${
                      isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {scenario.tagline}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between text-[11px] font-semibold">
                  <span className={isActive ? 'text-blue-100' : 'text-blue-600 dark:text-blue-400'}>
                    Load Scenario
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Customer Profile & Shopping Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Customer Requirements Profile (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Natural Language Prompt & Extraction Card */}
          <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Customer Device Profile
                </h3>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                Gemini Extraction
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tell CartGuard what device you own or describe what you need in natural language:
            </p>

            <div className="space-y-2">
              <textarea
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                rows={3}
                placeholder="e.g. I need a charger for my Lenovo Legion 5 Pro laptop that requires 135W power. My budget is ₹3,500."
                className="w-full p-3 rounded-2xl text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleExtractRequirements}
                disabled={isExtracting}
                className="w-full flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white shadow-sm transition-colors"
              >
                {isExtracting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Extracting Hardware Specs with Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Extract Specs with Gemini</span>
                  </>
                )}
              </button>
            </div>

            {/* Extracted / Active Parameters */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Target Specifications
                </span>
                <button
                  onClick={() => setIsProfileEditing(!isProfileEditing)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {isProfileEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {!isProfileEditing ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                    <span className="text-slate-400">Device Model</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {requirements.deviceBrand || 'Generic'} {requirements.deviceModel || 'Unspecified'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                    <span className="text-slate-400">Required Power</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {requirements.requiredWattage ? `${requirements.requiredWattage}W` : 'Not specified'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                    <span className="text-slate-400">Connector Type</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {requirements.connectorType || 'Not specified'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                    <span className="text-slate-400">RAM Generation</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {requirements.ramGen || 'Not specified'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                    <span className="text-slate-400">Target Budget</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {requirements.budget ? `₹${requirements.budget.toLocaleString('en-IN')}` : 'Unset'}
                    </span>
                  </div>
                </div>
              ) : (
                /* Editable Form */
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-0.5">Brand</label>
                    <input
                      type="text"
                      value={editBrand}
                      onChange={(e) => setEditBrand(e.target.value)}
                      placeholder="e.g. Lenovo, Asus, Apple"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-0.5">Model</label>
                    <input
                      type="text"
                      value={editModel}
                      onChange={(e) => setEditModel(e.target.value)}
                      placeholder="e.g. Legion 5 Pro, Zephyrus G14"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-500 block mb-0.5">Wattage (W)</label>
                      <input
                        type="number"
                        value={editWattage}
                        onChange={(e) => setEditWattage(e.target.value ? Number(e.target.value) : '')}
                        placeholder="135"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 block mb-0.5">Connector</label>
                      <input
                        type="text"
                        value={editConnector}
                        onChange={(e) => setEditConnector(e.target.value)}
                        placeholder="Slim Tip, USB-C"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-500 block mb-0.5">RAM Gen</label>
                      <select
                        value={editRamGen}
                        onChange={(e) => setEditRamGen(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      >
                        <option value="">Any / Unset</option>
                        <option value="DDR5">DDR5</option>
                        <option value="DDR4">DDR4</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500 block mb-0.5">Budget (₹)</label>
                      <input
                        type="number"
                        value={editBudget}
                        onChange={(e) => setEditBudget(e.target.value ? Number(e.target.value) : '')}
                        placeholder="3500"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSaveProfile}
                    className="w-full mt-2 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Confirm & Save Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Cart Items & AI Verification Dashboard (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cart Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Shopping Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Prices and specifications retrieved directly from database.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={runCartAnalysis}
                disabled={isAnalyzing || cartItems.length === 0}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white shadow-md transition-all transform hover:-translate-y-0.5"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing Cart...</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    <span>Analyze My Cart</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Empty Cart State */}
          {cartItems.length === 0 && (
            <div className="p-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-4">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  Your cart is currently empty
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Select a live buildathon scenario above to load demonstration items, or explore the catalog.
                </p>
              </div>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => loadScenario('demo-charger')}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                >
                  Load Demo 1 (Wrong Charger)
                </button>
                <Link
                  href="/shop"
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Browse Catalog
                </Link>
              </div>
            </div>
          )}

          {/* Cart Items List */}
          {cartItems.length > 0 && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
              {cartItems.map((ci) => {
                const prod = ci.product;
                if (!prod) return null;
                const itemStatus = analysis?.itemStatuses?.[prod._id]?.status;

                return (
                  <div key={prod._id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      <div className="relative w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {prod.category}
                          </span>
                          {/* Live Status indicator on product item */}
                          {itemStatus === 'Incompatible' && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 flex items-center space-x-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Incompatible</span>
                            </span>
                          )}
                          {itemStatus === 'Compatible' && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center space-x-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Compatible</span>
                            </span>
                          )}
                        </div>

                        <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                          {prod.name}
                        </h4>

                        <div className="flex items-center space-x-3 text-xs text-slate-500">
                          <span>₹{prod.price.toLocaleString('en-IN')} each</span>
                          {prod.specifications?.wattage && (
                            <span>• {prod.specifications.wattage}W</span>
                          )}
                          {prod.specifications?.connectorType && (
                            <span>• {prod.specifications.connectorType}</span>
                          )}
                          {prod.specifications?.ramGen && (
                            <span>• {prod.specifications.ramGen}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-4">
                      <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                        <button
                          onClick={() => handleUpdateQuantity(prod._id, ci.quantity - 1)}
                          className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold px-2 text-slate-800 dark:text-slate-200">
                          {ci.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(prod._id, ci.quantity + 1)}
                          className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-slate-900 dark:text-white min-w-[70px] text-right">
                        ₹{(prod.price * ci.quantity).toLocaleString('en-IN')}
                      </span>

                      <button
                        onClick={() => handleRemoveItem(prod._id)}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Total & Checkout Bar */}
              <div className="p-5 bg-slate-50/80 dark:bg-slate-950/80 rounded-b-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-500 block">Total Cart Cost</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button
                    onClick={() => setCheckoutModalOpen(true)}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-colors flex items-center justify-center space-x-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Proceed to Simulated Checkout</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* AI Pre-Purchase Analysis Results Panel */}
          {analysis && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-6 animate-fadeIn">
              {/* Header with Risk Meter & Compatibility Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Overall Purchase Assessment
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        analysis.compatibilityStatus === 'Compatible'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                          : analysis.compatibilityStatus === 'Needs Verification'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                      }`}
                    >
                      {analysis.compatibilityStatus}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {analysis.compatibilityStatus === 'Compatible'
                      ? 'Guaranteed Hardware Alignment'
                      : analysis.compatibilityStatus === 'Incompatible'
                      ? 'Pre-Purchase Incompatibility Detected'
                      : 'Technical Verification Advised'}
                  </h3>
                </div>

                {/* Heuristic Risk Score Badge */}
                <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wide">
                      Heuristic Risk Score
                    </span>
                    <div className="flex items-baseline space-x-1 justify-end">
                      <span
                        className={`text-2xl font-black ${
                          analysis.overallRiskScore > 50
                            ? 'text-rose-600'
                            : analysis.overallRiskScore > 25
                            ? 'text-amber-500'
                            : 'text-emerald-600'
                        }`}
                      >
                        {analysis.overallRiskScore}
                      </span>
                      <span className="text-xs text-slate-400">/ 100</span>
                    </div>
                  </div>

                  {/* Before & After comparison pill */}
                  {previousRiskScore !== null && previousRiskScore !== analysis.overallRiskScore && (
                    <div className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      ↓ Reduced from {previousRiskScore}
                    </div>
                  )}
                </div>
              </div>

              {/* Heuristic notice */}
              <p className="text-[11px] text-slate-400 italic">
                * Note: Risk scores are heuristic indicators calculated by CartGuard&apos;s modular rule engine, not validated return probabilities.
              </p>

              {/* Gemini / Fallback AI Explanation Card */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-slate-950 border border-blue-100 dark:border-blue-950/60 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                      Technical Explanation
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-200/60 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300">
                    {analysis.analysisMode === 'gemini_enhanced'
                      ? 'Gemini 2.5 Flash'
                      : 'Deterministic Rule Engine Fallback'}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-medium">
                  {analysis.aiExplanation}
                </p>
              </div>

              {/* Detected Issues Breakdown */}
              {analysis.detectedIssues.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Detected Conflicts & Evidence ({analysis.detectedIssues.length})
                  </h4>
                  <div className="space-y-3">
                    {analysis.detectedIssues.map((issue, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border text-xs space-y-2 ${
                          issue.severity === 'critical'
                            ? 'border-rose-200 dark:border-rose-950/80 bg-rose-50/50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                            : issue.severity === 'warning'
                            ? 'border-amber-200 dark:border-amber-950/80 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold flex items-center space-x-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{issue.title}</span>
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900/80">
                            {issue.severity}
                          </span>
                        </div>

                        <p className="text-xs leading-relaxed">{issue.description}</p>

                        {/* Conflicting specs badge */}
                        {(issue.conflictingSpecs.required || issue.conflictingSpecs.actual) && (
                          <div className="flex items-center space-x-4 pt-1 text-[11px]">
                            {issue.conflictingSpecs.required && (
                              <span>
                                <strong>Device Needs:</strong> {String(issue.conflictingSpecs.required)}
                              </span>
                            )}
                            {issue.conflictingSpecs.actual && (
                              <span>
                                <strong>Cart Item Delivers:</strong> {String(issue.conflictingSpecs.actual)}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="pt-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                          → Recommendation: {issue.actionableAdvice}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Alternatives Card */}
              {analysis.recommendedAlternatives.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verified Compatible Alternatives (Queried from Database)</span>
                    </h4>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Guaranteed hardware match
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.recommendedAlternatives.map((alt, idx) => {
                      const prod = alt.alternativeProduct;
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-3 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center space-x-3">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-14 h-14 rounded-xl object-cover bg-white dark:bg-slate-800 shrink-0"
                              />
                              <div>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300">
                                  Verified Fix
                                </span>
                                <h5 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1 mt-0.5">
                                  {prod.name}
                                </h5>
                                <p className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                                  ₹{prod.price.toLocaleString('en-IN')}{' '}
                                  <span className="text-[10px] text-slate-500 font-normal">
                                    ({alt.priceDifference >= 0 ? `+₹${alt.priceDifference}` : `-₹${Math.abs(alt.priceDifference)}`})
                                  </span>
                                </p>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              {alt.matchReason}
                            </p>

                            <div className="flex flex-wrap gap-1">
                              {alt.specMatchHighlights.map((hl, hIdx) => (
                                <span
                                  key={hIdx}
                                  className="text-[10px] font-medium px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900"
                                >
                                  ✓ {hl}
                                </span>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={() => handleReplaceProduct(alt.forProductId, prod._id)}
                            disabled={isReplacing}
                            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white shadow-sm transition-colors flex items-center justify-center space-x-1.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>
                              {isReplacing
                                ? 'Replacing Product...'
                                : 'Replace with Verified Alternative'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Simulated Checkout Modal */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Simulated Checkout
                </h3>
              </div>
              <button
                onClick={() => setCheckoutModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!completedOrder ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs space-y-1">
                  <p className="font-bold text-blue-900 dark:text-blue-200">
                    Demonstration Mode Only
                  </p>
                  <p className="text-blue-700 dark:text-blue-300">
                    No real credit cards or bank accounts will be charged. Clicking confirm will
                    record this demonstration purchase and persist analytics to MongoDB.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Total Items</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {cartItems.reduce((acc, ci) => acc + ci.quantity, 0)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Hardware Compatibility</span>
                    <span
                      className={`font-bold ${
                        analysis?.compatibilityStatus === 'Compatible'
                          ? 'text-emerald-600'
                          : 'text-amber-500'
                      }`}
                    >
                      {analysis?.compatibilityStatus || 'Unanalyzed'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Estimated Total</span>
                    <span className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setCheckoutModalOpen(false)}
                    className="flex-1 py-3 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSimulatedCheckout}
                    disabled={isCheckingOut}
                    className="flex-1 py-3 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                  >
                    {isCheckingOut ? 'Recording Order...' : 'Confirm Simulated Order'}
                  </button>
                </div>
              </div>
            ) : (
              /* Order Completed Receipt */
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                    Simulated Order Completed!
                  </h4>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Order Ref: {completedOrder.orderNumber}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Customer:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {completedOrder.customerName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Amount Paid (Simulated):</span>
                    <span className="font-bold text-emerald-600">
                      ₹{completedOrder.totalAmount?.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Database Record:</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {completedOrder.orderId}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link
                    href="/dashboard"
                    onClick={() => setCheckoutModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    View Merchant Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      setCheckoutModalOpen(false);
                      setCompletedOrder(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SmartCartPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse space-y-6">
          <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      }
    >
      <SmartCartContent />
    </Suspense>
  );
}
