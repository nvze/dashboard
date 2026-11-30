export const config = {
  runtime: 'edge',
  matcher: ['/((?!_next|_vercel|favicon.ico).*)'],
};

const LOCK_COOKIE = 'nvze_unlocked';
const UNLOCK_VALUE = 'yes';

const PUBLIC_PATHS = [
  '/',
  '/index.html',
  '/gate.html',
  '/favicon.ico',
  '/logo.png',
];

export default async function middleware(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // File publik langsung lolos
  if (PUBLIC_PATHS.includes(pathname)) {
    return fetch(request);
  }

  // Cek cookie unlock
  const cookie = request.headers.get('cookie') || '';
  const unlocked = cookie.includes(`${LOCK_COOKIE}=${UNLOCK_VALUE}`);
  if (unlocked) {
    return fetch(request);
  }

  // Belum unlock → redirect ke gate
  const gateUrl = new URL('/gate.html', url.origin);
  gateUrl.searchParams.set('next', pathname + url.search);
  return Response.redirect(gateUrl.toString(), 302);
}