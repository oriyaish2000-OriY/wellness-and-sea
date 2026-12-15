import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Wellness&Venue — לוח תוכן',
  description: 'לוח תזמון תוכן ל-WELLNESS&VENUE',
  robots: { index: false, follow: false },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="he" dir="ltr" className={inter.variable}>
      <body className="min-h-screen bg-bg text-ink antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#071a1a',
              color: '#e8f4f4',
              border: '1px solid #0f3333',
              borderRadius: '10px',
              fontSize: '14px',
              fontFamily: 'Inter, system-ui, sans-serif',
            },
            success: {
              iconTheme: { primary: '#0d6e6e', secondary: '#030f0f' },
            },
            error: {
              iconTheme: { primary: '#f87171', secondary: '#030f0f' },
            },
          }}
        />
      </body>
    </html>
  )
}
