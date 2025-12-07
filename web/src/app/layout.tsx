import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Interview Explainer',
  description: 'AI-powered explanations for coding interview problems',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg-primary">
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="w-64 bg-bg-secondary border-r border-bg-tertiary p-4 hidden md:block">
            <div className="mb-8">
              <h1 className="text-xl font-bold text-text-primary">
                Interview Explainer
              </h1>
              <p className="text-sm text-text-muted mt-1">
                Master algorithms, ace interviews
              </p>
            </div>

            <nav className="space-y-2">
              <a
                href="/"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
              >
                <span>Library</span>
              </a>
              <a
                href="/review"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
              >
                <span>Review Queue</span>
              </a>
              <a
                href="/new"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
              >
                <span>+ New Problem</span>
              </a>
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
