export interface NormalizedPR {
    id: number
    number: number
    repo: string // owner/repo format
    title: string
    author: string // login
    createdAt: string // ISO string
    mergedAt: string | null // ISO string
    closedAt: string | null // ISO string

    // Complexity & Size
    additions: number
    deletions: number
    changedFiles: number

    // Engagement
    reviewCount: number
    commentCount: number

    // Time metrics (in minutes)
    timeToFirstReview: number | null
    timeToMerge: number | null

    url: string
}

export interface PRFilter {
    startDate?: string
    endDate?: string // defaults to now
    author?: string
    state?: 'open' | 'closed' | 'merged' | 'all'
}

export interface GitHubRepoConfig {
    owner: string
    repo: string
}
