'use server'

import { fetchAndStorePRs } from '@/lib/github/service'
import { createClient } from '@/lib/supabase/server'

export async function ingestRepo(owner: string, repo: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    // Verify role (Dev or Admin)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: userData } = await (supabase as any)
        .from('users')
        .select('role')
        .eq('github_id', user.user_metadata.provider_id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!userData || !['SUPER_ADMIN', 'DEV', 'MANAGER'].includes((userData as any).role)) {
        return { success: false, error: 'Forbidden' }
    }

    try {
        // Ingest last 5 PRs for testing
        const result = await fetchAndStorePRs(owner, repo, 1, 5)
        return { success: true, count: result.count }
    } catch (error: unknown) {
        console.error('Ingestion failed:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
}
