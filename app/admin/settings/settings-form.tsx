'use client'

import { saveSystemToken } from '@/app/actions/settings'
import { useState } from 'react'

export function SettingsForm({ initialHasToken }: { initialHasToken: boolean }) {
    const [token, setToken] = useState('')
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [message, setMessage] = useState('')
    const [hasToken, setHasToken] = useState(initialHasToken)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setStatus('loading')
        setMessage('')

        try {
            const result = await saveSystemToken(token)

            if (result.success) {
                setStatus('success')
                setMessage('Token salvo e verificado corretamente!')
                setToken('') // Clear input for security
                setHasToken(true)
            } else {
                setStatus('error')
                setMessage(result.error || 'Erro desconhecido ao salvar token')
                if (result.warning) {
                    setStatus('success') // Partial success with warning
                    setMessage(result.warning)
                }
            }
        } catch (err) {
            console.error(err)
            setStatus('error')
            setMessage('Falha ao conectar ao servidor')
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="max-w-xl">
                <label htmlFor="token" className="block text-sm font-medium leading-6 text-gray-900">
                    Personal Access Token (PAT)
                </label>
                <div className="mt-2">
                    <input
                        id="token"
                        name="token"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        placeholder="ghp_xxxxxxxxxxxx"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                {hasToken ? (
                    <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        ✅ Token Configurado
                    </span>
                ) : (
                    <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20">
                        ⚠️ Token Ausente
                    </span>
                )}
            </div>

            {status === 'loading' && (
                <div className="text-sm text-gray-500 flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Validando conexão com GitHub...
                </div>
            )}

            {message && (
                <div className={`mt-2 rounded-md p-4 ${status === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    <p className="text-sm font-medium">{message}</p>
                </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-x-6 border-t border-gray-900/10 pt-6">
                <button
                    type="button"
                    onClick={() => setToken('')}
                    className="text-sm font-semibold leading-6 text-gray-900"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={status === 'loading' || !token}
                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {status === 'loading' ? 'Verificando...' : 'Salvar Token'}
                </button>
            </div>
        </form>
    )
}
