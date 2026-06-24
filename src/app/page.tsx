import type { Metadata } from 'next';
import connectDB from '@/lib/mongodb';
import Settings from '@/models/Settings';
import Category from '@/models/Category';
import Product from '@/models/Product';
import PublicMenu from '@/components/public/PublicMenu';

// Enable Incremental Static Regeneration (ISR) with a 30-second revalidation period
export const revalidate = 30;

// Dynamic SEO metadata derived from database settings
export async function generateMetadata(): Promise<Metadata> {
  try {
    await connectDB();
    const settings = await Settings.findOne({});
    return {
      title: settings?.shopName 
        ? `${settings.shopName} | Cardápio Digital` 
        : 'SweetSite | Cardápio Digital',
      description: settings?.welcomeMessage || 'Feito com amor e dedicação 🎂✨',
      icons: {
        icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🎂</text></svg>',
      },
    };
  } catch (error) {
    return {
      title: 'SweetSite | Cardápio Digital',
      description: 'Feito com amor e dedicação 🎂✨',
    };
  }
}

export default async function Home() {
  await connectDB();

  // Fetch settings or fallback to defaults
  let settingsObj = await Settings.findOne({});
  if (!settingsObj) {
    settingsObj = await Settings.create({
      shopName: 'SweetSite',
      welcomeMessage: 'Feito com amor e dedicação 🍫✨',
      whatsappNumber: '47999990000',
      primaryColor: '#D4856A',
    });
  }

  // Fetch categories sorted by custom order
  const categoriesObj = await Category.find({}).sort({ order: 1, createdAt: 1 });

  // Fetch products populated with their categories, sorted by custom order
  const productsObj = await Product.find({})
    .populate('category')
    .sort({ order: 1, createdAt: 1 });

  // Serialize Mongoose documents into plain JSON objects to pass safely to Client Components
  const settings = JSON.parse(JSON.stringify(settingsObj));
  const categories = JSON.parse(JSON.stringify(categoriesObj));
  const products = JSON.parse(JSON.stringify(productsObj));

  return (
    <PublicMenu
      settings={settings}
      categories={categories}
      products={products}
    />
  );
}
