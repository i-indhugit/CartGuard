import { NextResponse } from 'next/server';
import { getSessionIdFromRequest } from '@/lib/session';
import { ExtractRequirementsSchema } from '@/lib/validation/schemas';
import { extractCustomerRequirementsWithGemini } from '@/lib/gemini';
import { updateSessionRequirements } from '@/lib/sessionStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const sessionId = getSessionIdFromRequest(req);
    const body = await req.json();

    const parse = ExtractRequirementsSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json(
        { error: 'Please provide valid text describing your device requirements.' },
        { status: 400 }
      );
    }

    const { userPrompt } = parse.data;
    const { requirements, mode } = await extractCustomerRequirementsWithGemini(userPrompt);

    // Save to user session
    await updateSessionRequirements(sessionId, requirements as unknown as Record<string, unknown>);

    return NextResponse.json({
      success: true,
      requirements,
      mode,
      sessionId,
      message:
        mode === 'gemini'
          ? 'Successfully extracted hardware requirements using Gemini AI.'
          : 'Extracted hardware requirements using deterministic pattern analysis (Gemini fallback).',
    });
  } catch (error) {
    console.error('Extract Requirements API Error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during requirement extraction.' },
      { status: 500 }
    );
  }
}
