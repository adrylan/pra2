import { getRepoStats, getRecentPRs } from '@/app/actions/reports'
import { StatsCard } from '@/components/StatsCard'
import { RepoSelector } from '@/app/dashboard/reports/repo-selector'
import type { NormalizedPR } from '@/lib/github/types'

export default async function Reports({
    searchParams,
}: {
    searchParams: Promise<{ repo?: string }>
}) {
    const { repo: repoParam } = await searchParams

    if (!repoParam) {
        return <div className="p-8"><RepoSelector /></div>
    }

    const [owner, repoName] = repoParam.split('/')

    if (!owner || !repoName) {
        return <div className="p-8 text-red-600">Formato inválido. Use owner/repo. <a href="/dashboard/reports" className="underline">Voltar</a></div>
    }

    // Fetch data
    const stats = await getRepoStats(owner, repoName)

    if ('error' in stats) {
        return (
            <div className="p-8">
                <div className="bg-red-50 text-red-700 p-4 rounded mb-4 border border-red-200">
                    <h3 className="font-bold">Erro ao carregar dados</h3>
                    <p>O repositório <strong>{owner}/{repoName}</strong> não foi encontrado no cache ou houve um erro de conexão.</p>
                    <p className="mt-2 text-sm">Dica: Use a ferramenta de ingestão em <a href="/dev/ingest" className="underline font-bold">/dev/ingest</a> para popular o cache primeiro.</p>
                </div>
                <a href="/dashboard/reports" className="text-indigo-600 hover:underline font-medium">&larr; Escolher outro repositório</a>
            </div>
        )
    }

    const recentPRs = await getRecentPRs(owner, repoName)

    return (
        <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                        Relatório de Performance
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Análise do repositório <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-indigo-600">{owner}/{repoName}</span>
                    </p>
                </div>
                <a href="/dashboard/reports" className="text-sm font-medium text-gray-500 hover:text-indigo-600 border border-gray-300 rounded px-3 py-1 hover:bg-gray-50 transition-colors">
                    Alterar Repo
                </a>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="Total PRs (30d)"
                    value={stats.prCount}
                    description="Filtrados no período"
                    color="indigo"
                />
                <StatsCard
                    title="Merged PRs"
                    value={stats.mergedCount}
                    description="Sucesso no merge"
                    color="green"
                />
                <StatsCard
                    title="Tempo Médio Merge"
                    value={stats.avgTimeToMerge}
                    unit="min"
                    description="Desde criação até merge"
                    color="yellow"
                />
                <StatsCard
                    title="Tamanho Médio"
                    value={stats.avgSize}
                    unit="linhas"
                    description="Additions + Deletions"
                    color="purple"
                />
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">PRs Recentes</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">Últimos 5 Pull Requests analisados.</p>
                    </div>
                </div>
                <ul className="divide-y divide-gray-200">
                    {recentPRs.map((pr: NormalizedPR) => (
                        <li key={pr.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col min-w-0 flex-1 mr-4">
                                    <a href={pr.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-indigo-600 truncate hover:underline">
                                        #{pr.number} {pr.title}
                                    </a>
                                    <div className="mt-1 flex items-center text-sm text-gray-500">
                                        <span className="font-medium text-gray-900 mr-2">@{pr.author}</span>
                                        <span>&bull; {new Date(pr.createdAt).toLocaleDateString()}</span>
                                        <span className="ml-2 text-xs bg-gray-100 rounded px-1 text-gray-600">
                                            {pr.additions + pr.deletions} loc
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end text-sm text-gray-500 shrink-0">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${pr.mergedAt
                                            ? 'bg-green-100 text-green-800'
                                            : (pr.closedAt ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800')
                                        }`}>
                                        {pr.mergedAt ? 'Merged' : (pr.closedAt ? 'Closed' : 'Open')}
                                    </span>
                                    <div className="mt-1 text-xs">
                                        {pr.timeToMerge ? `${pr.timeToMerge} min` : (pr.mergedAt ? '< 1 min' : '-')}
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                    {recentPRs.length === 0 && (
                        <li className="px-4 py-8 text-center text-gray-500">Nenhum PR encontrado.</li>
                    )}
                </ul>
            </div>
        </div>
    )
}
