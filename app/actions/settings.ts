'use server'

import { createClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/crypto/encryption'
import { revalidatePath } from 'next/cache'

const SYSTEM_TOKEN_KEY = 'github_system_token'

export async function getSystemTokenStatus() {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
        .from('system_config')
        .select('key')
        .eq('key', SYSTEM_TOKEN_KEY)
        .single()

    return { hasToken: !!data }
}

export async function saveSystemToken(token: string) {
    const supabase = await createClient()

    // 1. Verify if user is admin (Backend validation even for admin routes)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: userData } = await (supabase as any)
        .from('users')
        .select('role')
        .eq('github_id', user.user_metadata.provider_id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!userData || (userData as any).role !== 'SUPER_ADMIN') {
        throw new Error('Forbidden: Only Super Admins can configure system token')
    }

    // 2. Validate token format (basic check)
    if (!token.startsWith('ghp_') && !token.startsWith('github_pat_')) {
        return { success: false, error: 'Invalid token format. Must start with ghp_ or github_pat_' }
    }

    // 3. Test token connection
    try {
        const testResponse = await fetch('https://api.github.com/user', {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/vnd.github.v3+json',
            },
        })

        if (!testResponse.ok) {
            return { success: false, error: 'GitHub API rejected the token. Check scopes.' }
        }

        // Check scopes - ensure 'repo' scope is present
        const scopes = testResponse.headers.get('x-oauth-scopes') || ''
        if (!scopes.includes('repo')) {
            return { success: false, warning: 'Token valid but missing "repo" scope. Some features may not work.' }
        }

    } catch (error: unknown) {
        console.error(error)
        return { success: false, error: 'Failed to connect to GitHub API' }
    }

    // 4. Encrypt and Save
    try {
        const encryptedValue = encrypt(token)

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any)
            .from('system_config')
            .upsert({
                key: SYSTEM_TOKEN_KEY,
                value: encryptedValue,
                updated_by: user.id
            }, { onConflict: 'key' })

        if (error) throw error

        revalidatePath('/admin/settings')
        return { success: true }
    } catch (error) {
        console.error('Encryption/Save error:', error)
        return { success: false, error: 'Failed to save configuration' }
    }
}
