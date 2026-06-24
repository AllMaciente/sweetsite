import { loadEnvConfig } from '@next/env';
import mongoose from 'mongoose';
import Settings from '../src/models/Settings';
import Category from '../src/models/Category';
import Product from '../src/models/Product';

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Por favor, defina a variável MONGODB_URI no arquivo .env.local');
  process.exit(1);
}

const defaultWhatsappMessage = `🎂 *Novo Pedido — {{shopName}}*

👤 *Cliente:* {{cliente}}
📅 *Data:* {{data}}

🛒 *Itens:*
{{itens}}

💰 *Total: {{total}}*

📝 *Observações:* {{observacoes}}`;

async function seed() {
  try {
    console.log('Conectando ao banco de dados MongoDB...');
    await mongoose.connect(MONGODB_URI!);
    console.log('Conectado com sucesso!');

    // 1. Seed Settings
    console.log('Removendo configurações antigas...');
    await Settings.deleteMany({});
    console.log('Inserindo configurações padrão...');
    await Settings.create({
      shopName: 'SweetSite',
      welcomeMessage: 'Feito com amor e dedicação 🍫✨',
      whatsappNumber: '47999990000',
      whatsappMessage: defaultWhatsappMessage,
      primaryColor: '#D4856A',
      logoUrl: '',
    });

    // 2. Seed Categories
    console.log('Removendo categorias antigas...');
    await Category.deleteMany({});
    console.log('Inserindo novas categorias...');
    const catBrigadeiros = await Category.create({ name: 'Brigadeiros', order: 0 });
    const catBolos = await Category.create({ name: 'Bolos de Pote', order: 1 });
    const catTrufas = await Category.create({ name: 'Trufas', order: 2 });

    // 3. Seed Products
    console.log('Removendo produtos antigos...');
    await Product.deleteMany({});
    console.log('Inserindo novos produtos...');
    
    const productsData = [
      {
        name: 'Brigadeiro Gourmet Tradicional',
        description: 'Feito com chocolate belga e granulado de chocolate nobre.',
        price: 5.50,
        imageUrl: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&q=80&w=600',
        category: catBrigadeiros._id,
        available: true,
        featured: true,
        order: 0,
      },
      {
        name: 'Brigadeiro de Ninho com Nutella',
        description: 'Massa cremosa de leite Ninho recheada com Nutella pura.',
        price: 6.00,
        imageUrl: 'https://images.unsplash.com/photo-1548907040-4d42b52125e0?auto=format&fit=crop&q=80&w=600',
        category: catBrigadeiros._id,
        available: true,
        featured: false,
        order: 1,
      },
      {
        name: 'Brigadeiro de Pistache',
        description: 'Massa gourmet com pistache e envolta em pistache picadinho.',
        price: 7.00,
        imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600',
        category: catBrigadeiros._id,
        available: true,
        featured: false,
        order: 2,
      },
      {
        name: 'Bolo de Pote Oreo',
        description: 'Camadas de bolo de chocolate fofinho com recheio cremoso e pedaços de biscoito Oreo.',
        price: 15.00,
        imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=600',
        category: catBolos._id,
        available: true,
        featured: true,
        order: 0,
      },
      {
        name: 'Bolo de Pote Red Velvet',
        description: 'Massa vermelha aveludada com recheio leve de cream cheese e geleia de morango.',
        price: 16.00,
        imageUrl: 'https://images.unsplash.com/photo-1616690710400-a16d146927c5?auto=format&fit=crop&q=80&w=600',
        category: catBolos._id,
        available: true,
        featured: false,
        order: 1,
      },
      {
        name: 'Trufa de Maracujá',
        description: 'Casquinha fina de chocolate meio amargo com um recheio trufado super cremoso de maracujá.',
        price: 8.00,
        imageUrl: 'https://images.unsplash.com/photo-1549007994-cb92ca87df46?auto=format&fit=crop&q=80&w=600',
        category: catTrufas._id,
        available: true,
        featured: false,
        order: 0,
      },
      {
        name: 'Trufa Tradicional',
        description: 'Trufa cremosa de chocolate ao leite envolta em cacau em pó 100%.',
        price: 7.50,
        imageUrl: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&q=80&w=600',
        category: catTrufas._id,
        available: true,
        featured: false,
        order: 1,
      },
    ];

    await Product.insertMany(productsData);
    console.log('Todos os produtos foram semeados!');

    console.log('Banco de dados semeado com sucesso! 🎉');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Erro ao semear o banco de dados:', error);
    process.exit(1);
  }
}

seed();
