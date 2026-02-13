'use client'

import { ingestRepo } from '@/app/actions/ingest'
import { useState } from 'react'

export default function IngestPage() {
    const [owner, setOwner] = useState('facebook')
    const [repo, setRepo] = useState('react')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<any>(null)

    async function handleIngest() {
        setLoading(true)
        setResult(null)
        try {
            const res = await ingestRepo(owner, repo)
            setResult(res)
        } catch (e: any) {
            setResult({ success: false, error: e.message })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-8 max-w-2xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold">Teste de Ingestão de PRs</h1>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Owner</label>
                    <input
                        value={owner}
                        onChange={e => setOwner(e.target.value)}
                        className="w-full border p-2 rounded"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Repo</label>
                    <input
                        value={repo}
                        onChange={e => setRepo(e.target.value)}
                        className="w-full border p-2 rounded"
                    />
                </div>
            </div>

            <button
                onClick={handleIngest}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
                {loading ? 'Ingesting...' : 'Ingest 5 PRs'}
            </button>

            {result && (
                <div className={`p-4 rounded ${result.success ? 'bg-green-100' : 'bg-red-100'}`}>
                    <pre>{JSON.stringify(result, null, 2)}</pre>
                </div>
            )}
        </div>
    )
}
