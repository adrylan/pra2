'use client'

import { useUser } from '@/lib/hooks/useUser'
import { signOut } from '@/app/actions/auth'

export default function PendingPage() {
    const { user } = useUser()

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
            <div className="mx-auto max-w-lg text-center">
                <div className="mb-6 flex justify-center">
                    <div className="rounded-full bg-yellow-100 p-4">
                        <svg
                            className="h-12 w-12 text-yellow-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                </div>

                <h1 className="mb-4 text-3xl font-bold text-gray-900">
                    Acesso Pendente
                </h1>

                <div className="mb-8 rounded-lg bg-white p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4 mb-4">
                        {user?.avatar_url && (
                            <img
                                src={user.avatar_url}
                                alt={user.name || 'User'}
                                className="h-12 w-12 rounded-full border-2 border-white shadow-sm"
                            />
                        )}
                        <div className="text-left">
                            <p className="font-semibold text-gray-900">{user?.name || user?.github_handle}</p>
                            <p className="text-sm text-gray-500">@{user?.github_handle}</p>
                        </div>
                    </div>

                    <p className="text-gray-600">
                        Sua conta foi criada mas ainda não foi mapeada por um administrador.
                        Por favor, aguarde a aprovação ou entre em contato com seu gestor.
                    </p>
                </div>

                <button
                    onClick={() => signOut()}
                    className="text-sm font-medium text-gray-500 hover:text-gray-900 underline"
                >
                    Sair da conta
                </button>
            </div>
        </div>
    )
}
