import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Antronaut Customer Portal',
  description: 'Private portal for Antronaut customers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          {/* Navigation and user info can go here */}
          <h1>Antronaut Customer Portal</h1>
        </header>
        <main>
          {children}
        </main>
        <footer>
          {/* Footer content */}
        </footer>
      </body>
    </html>
  );
}