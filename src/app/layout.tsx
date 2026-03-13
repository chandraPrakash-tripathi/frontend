import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import GoogleProvider from '@/components/providers/GoogleProvider'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Naukri AI — Autonomous Job Agent',
  description: 'AI-powered autonomous job application agent',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <GoogleProvider>
          {children}
        </GoogleProvider>
      </body>
    </html>
  )
}