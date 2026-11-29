import { NextResponse } from 'next/server';
import { isDatabaseConfigured, connectToDatabase } from '@/lib/mongodb';
import { getGeminiClient } from '@/lib/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const isDbConfig = isDatabaseConfigured();
  let dbStatus = 'unconfigured';

  if (isDbConfig) {
    try {
      await connectToDatabase();
      dbStatus = 'connected';
    } catch (e) {
      dbStatus = `error: ${(e as Error).message}`;
    }
  }

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const geminiClient = getGeminiClient();

  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'CartGuard AI Intelligence Engine',
    database: {
      configured: isDbConfig,
      status: dbStatus,
    },
    ai: {
      provider: 'Google Gemini',
      sdk: '@google/genai',
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      configured: geminiConfigured,
      clientReady: Boolean(geminiClient),
      fallbackMode: !geminiConfigured ? 'deterministic_rule_engine' : 'active',
    },
  });
}
