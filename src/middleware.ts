import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from '@/lib/auth';
import { SystemRole } from '@/types/domain';

// ============================================
// SECURITY HEADERS
// ============================================

const securityHeaders = {
    'X-DNS-Prefetch-Control': 'on',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'X-XSS-Protection': '1; mode=block',
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

// ============================================
// RATE LIMITING (Simple in-memory implementation)
// For production, use Redis or a dedicated service
// ============================================

const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100; // Max requests per window

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const record = rateLimitMap.get(ip);

    if (!record) {
        rateLimitMap.set(ip, { count: 1, lastReset: now });
        return false;
    }

    if (now - record.lastReset > RATE_LIMIT_WINDOW) {
        rateLimitMap.set(ip, { count: 1, lastReset: now });
        return false;
    }

    record.count++;

    if (record.count > RATE_LIMIT_MAX_REQUESTS) {
        return true;
    }

    return false;
}

// ============================================
// MIDDLEWARE
// ============================================

export async function middleware(request: NextRequest) {
    const response = NextResponse.next();

    // Add security headers
    Object.entries(securityHeaders).forEach(([key, value]) => {
        response.headers.set(key, value);
    });

    // Get client IP from headers
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
        request.headers.get('x-real-ip') ??
        'unknown';

    // Check rate limit for API routes
    if (request.nextUrl.pathname.startsWith('/api/')) {
        // Bypass rate limit and auth for auth routes
        if (request.nextUrl.pathname.startsWith('/api/v1/auth/')) {
            return response;
        }

        if (isRateLimited(ip)) {
            return new NextResponse(
                JSON.stringify({ error: 'Too many requests. Please try again later.' }),
                {
                    status: 429,
                    headers: {
                        'Content-Type': 'application/json',
                        'Retry-After': '60'
                    }
                }
            );
        }
    }

    // Protected routes - redirect to login if not authenticated
    const protectedPaths = [
        '/dashboard',
        '/frameworks',
        '/controls',
        '/policies',
        '/evidence',
        '/risks',
        '/audits',
        '/vendors',
        '/integrations',
        '/vault',
        '/cloud',
        '/trust',
        '/tests',
        '/wizard',
        '/organization',
        '/settings',
    ];

    const isProtectedPath = protectedPaths.some(path =>
        request.nextUrl.pathname.startsWith(path)
    );

    // Check for auth token (Real JWT validation)
    const authToken = request.cookies.get('auth-token')?.value;

    if (isProtectedPath) {
        if (!authToken) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        try {
            // Verify signature and expiration
            const payload = await verifyJWT(authToken);
            if (!payload) {
                // Invalid token
                const response = NextResponse.redirect(new URL('/login', request.url));
                response.cookies.delete('auth-token');
                response.cookies.delete('auth-user');
                return response;
            }

            // RBAC: Check Role Permissions
            const userRole = payload.role as SystemRole;
            const path = request.nextUrl.pathname;

            // Admin-only routes
            if (path.startsWith('/settings') || path.startsWith('/organization')) {
                const allowedRoles = [SystemRole.PLATFORM_ADMIN, SystemRole.ORG_ADMIN];
                if (!allowedRoles.includes(userRole)) {
                    // 403 Forbidden for API, Redirect for UI?
                    // Let's use rewrite to a 403 page or just JSON for robustness if API
                    if (path.startsWith('/api')) {
                        return new NextResponse(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
                    } else {
                        // For UI, maybe redirect to dashboard with error? Or a 403 page.
                        return NextResponse.rewrite(new URL('/403', request.url)); // Assuming 403 page exists or just to block
                    }
                }
            }

        } catch (_error) {
            const response = NextResponse.redirect(new URL('/login', request.url));
            response.cookies.delete('auth-token');
            response.cookies.delete('auth-user');
            return response;
        }
    }

    return response;
}

// ============================================
// MIDDLEWARE CONFIG
// ============================================

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        '/((?!_next/static|_next/image|favicon.ico|public/).*)',
    ],
};
