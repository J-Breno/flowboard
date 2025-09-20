import AuthGuard from '@/components/AuthGuard'

export default function HomePage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-white dark:bg-dark-900">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white p-8">
          Bem-vindo ao FlowBoard!
        </h1>
      </div>
    </AuthGuard>
  )
}