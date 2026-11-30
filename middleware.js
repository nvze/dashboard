// middleware.js
import { NextResponse } from 'next/server';

const LOCK_COOKIE = 'nvze_unlocked';
const UNLOCK_VALUE = 'yes'; // nilai cookie penanda sudah unlock

// Path yang BOLEH diakses tanpa kunci
const PUBLIC_PATHS = [
  '/index.html',
  '/',            // root (akan diarahkan ke index.html)
  '/gate.html',
  '/favicon.ico',
  '/logo.png',
  // tambahkan aset publik lain di sini jika perlu
];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1) File publik → lolos
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  // 2) Cek cookie unlock
  const unlocked = request.cookies.get(LOCK_COOKIE)?.value === UNLOCK_VALUE;
  if (unlocked) {
    return NextResponse.next();
  }

  // 3) Belum unlock → redirect ke gate, simpan tujuan asal
  const url = request.nextUrl.clone();
  url.pathname = '/gate.html';
  url.searchParams.set('next', pathname + (request.nextUrl.search || ''));
  return NextResponse.redirect(url);
}

export const config = {
  // Lindungi semua path kecuali aset internal Vercel
  matcher: ['/((?!_next|_vercel|favicon.ico).*)'],
};