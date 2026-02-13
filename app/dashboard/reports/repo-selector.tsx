'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function RepoSelector() {
    const [repo, setRepo] = useState('')
    const router = useRouter()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (repo.includes('/')) {
            router.push(`/dashboard/reports?repo=${repo}`)
        } else {
            alert('Formato inválido. Use: owner/repo')
        }
    }

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow border border-gray-200">
            <h2 className="text-lg font-medium mb-4">Selecione um Repositório</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Repositório (owner/repo)</label>
                    <input
                        type="text"
                        value={repo}
                        onChange={(e) => setRepo(e.target.value)}
                        placeholder="ex: facebook/react"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                </div>
                <button
                    type="submit"
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    Visualizar Relatório
                </button>
            </form>
        </div>
    )
}
