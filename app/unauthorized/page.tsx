'use client'

import Link from 'next/link'

export default function UnauthorizedPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
            <div className="text-center">
                <h1 className="text-9xl font-black text-gray-200">403</h1>

                <p className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                    Acesso Negado
                </p>

                <p className="mt-4 text-gray-500">
                    Você não tem permissão para acessar esta página.
                </p>

                <Link
                    href="/"
                    className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring"
                >
                    Voltar para Início
                </Link>
            </div>
        </div>
    )
}
