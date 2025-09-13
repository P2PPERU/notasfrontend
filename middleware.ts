// middleware.ts (en la raíz del proyecto frontend)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const isAuthPage = request.nextUrl.pathname === '/login' || 
                     request.nextUrl.pathname === '/register';
  const isProtectedRoute = request.nextUrl.pathname.startsWith('/dashboard') ||
                           request.nextUrl.pathname.startsWith('/players') ||
                           request.nextUrl.pathname.startsWith('/tables') ||
                           request.nextUrl.pathname.startsWith('/groups');

  // Si no hay token y es ruta protegida, redirigir a login
  if (!token && isProtectedRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Si hay token y es página de auth, redirigir a dashboard
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/players/:path*', '/tables/:path*', '/groups/:path*', '/login', '/register']
};