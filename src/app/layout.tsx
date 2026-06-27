import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SportIQ — Plataforma Deportiva',
  description: 'La primera plataforma de desarrollo deportivo formativo con IA para Latinoamérica',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
