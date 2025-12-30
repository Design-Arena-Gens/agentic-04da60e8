import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForToken } from '@/lib/linkedin-client';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.redirect(
        new URL(`/?error=${encodeURIComponent(error)}`, request.url)
      );
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL('/?error=missing_parameters', request.url)
      );
    }

    // Verify state
    const cookieStore = await cookies();
    const storedState = cookieStore.get('linkedin_oauth_state')?.value;

    if (state !== storedState) {
      return NextResponse.redirect(
        new URL('/?error=invalid_state', request.url)
      );
    }

    const clientId = process.env.LINKEDIN_CLIENT_ID!;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET!;
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI!;

    const { accessToken, expiresIn } = await exchangeCodeForToken(
      code,
      clientId,
      clientSecret,
      redirectUri
    );

    const response = NextResponse.redirect(new URL('/?success=true', request.url));

    // Store access token in cookie
    response.cookies.set('linkedin_access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: expiresIn,
      sameSite: 'lax',
    });

    // Clear state cookie
    response.cookies.delete('linkedin_oauth_state');

    return response;
  } catch (error: any) {
    console.error('Error in LinkedIn callback:', error);
    return NextResponse.redirect(
      new URL(`/?error=${encodeURIComponent(error.message)}`, request.url)
    );
  }
}
