import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Marcador en Vivo | Copa SUD',
  description: 'Marcador deportivo en vivo para fútbol y vóley',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0a0a0f] text-gray-100">
        {children}
      </body>
    </html>
  );
}
