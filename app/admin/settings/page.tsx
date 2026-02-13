import { getSystemTokenStatus } from '@/app/actions/settings'
import { SettingsForm } from './settings-form'

export default async function AdminSettingsPage() {
    const { hasToken } = await getSystemTokenStatus()

    return (
        <div className="max-w-4xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                    Configurações do Sistema
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                    Gerencie as integrações e chaves de API do sistema.
                </p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-6 py-4">
                    <h2 className="text-base font-semibold text-gray-900">
                        Integração GitHub
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Token de sistema utilizado para buscar Pull Requests e interagir com a API.
                    </p>
                </div>

                <div className="p-6">
                    <div className="mb-6 flex items-center gap-3 rounded-md bg-blue-50 p-4 text-blue-800 border border-blue-100">
                        <svg className="h-5 w-5 shrink-0 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-sm">
                            <p className="font-medium">O token exige o escopo <code>repo</code></p>
                            <p className="mt-1">Recomendamos criar um Fine-grained PAT ou um Classic PAT com acesso total aos repositórios da organização.</p>
                        </div>
                    </div>

                    <SettingsForm initialHasToken={hasToken} />
                </div>
            </div>
        </div>
    )
}
