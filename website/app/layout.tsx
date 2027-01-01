import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-ui',
});

export const metadata: Metadata = {
  title: 'ChartFlow | Motion Studio for Traders',
  description: 'Bring market movements to life. The dedicated trading chart animation studio for forex traders, SMC educators, and financial content creators.',
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased" style={{ backgroundColor: '#0B0E14', color: '#E6E8EB' }}>
        {children}
      </body>
    </html>
  );
}
