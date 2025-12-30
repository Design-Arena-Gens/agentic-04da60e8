import { NextRequest, NextResponse } from 'next/server';
import { TechNewsAgent, AgentConfig } from '@/lib/agent';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const cookieStore = await cookies();
    const accessToken = cookieStore.get('linkedin_access_token')?.value;

    const config: AgentConfig = {
      interests: body.interests || [
        'AI',
        'Machine Learning',
        'Cybersecurity',
        'SaaS',
        'Startups',
        'Software Development',
      ],
      hoursToLookBack: body.hoursToLookBack || 12,
      maxPostsPerCycle: body.maxPostsPerCycle || 2,
      autoPost: body.autoPost || false,
      linkedInAccessToken: accessToken,
    };

    const agent = new TechNewsAgent(config);
    const result = await agent.run();

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error in agent run route:', error);
    return NextResponse.json(
      {
        success: false,
        articlesFound: 0,
        postsGenerated: 0,
        postsPublished: 0,
        posts: [],
        publishedUrls: [],
        error: error.message,
      },
      { status: 500 }
    );
  }
}
