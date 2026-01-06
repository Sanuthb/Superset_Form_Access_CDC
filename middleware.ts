import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSession } from './lib/auth'

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Public routes that don't require authentication
    const publicRoutes = ['/login', '/api/auth/login', '/api/setup']
    const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

    if (isPublicRoute) {
        return NextResponse.next()
    }

    // Check if user is authenticated
    const session = await getSession()

    // Redirect to login if not authenticated and trying to access protected routes
    if (!session && (pathname.startsWith('/dashboard/admin') || pathname.startsWith('/dashboard/super-admin'))) {
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    // Role-based access control
    if (session) {
        const role = session.role as string

        // Super admin pages can only be accessed by super-admin role
        if (pathname.startsWith('/dashboard/super-admin') && role !== 'super-admin') {
            const url = request.nextUrl.clone()
            url.pathname = '/dashboard/admin'
            return NextResponse.redirect(url)
        }

        // Admin pages can be accessed by both admin and super-admin
        if (pathname.startsWith('/dashboard/admin') && role !== 'admin' && role !== 'super-admin') {
            const url = request.nextUrl.clone()
            url.pathname = '/login'
            return NextResponse.redirect(url)
        }

        // If logged in and trying to access login page, redirect to appropriate dashboard
        if (pathname === '/login') {
            const url = request.nextUrl.clone()
            if (role === 'super-admin') {
                url.pathname = '/dashboard/super-admin'
            } else if (role === 'admin') {
                url.pathname = '/dashboard/admin'
            } else {
                url.pathname = '/dashboard'
            }
            return NextResponse.redirect(url)
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\..*|api/auth|api/setup).*)',
    ],
}
