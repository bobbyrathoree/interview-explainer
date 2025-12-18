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
        {/* Header */}
        <header className="border-b border-bg-tertiary bg-bg-secondary">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <a href="/" className="inline-block">
              <h1 className="text-xl font-bold text-text-primary">
                Interview Explainer
              </h1>
              <p className="text-sm text-text-muted">
                Master algorithms, ace interviews
              </p>
            </a>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-6xl mx-auto p-6">
          {children}
        </main>
      </body>
    </html>
  )
}
