'use server'

import { createClient } from '@/lib/supabase/server'
import type { NormalizedPR } from '@/lib/github/types'

export interface RepoStats {
    prCount: number
    mergedCount: number
    avgTimeToMerge: number // minutes
    avgSize: number // lines
    throughput: { date: string; count: number }[]
}

export async function getRepoStats(owner: string, repo: string, days = 30): Promise<RepoStats | { error: string }> {
    try {
        const supabase = await createClient()

        // Calculate start date
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        // Fetch PRs from cache
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: rawData, error } = await (supabase as any)
            .from('pr_cache')
            .select('data')
            .eq('repo_owner', owner)
            .eq('repo_name', repo)
        // We process filtering in memory for JSONB simplicity in MVP, 
        // or we can use JSONB containment operator @> but date range on JSON fields is tricky in standard PostgREST without specific indexes/setup.
        // However, we have `updated_at` column but that's cache update time, not PR creation time.
        // Better: filter in-memory for now (assuming < 1000 PRs per repo/month).

        if (error) throw error

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const prs: NormalizedPR[] = (rawData || []).map((row: any) => row.data)

        // Filter by Date
        const filteredPRs = prs.filter(pr => new Date(pr.createdAt) >= startDate)

        if (filteredPRs.length === 0) {
            return { prCount: 0, mergedCount: 0, avgTimeToMerge: 0, avgSize: 0, throughput: [] }
        }

        // Calculate Metrics
        const mergedPRs = filteredPRs.filter(pr => pr.mergedAt && pr.timeToMerge !== null)

        const totalTimeToMerge = mergedPRs.reduce((acc, pr) => acc + (pr.timeToMerge || 0), 0)
        const avgTimeToMerge = mergedPRs.length > 0 ? Math.round(totalTimeToMerge / mergedPRs.length) : 0

        const totalSize = filteredPRs.reduce((acc, pr) => acc + (pr.additions + pr.deletions), 0)
        const avgSize = Math.round(totalSize / filteredPRs.length)

        // Throughput (Merged PRs per day)
        const throughputMap = new Map<string, number>()
        mergedPRs.forEach(pr => {
            const date = new Date(pr.mergedAt!).toISOString().split('T')[0]
            throughputMap.set(date, (throughputMap.get(date) || 0) + 1)
        })

        const throughput = Array.from(throughputMap.entries())
            .map(([date, count]) => ({ date, count }))
            .sort((a, b) => a.date.localeCompare(b.date))

        return {
            prCount: filteredPRs.length,
            mergedCount: mergedPRs.length,
            avgTimeToMerge,
            avgSize,
            throughput
        }

    } catch (error: unknown) {
        console.error('Failed to get repo stats:', error)
        return { error: 'Failed to fetch data' }
    }
}

export async function getRecentPRs(owner: string, repo: string, limit = 5) {
    const supabase = await createClient()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
        .from('pr_cache')
        .select('*')
        .eq('repo_owner', owner)
        .eq('repo_name', repo)
        .order('pr_number', { ascending: false })
        .limit(limit)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data || []).map((row: any) => row.data as NormalizedPR)
}
