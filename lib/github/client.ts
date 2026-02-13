import { Octokit } from 'octokit'
import { throttling } from '@octokit/plugin-throttling'
import { getSystemToken } from '@/lib/github/auth'

// Initialize Octokit with throttling plugin for rate limit handling
const MyOctokit = Octokit.plugin(throttling)

export async function getGitHubClient() {
    const token = await getSystemToken()

    if (!token) {
        throw new Error('GitHub System Token is not configured in Admin Settings.')
    }

    return new MyOctokit({
        auth: token,
        throttle: {
            onRateLimit: (retryAfter: number, options: any, octokit: any, retryCount: number) => {
                octokit.log.warn(
                    `Request quota exhausted for request ${options.method} ${options.url}`
                )

                // Retry only once for rate limits
                if (retryCount < 1) {
                    octokit.log.info(`Retrying after ${retryAfter} seconds!`)
                    return true
                }
                return false
            },
            onSecondaryRateLimit: (retryAfter: number, options: any, octokit: any) => {
                // secondary limits are usually transient, safe to retry
                octokit.log.warn(
                    `SecondaryRateLimit detected for request ${options.method} ${options.url}`
                )
                return true
            },
        },
    })
}
