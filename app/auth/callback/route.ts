/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
// import type { User } from '@/types/database' // Removed unused import until types are fixed

export async function GET(request: Request) {
    const requestUrl = new URL(request.url)
    const code = requestUrl.searchParams.get('code')

    if (code) {
        const supabase = await createClient()

        // Exchange code for session
        const { data: { user }, error: authError } = await supabase.auth.exchangeCodeForSession(code)

        if (authError) {
            console.error('Auth callback error:', authError)
            return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_failed`)
        }

        if (user) {
            // Sync user with our database
            const { data: existingUser } = await supabase
                .from('users')
                .select('*')
                .eq('github_id', user.user_metadata.provider_id)
                .maybeSingle()

            if (!existingUser) {
                // Create new user (trigger will handle SUPER_ADMIN vs PENDING logic)
                const { error: insertError } = await supabase
                    .from('users')
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    .insert({
                        github_id: user.user_metadata.provider_id,
                        github_handle: user.user_metadata.user_name,
                        name: user.user_metadata.full_name || user.user_metadata.name || null,
                        avatar_url: user.user_metadata.avatar_url || null,
                        email: user.email || null,
                    } as any)

                if (insertError) {
                    console.error('User creation error:', insertError)
                    return NextResponse.redirect(`${requestUrl.origin}/login?error=user_creation_failed`)
                }
            }

            // Get user role to determine redirect
            const { data: userData } = await supabase
                .from('users')
                .select('role')
                .eq('github_id', user.user_metadata.provider_id)
                .single()

            // Redirect based on role
            if (userData) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const role = (userData as any).role
                switch (role) {
                    case 'SUPER_ADMIN':
                    case 'MANAGER':
                        return NextResponse.redirect(`${requestUrl.origin}/dashboard`)
                    case 'DEV':
                        return NextResponse.redirect(`${requestUrl.origin}/dev/reports`)
                    case 'PENDING':
                        return NextResponse.redirect(`${requestUrl.origin}/pending`)
                    case 'IGNORED':
                        // Sign out ignored users
                        await supabase.auth.signOut()
                        return NextResponse.redirect(`${requestUrl.origin}/login?error=access_denied`)
                    default:
                        return NextResponse.redirect(`${requestUrl.origin}/dashboard`)
                }
            }
        }
    }

    // Fallback redirect
    return NextResponse.redirect(`${requestUrl.origin}/dashboard`)
}
