import { NextRequest, NextResponse } from 'next/server';
import { TechNewsAgent, DEFAULT_CONFIG } from '@/lib/agent';

export async function GET(request: NextRequest) {
  // Verify the request is from Vercel Cron
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    console.log('🕐 Cron job triggered at:', new Date().toISOString());

    const config = {
      ...DEFAULT_CONFIG,
      autoPost: true,
      linkedInAccessToken: process.env.LINKEDIN_ACCESS_TOKEN,
    };

    const agent = new TechNewsAgent(config);
    const result = await agent.run();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error: any) {
    console.error('❌ Cron job error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
