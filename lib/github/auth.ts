import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/crypto/encryption'

const SYSTEM_TOKEN_KEY = 'github_system_token'

export async function getSystemToken(): Promise<string | null> {
    try {
        const supabase = await createClient()

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data, error } = await (supabase as any)
            .from('system_config')
            .select('value')
            .eq('key', SYSTEM_TOKEN_KEY)
            .single()

        if (error || !data) return null

        return decrypt(data.value)
    } catch (error) {
        console.error('Failed to retrieve system token:', error)
        return null
    }
}
