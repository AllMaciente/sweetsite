import type { Metadata } from 'next';
import { Playfair_Display, DM_Sans } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import AuthProvider from '@/components/AuthProvider';
import { CartProvider } from '@/context/CartContext';
import './globals.css';
import connectDB from '@/lib/mongodb';
import Settings from '@/models/Settings';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

// We can define static metadata, but we'll also fetch dynamically where possible.
// Next.js 14+ uses generateMetadata for dynamic SEO, which we will implement on pages.
export const metadata: Metadata = {
  title: 'SweetSite | Cardápio Digital',
  description: 'Feito com amor e dedicação 🎂✨',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🎂</text></svg>',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let primaryColor = '#D4856A'; // Default primary color
  
  try {
    await connectDB();
    const settings = await Settings.findOne({});
    if (settings && settings.primaryColor) {
      primaryColor = settings.primaryColor;
    }
  } catch (error) {
    console.error('Erro ao buscar configurações no layout:', error);
  }

  return (
    <html
      lang="pt-BR"
      className={`${playfair.variable} ${dmSans.variable} h-full antialiased`}
      style={{
        ['--color-primary' as any]: primaryColor,
      }}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-[#FAFAF8] text-[#2C2C2C] font-sans"
        suppressHydrationWarning
      >
        <AuthProvider>
          <CartProvider>
            <Toaster
              position="top-center"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#FFFFFF',
                  color: '#2C2C2C',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                },
              }}
            />
            <div className="flex-1 flex flex-col">{children}</div>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
