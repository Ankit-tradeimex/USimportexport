import { NextResponse, type NextRequest } from 'next/server';
import { isLocalizedPath } from '@/lib/i18n';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split('/')[1];

  if (first === 'en') {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }

  if (first === 'es' || first === 'pt') return NextResponse.next();

  if (isLocalizedPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  // pages only: not the API, Next.js files, or files with an extension (images, icons)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
