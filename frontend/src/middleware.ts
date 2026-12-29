import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'MLDF_ADMIN_SID';

function applyAdminSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.headers.set('Pragma', 'no-cache');
  res.headers.set('Expires', '0');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Referrer-Policy', 'no-referrer');
  return res;
}

async function verifySessionWithBackend(sessionCookie: string): Promise<boolean> {
  const backendOrigin = (process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
  try {
    const res = await fetch(`${backendOrigin}/api/admin/auth/me`, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        Cookie: `${SESSION_COOKIE}=${sessionCookie}`,
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { success?: boolean; data?: { authenticated?: boolean } };
    return Boolean(json?.success && json?.data?.authenticated === true);
  } catch {
    // Fail closed if verification cannot complete cleanly
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sid = request.cookies.get(SESSION_COOKIE)?.value?.trim() || '';
  const isLoginRoute = pathname === '/admin/login' || pathname === '/admin/login/';

  if (isLoginRoute) {
    if (sid) {
      const valid = await verifySessionWithBackend(sid);
      if (valid) {
        return applyAdminSecurityHeaders(
          NextResponse.redirect(new URL('/admin/dashboard', request.url))
        );
      }
      const res = applyAdminSecurityHeaders(NextResponse.next());
      res.cookies.delete(SESSION_COOKIE);
      return res;
    }
    return applyAdminSecurityHeaders(NextResponse.next());
  }

  if (!sid) {
    const loginUrl = new URL('/admin/login', request.url);
    return applyAdminSecurityHeaders(NextResponse.redirect(loginUrl));
  }

  const authenticated = await verifySessionWithBackend(sid);
  if (!authenticated) {
    const loginUrl = new URL('/admin/login', request.url);
    const res = applyAdminSecurityHeaders(NextResponse.redirect(loginUrl));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }

  return applyAdminSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ['/admin/:path*'],
};
