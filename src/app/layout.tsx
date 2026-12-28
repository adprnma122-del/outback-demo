import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: 'Outback Smash Burgers — Australian Premium Burgers',
  description: 'Order fresh smash burgers, loaded fries and cold drinks for pickup or dine-in.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${playfair.variable} bg-[#0D0D0D] text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}