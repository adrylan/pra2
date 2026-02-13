'use client'

import { useUser } from '@/lib/hooks/useUser'

export default function DevReportsPage() {
    const { user, loading } = useUser()

    if (loading) return <div>Loading...</div>

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-gray-900">Meus Relatórios</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Acompanhe sua evolução e métricas de desempenho.
                </p>
            </header>

            <div className="rounded-lg border border-gray-200 bg-white p-6 text-center">
                <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">Sem relatórios</h3>
                <p className="mt-1 text-sm text-gray-500">
                    Você ainda não possui nenhum relatório de performance publicado.
                </p>
            </div>
        </div>
    )
}
