import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: '개발 블로그', template: '%s | 개발 블로그' },
  description: 'Notion으로 운영하는 개인 기술 블로그',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <header className="border-b border-gray-200 bg-white shadow-sm">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
            <a href="/" className="text-xl font-bold text-blue-600 hover:text-blue-700">
              개발 블로그
            </a>
            <nav className="flex gap-4 text-sm text-gray-500">
              <a href="/" className="hover:text-gray-900">
                홈
              </a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-10">{children}</main>
        <footer className="mt-16 border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} 개발 블로그. Powered by Notion + Next.js
        </footer>
      </body>
    </html>
  );
}
