'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { UserRole } from '@/types/database'

export async function getUsers() {
    const supabase = await createClient()

    // Verify Admin Access
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: currentUserData } = await (supabase as any)
        .from('users')
        .select('role')
        .eq('github_id', user.user_metadata.provider_id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!currentUserData || (currentUserData as any).role !== 'SUPER_ADMIN') {
        throw new Error('Forbidden')
    }

    // Fetch all users
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: users, error } = await (supabase as any)
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)

    return { users: users || [] }
}

export async function updateUserRole(userId: string, newRole: UserRole) {
    const supabase = await createClient()

    // Verify Admin Access
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: currentUserData } = await (supabase as any)
        .from('users')
        .select('role')
        .eq('github_id', user.user_metadata.provider_id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!currentUserData || (currentUserData as any).role !== 'SUPER_ADMIN') {
        throw new Error('Forbidden')
    }

    // Prevent removing own SUPER_ADMIN role (safety check)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: targetUser } = await (supabase as any)
        .from('users')
        .select('github_id')
        .eq('id', userId)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (targetUser && (targetUser as any).github_id === user.user_metadata.provider_id) {
        // Allow changing other fields, but role change for self needs caution.
        // For MVP, blocking self-demotion to avoid lockout.
        if (newRole !== 'SUPER_ADMIN') {
            return { success: false, error: 'Você não pode remover seu próprio status de Super Admin.' }
        }
    }

    // Update Role
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
        .from('users')
        .update({ role: newRole })
        .eq('id', userId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/team')
    return { success: true }
}
