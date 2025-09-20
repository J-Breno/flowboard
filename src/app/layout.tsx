import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { ToastProvider } from '@/components/ToastProvider'
import ThemeWrapper from '@/components/ThemeWrapper'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'FlowBoard - Seu Kanban Pessoal',
  description: 'Um aplicativo de produtividade estilo Kanban/Trello',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <ThemeWrapper>
            <ToastProvider />
            {children}
          </ThemeWrapper>
        </ThemeProvider>
      </body>
    </html>
  )
}