import { NextRequest, NextResponse } from 'next/server';
import { createLinkedInAuthUrl } from '@/lib/linkedin-client';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI;

    if (!clientId || !redirectUri) {
      return NextResponse.json(
        { error: 'LinkedIn OAuth not configured' },
        { status: 500 }
      );
    }

    const state = crypto.randomBytes(16).toString('hex');

    const url = createLinkedInAuthUrl(clientId, redirectUri, state);

    const response = NextResponse.json({ url, state });

    // Store state in cookie for verification
    response.cookies.set('linkedin_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 600, // 10 minutes
      sameSite: 'lax',
    });

    return response;
  } catch (error: any) {
    console.error('Error generating auth URL:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
