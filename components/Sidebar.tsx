'use client'

import { useUser } from '@/lib/hooks/useUser'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/app/actions/auth'

export function Sidebar() {
    const { user } = useUser()
    const pathname = usePathname()

    if (!user) return null

    const isAdmin = user.role === 'SUPER_ADMIN'
    const isManager = user.role === 'MANAGER' || isAdmin
    const isDev = user.role === 'DEV'

    return (
        <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white">
            <div className="flex h-16 items-center border-b border-gray-100 px-6">
                <Link href="/dashboard" className="flex items-center gap-2 font-bold text-gray-900">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    GitHub Analyzer
                </Link>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-4">
                {/* Dashboard Link - Always visible for everyone except PENDING? */}
                <Link
                    href="/dashboard"
                    className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium ${pathname === '/dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    Dashboard
                </Link>

                {isManager && (
                    <Link
                        href="/dashboard/reports"
                        className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith('/dashboard/reports') ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        Relatórios
                    </Link>
                )}

                {isDev && (
                    <Link
                        href="/dev/reports"
                        className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith('/dev/reports') ? 'bg-green-50 text-green-700' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        Meus Relatórios
                    </Link>
                )}

                {isAdmin && (
                    <>
                        <div className="mt-8 mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Admin
                        </div>
                        <Link
                            href="/admin/team"
                            className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith('/admin/team') ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            Time & Roles
                        </Link>
                        <Link
                            href="/admin/settings"
                            className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium ${pathname.startsWith('/admin/settings') ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            Configurações
                        </Link>
                    </>
                )}
            </nav>

            <div className="border-t border-gray-100 p-4">
                <div className="flex items-center gap-3">
                    {user.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="h-9 w-9 rounded-full bg-gray-100" />
                    ) : (
                        <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                            {user.name?.[0] || user.github_handle[0]}
                        </div>
                    )}
                    <div className="flex-1 overflow-hidden">
                        <p className="truncate text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="truncate text-xs text-gray-500 capitalize">{user.role.toLowerCase().replace('_', ' ')}</p>
                    </div>
                    <button
                        onClick={() => signOut()}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                        title="Sair"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </div>
        </aside>
    )
}
