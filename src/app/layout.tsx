import './globals.css';

export const metadata = {
  title: 'Antronaut Customer Portal',
  description: 'Private customer portal for managing projects and files.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}