import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types/database'

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    const supabase = createServerClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder',
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    )

                    supabaseResponse = NextResponse.next({
                        request,
                    })

                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // Use getUser() to ensure token is valid and refreshed
    const { data: { user } } = await supabase.auth.getUser()

    const url = request.nextUrl.clone()

    // 1. Not authenticated guard
    if (!user && !url.pathname.startsWith('/login') && !url.pathname.startsWith('/auth')) {
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    // 2. Authenticated user logic
    if (user) {
        // If on login page, redirect to dashboard by default
        if (url.pathname.startsWith('/login')) {
            // In a real scenario, we would need the role here, 
            // but to save DB calls in middleware, we might redirect to a generic /dashboard
            // which then redirects based on role.
            // For now, let's allow access to login page if they forcefully go there, 
            // or redirect to root where `page.tsx` or dashboard will handle specifics.
            // Better: redirect to root, let root handle role redirection.
            url.pathname = '/'
            return NextResponse.redirect(url)
        }

        // Role-based protection
        // Note: Fetching role in middleware adds latency. 
        // Best practice: Store role in JWT metadata or use a separate "router" page/component.
        // For specific RBAC routes, we must check role.

        if (
            url.pathname.startsWith('/admin') ||
            url.pathname.startsWith('/manager') ||
            url.pathname.startsWith('/dev') ||
            url.pathname.startsWith('/pending')
        ) {
            const { data: userData } = await supabase
                .from('users')
                .select('role')
                .eq('github_id', user.user_metadata.provider_id)
                .single()

            if (userData) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const role = (userData as any).role

                // Admin Routes
                if (url.pathname.startsWith('/admin') && role !== 'SUPER_ADMIN') {
                    return NextResponse.redirect(new URL('/unauthorized', request.url))
                }

                // Manager Routes
                if (url.pathname.startsWith('/manager') && !['SUPER_ADMIN', 'MANAGER'].includes(role)) {
                    return NextResponse.redirect(new URL('/unauthorized', request.url))
                }

                // Dev Routes
                if (url.pathname.startsWith('/dev') && role !== 'DEV') {
                    // Admins/Managers might want to see dev view? Assuming strict separation for now as per Story 1.3/2.3
                    return NextResponse.redirect(new URL('/unauthorized', request.url))
                }

                // Pending Route
                if (url.pathname.startsWith('/pending') && role !== 'PENDING') {
                    // If not pending but trying to access pending page, redirect to correct home
                    return NextResponse.redirect(new URL('/', request.url))
                }

                // Block generic access based on status
                if (role === 'PENDING' && !url.pathname.startsWith('/pending')) {
                    return NextResponse.redirect(new URL('/pending', request.url))
                }

                if (role === 'IGNORED') {
                    await supabase.auth.signOut()
                    return NextResponse.redirect(new URL('/login?error=access_denied', request.url))
                }
            }
        }
    }

    return supabaseResponse
}
