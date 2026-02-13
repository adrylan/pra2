'use client'

import { updateUserRole } from '@/app/actions/team'
import type { User, UserRole } from '@/types/database'
import { useState } from 'react'

const roles: { value: UserRole; label: string; color: string }[] = [
    { value: 'SUPER_ADMIN', label: 'Super Admin', color: 'bg-purple-100 text-purple-800' },
    { value: 'MANAGER', label: 'Gestor', color: 'bg-blue-100 text-blue-800' },
    { value: 'DEV', label: 'Desenvolvedor', color: 'bg-green-100 text-green-800' },
    { value: 'PENDING', label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'IGNORED', label: 'Ignorado', color: 'bg-gray-100 text-gray-800' },
]

export function UserTable({ initialUsers }: { initialUsers: User[] }) {
    const [users, setUsers] = useState(initialUsers)
    const [loadingId, setLoadingId] = useState<string | null>(null)
    const [message, setMessage] = useState('')

    const handleRoleChange = async (userId: string, newRole: string) => {
        setLoadingId(userId)
        setMessage('')
        try {
            const result = await updateUserRole(userId, newRole as UserRole)
            if (result.success) {
                setUsers(users.map(u => (u.id === userId ? { ...u, role: newRole as UserRole } : u)))
                setMessage('Papel atualizado com sucesso.')
            } else {
                setMessage(result.error || 'Erro ao atualizar papel.')
            }
        } catch (err) {
            console.error(err)
            setMessage('Falha na conexão.')
        } finally {
            setLoadingId(null)
            // Clear message after 3s
            setTimeout(() => setMessage(''), 3000)
        }
    }

    return (
        <div>
            {message && (
                <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-gray-900 px-4 py-3 text-white shadow-lg animate-in fade-in slide-in-from-bottom-5">
                    {message}
                </div>
            )}

            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Usuário
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Papel Atual
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Ações
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50/50">
                                <td className="whitespace-nowrap px-6 py-4">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 flex-shrink-0">
                                            {user.avatar_url ? (
                                                <img className="h-10 w-10 rounded-full" src={user.avatar_url} alt="" />
                                            ) : (
                                                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
                                                    {user.name?.[0]}
                                                </div>
                                            )}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{user.name || 'Sem nome'}</div>
                                            <div className="text-sm text-gray-500">@{user.github_handle}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${roles.find((r) => r.value === user.role)?.color || 'bg-gray-100 text-gray-800'
                                            }`}
                                    >
                                        {roles.find((r) => r.value === user.role)?.label || user.role}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                    {loadingId === user.id ? (
                                        <span className="flex items-center gap-2 text-indigo-600">
                                            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Salvando...
                                        </span>
                                    ) : (
                                        <select
                                            value={user.role}
                                            onChange={(e) => {
                                                const confirmChange = window.confirm(`Deseja alterar o papel de ${user.github_handle} para ${e.target.value}?`)
                                                if (confirmChange) handleRoleChange(user.id, e.target.value)
                                            }}
                                            className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                        >
                                            {roles.map((role) => (
                                                <option key={role.value} value={role.value}>
                                                    {role.label}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
