export type UserRole = 'SUPER_ADMIN' | 'MANAGER' | 'DEV' | 'PENDING' | 'IGNORED'

export type ReportStatus = 'draft' | 'published'

export interface User {
    id: string
    github_id: string
    github_handle: string
    name: string | null
    avatar_url: string | null
    email: string | null
    role: UserRole
    created_at: string
    last_login_at: string
}

export interface Report {
    id: string
    developer_id: string
    manager_id: string
    period: string
    status: ReportStatus
    ai_content: Record<string, unknown> | null
    edited_content: string | null
    business_context: string | null
    generated_at: string
    published_at: string | null
}

export interface PRCache {
    id: string
    developer_id: string
    period: string
    normalized_data: Record<string, unknown>
    fetched_at: string
    expires_at: string
}

export interface SystemConfig {
    id: string
    key: string
    value: string
    updated_by: string | null
    updated_at: string
}

export type Database = {
    public: {
        Tables: {
            users: {
                Row: User
                Insert: Omit<User, 'id' | 'created_at' | 'last_login_at'>
                Update: Partial<Omit<User, 'id' | 'created_at'>>
            }
            reports: {
                Row: Report
                Insert: Omit<Report, 'id' | 'generated_at'>
                Update: Partial<Omit<Report, 'id' | 'generated_at' | 'developer_id' | 'manager_id'>>
            }
            pr_cache: {
                Row: PRCache
                Insert: Omit<PRCache, 'id' | 'fetched_at'>
                Update: Partial<Omit<PRCache, 'id'>>
            }
            system_config: {
                Row: SystemConfig
                Insert: Omit<SystemConfig, 'id' | 'updated_at'>
                Update: Partial<Omit<SystemConfig, 'id'>>
            }
        }
    }
}
