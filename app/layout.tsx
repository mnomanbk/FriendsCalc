import type {Metadata} from 'next';
import { Inter, Roboto } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/components/auth-provider';

const roboto = Roboto({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-roboto',
});

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'FriendsCalc',
  description: 'Hostel bill splitter and expense tracker for friends',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${roboto.variable} ${inter.variable}`}>
      <body className="antialiased font-roboto h-full min-h-[100dvh] bg-gray-100 dark:bg-black overflow-hidden relative flex flex-col items-center justify-center m-0">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <div className="w-full h-full min-h-[100dvh] relative overflow-hidden flex flex-col items-center">
              {children}
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
