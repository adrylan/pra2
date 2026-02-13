export function StatsCard({
    title,
    value,
    unit = '',
    description,
    trend,
    color = 'indigo'
}: {
    title: string
    value: string | number
    unit?: string
    description?: string
    trend?: { value: number; label: string }
    color?: 'indigo' | 'green' | 'yellow' | 'red' | 'purple'
}) {
    const colorClasses = {
        indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
        green: 'bg-green-50 text-green-700 ring-green-600/20',
        yellow: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
        red: 'bg-red-50 text-red-700 ring-red-600/20',
        purple: 'bg-purple-50 text-purple-700 ring-purple-600/20',
    }

    return (
        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
            <dt className="truncate text-sm font-medium text-gray-500">{title}</dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                {value}<span className="text-lg font-normal text-gray-500 ml-1">{unit}</span>
            </dd>
            {description && (
                <div className="mt-2 text-sm text-gray-500">{description}</div>
            )}
            {/* Trend logic if needed */}
        </div>
    )
}
