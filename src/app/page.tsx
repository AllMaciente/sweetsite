import type { Metadata } from 'next';
import connectDB from '@/lib/mongodb';
import Settings from '@/models/Settings';
import Category from '@/models/Category';
import Product from '@/models/Product';
import PublicMenu from '@/components/public/PublicMenu';

export const revalidate = 30;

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
  // Default fallback values if database connection fails
  let settings = {
    shopName: 'SweetSite',
    welcomeMessage: 'Feito com amor e dedicação 🍫✨',
    whatsappNumber: '47999990000',
    whatsappMessage: `🎂 *Novo Pedido — {{shopName}}*

👤 *Cliente:* {{cliente}}
📅 *Data:* {{data}}

🛒 *Itens:*
{{itens}}

💰 *Total: {{total}}*

📝 *Observações:* {{observacoes}}`,
    primaryColor: '#D4856A',
    logoUrl: '',
  };
  
  let categories: any[] = [];
  let products: any[] = [];
  let connectionError = false;

  try {
    await connectDB();

    // Fetch settings or fallback to defaults
    let settingsObj = await Settings.findOne({});
    if (!settingsObj) {
      settingsObj = await Settings.create(settings);
    }

    // Fetch categories sorted by custom order
    const categoriesObj = await Category.find({}).sort({ order: 1, createdAt: 1 });

    // Fetch products populated with their categories, sorted by custom order
    const productsObj = await Product.find({})
      .populate('category')
      .sort({ order: 1, createdAt: 1 });

    // Serialize Mongoose documents
    settings = JSON.parse(JSON.stringify(settingsObj));
    categories = JSON.parse(JSON.stringify(categoriesObj));
    products = JSON.parse(JSON.stringify(productsObj));
  } catch (error) {
    console.error('Erro de conexão com o banco de dados na Home:', error);
    connectionError = true;
  }

  return (
    <div className="flex-1 flex flex-col">
      {connectionError && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 px-4 py-2 text-center text-xs font-semibold z-50 relative animate-pulse">
          ⚠️ Aviso: Não foi possível conectar ao banco de dados MongoDB. Exibindo cardápio em modo de demonstração. Verifique as credenciais no arquivo <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900">.env.local</code>.
        </div>
      )}
      <PublicMenu
        settings={settings}
        categories={categories}
        products={products}
      />
    </div>
  );
}
