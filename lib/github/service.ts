import 'server-only'
import { getGitHubClient } from './client'
import { createClient } from '@/lib/supabase/server'
import type { NormalizedPR } from './types'

export async function fetchAndStorePRs(owner: string, repo: string, page = 1, perPage = 10) {
    const octokit = await getGitHubClient()
    const supabase = await createClient()

    console.log(`Fetching PRs for ${owner}/${repo} page ${page}...`)

    // 1. List PRs (Summary)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: prs } = await (octokit.rest.pulls as any).list({
        owner,
        repo,
        state: 'all',
        per_page: perPage,
        page,
        sort: 'created',
        direction: 'desc'
    })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!prs || (prs as any[]).length === 0) {
        return { success: true, count: 0 }
    }

    const results: NormalizedPR[] = []

    // 2. Process Detailed
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const prSummary of (prs as any[])) {
        // Fetch Details for metrics (additions, deletions are not in list view)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: pr } = await (octokit.rest.pulls as any).get({
            owner,
            repo,
            pull_number: prSummary.number
        })

        // Calculate metrics
        const createdAt = new Date(pr.created_at)
        const mergedAt = pr.merged_at ? new Date(pr.merged_at) : null

        // Time to Merge (minutes)
        const timeToMerge = mergedAt
            ? Math.round((mergedAt.getTime() - createdAt.getTime()) / (1000 * 60))
            : null

        const normalized: NormalizedPR = {
            id: pr.id,
            number: pr.number,
            repo: `${owner}/${repo}`,
            title: pr.title,
            author: pr.user?.login || 'ghost',
            createdAt: pr.created_at,
            mergedAt: pr.merged_at,
            closedAt: pr.closed_at,
            additions: pr.additions,
            deletions: pr.deletions,
            changedFiles: pr.changed_files,
            reviewCount: pr.review_comments,
            commentCount: pr.comments,
            timeToFirstReview: null, // TODO: Fetch reviews to calculate
            timeToMerge,
            url: pr.html_url
        }

        results.push(normalized)

        // 3. Save to DB (Upsert)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any).from('pr_cache').upsert({
            repo_owner: owner,
            repo_name: repo,
            pr_number: pr.number,
            data: normalized,
            updated_at: new Date().toISOString()
        }, { onConflict: 'repo_owner,repo_name,pr_number' })

        if (error) {
            console.error(`Failed to cache PR #${pr.number}:`, error)
        }
    }

    return { success: true, count: results.length, prs: results }
}
