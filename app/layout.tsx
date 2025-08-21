import './globals.css';
import React from 'react';

export const metadata = {
  title: 'AI Music Orchestrator',
  description: 'Compose 25–30s tracks with GPT, no music skills needed.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="border-b border-neutral-800">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <div className="font-bold tracking-wide">AI Music Orchestrator</div>
            <div className="text-sm text-neutral-400">Beta</div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="border-t border-neutral-800 mt-6">
          <div className="mx-auto max-w-6xl px-4 py-4 text-neutral-500 text-sm">
            © {new Date().getFullYear()} AMO — prototype.
          </div>
        </footer>
      </body>
    </html>
  );
}
