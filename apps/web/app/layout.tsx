import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nerochan v1',
};

const links = [
  ['/', 'Home'],
  ['/wallet', 'Wallet'],
  ['/packs', 'Packs'],
  ['/market', 'Market'],
  ['/inventory', 'Inventory'],
  ['/manga', 'Manga'],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto min-h-screen max-w-6xl p-6">
          <header className="mb-6 rounded-xl border border-border bg-panel p-4">
            <h1 className="mb-3 text-2xl font-bold">Nerochan — manga + gacha + market</h1>
            <nav className="flex flex-wrap gap-4 text-sm">
              {links.map(([href, label]) => (
                <a key={href} href={href}>
                  {label}
                </a>
              ))}
            </nav>
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
