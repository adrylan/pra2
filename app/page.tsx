export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <main className="flex flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20 blur-2xl" />
          <div className="relative rounded-2xl bg-white p-12 shadow-xl">
            <div className="mb-4 flex items-center justify-center">
              <div className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 p-4">
                <svg
                  className="h-12 w-12 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>

            <h1 className="mb-2 text-4xl font-bold tracking-tight text-gray-900">
              GitHub PR Performance Analyzer
            </h1>

            <div className="mt-6 flex items-center justify-center gap-2">
              <div className="h-3 w-3 animate-pulse rounded-full bg-green-500" />
              <span className="text-lg font-semibold text-green-600">Online</span>
            </div>

            <p className="mt-4 text-sm text-gray-500">
              v2.0 MVP (Internal Edition) • Next.js 14 • Supabase • OpenAI GPT-4o
            </p>

            <p className="mt-2 text-xs text-gray-400">
              Managed by AIOS-Master (Orion) 👑
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
