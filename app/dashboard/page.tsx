'use client'

import { useUser } from '@/lib/hooks/useUser'
import Link from 'next/link'

export default function DashboardPage() {
    const { user, loading } = useUser()

    if (loading) {
        return <div className="flex h-full items-center justify-center">Loading...</div>
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-gray-900">
                    Olá, {user?.name?.split(' ')[0] || user?.github_handle}!
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Visão geral do seu time e performance
                </p>
            </header>

            {/* Grid de Cards */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Card 1: Relatórios Pendentes */}
                {(user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER') && (
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 bg-gray-50 px-6 py-4">
                            <h3 className="text-sm font-medium text-gray-900">Ações Pendentes</h3>
                        </div>
                        <div className="p-6">
                            <div className="text-3xl font-bold text-gray-900">0</div>
                            <p className="mt-1 text-sm text-gray-500">Relatórios aguardando revisão</p>
                            <div className="mt-6">
                                <Link
                                    href="/dashboard/reports"
                                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                                >
                                    Ver todos &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* Card 2: Status do Sistema (Admin only) */}
                {user?.role === 'SUPER_ADMIN' && (
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 bg-gray-50 px-6 py-4">
                            <h3 className="text-sm font-medium text-gray-900">Status do Token</h3>
                        </div>
                        <div className="p-6">
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-yellow-400"></div>
                                <span className="text-sm font-medium text-gray-900">Não Configurado</span>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">GitHub System Token ausente</p>
                            <div className="mt-6">
                                <Link
                                    href="/admin/settings"
                                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                                >
                                    Configurar agora &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* Card 3: Time (Admin only) */}
                {user?.role === 'SUPER_ADMIN' && (
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-100 bg-gray-50 px-6 py-4">
                            <h3 className="text-sm font-medium text-gray-900">Membros Pendentes</h3>
                        </div>
                        <div className="p-6">
                            <div className="text-3xl font-bold text-gray-900">0</div>
                            <p className="mt-1 text-sm text-gray-500">Usuários aguardando mapeamento</p>
                            <div className="mt-6">
                                <Link
                                    href="/admin/team"
                                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                                >
                                    Gerenciar Time &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>

        </div>
    )
}
