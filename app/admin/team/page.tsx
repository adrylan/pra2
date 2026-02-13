import { getUsers } from '@/app/actions/team'
import { UserTable } from '@/app/admin/team/user-table'
import type { User } from '@/types/database'

export default async function TeamPage() {
    let users: User[] = []

    try {
        const result = await getUsers()
        users = result.users as User[]
    } catch (error) {
        // Log error but render empty table
        console.error(error)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                        Gerenciamento de Time
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Gerencie os usuários e suas permissões de acesso ao sistema.
                    </p>
                </div>
            </div>

            <UserTable initialUsers={users} />
        </div>
    )
}
