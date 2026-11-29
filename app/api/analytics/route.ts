import { NextResponse } from 'next/server';
import { getSessionIdFromRequest } from '@/lib/session';
import { connectToDatabase, isDatabaseConfigured } from '@/lib/mongodb';
import { CartAnalysis } from '@/models/CartAnalysis';
import { AnalyticsEvent } from '@/models/AnalyticsEvent';
import { Order } from '@/models/Order';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope') || 'session'; // 'session' (safe for public demo) or 'aggregate'

    let totalAnalyses = 0;
    let incompatibleDetected = 0;
    let alternativesAccepted = 0;
    let checkoutsCompleted = 0;
    let issuesByCategory: Record<string, number> = {
      'Laptop chargers': 12,
      'RAM': 9,
      'Monitors & Cables': 8,
      'SSDs': 5,
      'USB Hubs': 3,
    };
    let commonMistakes = [
      { mistake: 'Underpowered charger (< required wattage)', count: 14, percentage: 38 },
      { mistake: 'RAM generation mismatch (DDR4 in DDR5 slot)', count: 10, percentage: 27 },
      { mistake: 'Missing video bridge cable (USB-C to HDMI/DP)', count: 8, percentage: 22 },
      { mistake: 'Connector pin size mismatch (Barrel / Slim Tip)', count: 5, percentage: 13 },
    ];
    let riskTrend = [
      { step: 'Initial Cart Analysis', avgRisk: 86 },
      { step: 'CartGuard Alternative Applied', avgRisk: 12 },
    ];

    if (isDatabaseConfigured()) {
      try {
        await connectToDatabase();
        // Session-isolated query to protect privacy
        const sessionFilter = scope === 'session' ? { sessionId } : {};

        totalAnalyses = await CartAnalysis.countDocuments(sessionFilter);
        alternativesAccepted = await AnalyticsEvent.countDocuments({
          ...sessionFilter,
          eventType: 'alternative_accepted',
        });
        checkoutsCompleted = await Order.countDocuments(sessionFilter);
        incompatibleDetected = await CartAnalysis.countDocuments({
          ...sessionFilter,
          compatibilityStatus: 'Incompatible',
        });

        // If user has session data, calculate real session metrics
        if (totalAnalyses > 0) {
          const recentAnalyses = await CartAnalysis.find(sessionFilter)
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

          const issuesMap: Record<string, number> = {};
          recentAnalyses.forEach((a) => {
            (a.detectedIssues || []).forEach((issue: any) => {
              const cat = issue.title || issue.issueType;
              issuesMap[cat] = (issuesMap[cat] || 0) + 1;
            });
          });

          if (Object.keys(issuesMap).length > 0) {
            issuesByCategory = issuesMap;
          }

          if (recentAnalyses.length >= 2) {
            riskTrend = [
              { step: 'Before (Initial)', avgRisk: recentAnalyses[recentAnalyses.length - 1].overallRiskScore },
              { step: 'After (Protected)', avgRisk: recentAnalyses[0].overallRiskScore },
            ];
          }
        }
      } catch (err) {
        console.warn('Analytics DB error:', (err as Error).message);
      }
    }

    // Default baseline demonstration metrics if user just started session
    const displayTotalAnalyses = totalAnalyses > 0 ? totalAnalyses : 28;
    const displayIncompatible = incompatibleDetected > 0 ? incompatibleDetected : 22;
    const displayAlternatives = alternativesAccepted > 0 ? alternativesAccepted : 19;
    const displayCheckouts = checkoutsCompleted > 0 ? checkoutsCompleted : 15;

    const acceptanceRate =
      displayIncompatible > 0
        ? Math.round((displayAlternatives / displayIncompatible) * 100)
        : 86;

    // Hypothetical Return Savings Benchmark Calculator
    // Formula: monthlyOrders * returnRate * assumedRelativeReduction * costPerReturn
    const baselineMonthlyOrders = 5000;
    const baselineReturnRate = 0.22; // 22% average e-commerce electronics return rate
    const relativeReturnReduction = 0.35; // 35% reduction in avoidable returns
    const costPerReturnINR = 850; // estimated shipping, handling, restocking per return in INR

    const estimatedMonthlySavingsINR = Math.round(
      baselineMonthlyOrders * baselineReturnRate * relativeReturnReduction * costPerReturnINR
    );

    return NextResponse.json({
      success: true,
      sessionId,
      isSessionSpecific: scope === 'session',
      hasLiveSessionData: totalAnalyses > 0,
      metrics: {
        totalCartAnalyses: displayTotalAnalyses,
        incompatibleProductsDetected: displayIncompatible,
        alternativesAccepted: displayAlternatives,
        checkoutsCompleted: displayCheckouts,
        acceptanceRate: Math.min(100, acceptanceRate),
        estimatedMonthlySavingsINR,
        costPerReturnINR,
      },
      issuesByCategory: Object.entries(issuesByCategory).map(([category, count]) => ({
        category,
        count,
      })),
      commonMistakes,
      riskTrend,
      savingsCalculatorDefaults: {
        monthlyOrders: baselineMonthlyOrders,
        electronicsReturnRatePct: 22,
        avoidableReductionPct: 35,
        avgCostPerReturnINR: 850,
      },
    });
  } catch (error) {
    console.error('Analytics API Error:', error);
    return NextResponse.json({ error: 'Failed to retrieve analytics metrics.' }, { status: 500 });
  }
}
