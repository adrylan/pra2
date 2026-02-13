'use client'

import { Sidebar } from '@/components/Sidebar'
import { useUser } from '@/lib/hooks/useUser'

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { user, loading } = useUser()

    if (loading) return <div>Loading...</div>
    if (!user) return null

    // Double check authorization (although middleware already protects)
    if (user.role !== 'SUPER_ADMIN') {
        return (
            <div className="flex min-h-screen items-center justify-center p-8 text-center text-red-600">
                Área restrita apenas para Super Administradores.
            </div>
        )
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="ml-64 flex-1 p-8">
                {children}
            </main>
        </div>
    )
}
