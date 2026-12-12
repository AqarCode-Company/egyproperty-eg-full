import { NextResponse, type NextRequest } from 'next/server';

const SUPPORTED_LOCALES = ['en', 'ar'] as const;
const DEFAULT_LOCALE = 'en';

/**
 * Locale routing middleware.
 *
 * The public site renders every route under `app/[locale]`, so a bare `/`
 * request has no matching route. This middleware sends visitors to their
 * preferred locale (`/en` by default) and keeps `/en` | `/ar` prefixes intact.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocalePrefix = SUPPORTED_LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (hasLocalePrefix) {
    return NextResponse.next();
  }

  // Pick the best locale from the Accept-Language header, falling back to English.
  const acceptLanguage = request.headers.get('accept-language') ?? '';
  const preferred: (typeof SUPPORTED_LOCALES)[number] = acceptLanguage
    .toLowerCase()
    .startsWith('ar')
    ? 'ar'
    : DEFAULT_LOCALE;

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = `/${preferred}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  // Skip Next internals, static assets and files with an extension.
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
