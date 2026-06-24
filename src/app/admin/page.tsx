import React from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import SetupForm from '@/components/admin/SetupForm';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  let adminExists = false;
  let connectionError = false;
  let errorMessage = '';

  try {
    await connectDB();

    // Check if any admin exists in the database
    adminExists = (await User.countDocuments({})) > 0;
  } catch (error: any) {
    console.error('Erro de conexão com o banco de dados no painel admin:', error);
    connectionError = true;
    errorMessage = error.message || 'Falha na autenticação ou banco offline.';
  }

  // If there is a connection error, render a beautiful, helpful error dashboard
  if (connectionError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] px-4 text-center">
        <div className="w-full max-w-md bg-white border border-red-100 rounded-2xl p-8 shadow-md space-y-6">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center border border-red-100 text-red-600 mx-auto shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-bold text-neutral-dark">
              Erro de Conexão
            </h2>
            <p className="text-xs text-neutral-light leading-relaxed">
              Não foi possível estabelecer uma conexão com o banco de dados MongoDB. Por favor, verifique se as credenciais no arquivo <code className="bg-red-50 px-1.5 py-0.5 rounded font-mono text-[11px] text-red-900">.env.local</code> estão corretas e se o cluster está ativo.
            </p>
          </div>

          {errorMessage && (
            <div className="p-4 bg-[#FAFAF8] rounded-xl border border-[#F2EFE9] text-left">
              <span className="block text-[9px] font-bold text-neutral-light uppercase tracking-wider mb-1">
                Detalhes do Erro:
              </span>
              <code className="text-[11px] text-red-600 font-mono break-all leading-tight block">
                {errorMessage}
              </code>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2.5">
            <a
              href="/admin"
              className="w-full py-2.5 bg-primary text-white font-semibold text-xs rounded-xl shadow-sm hover:bg-primary/95 transition-all text-center cursor-pointer"
            >
              Tentar Novamente
            </a>
            <a
              href="/"
              className="text-xs text-neutral-light hover:text-primary font-medium transition-colors"
            >
              Ir para o Cardápio de Demonstração
            </a>
          </div>
        </div>
      </div>
    );
  }

  // If no admin exists, show the initial setup screen to create the first account
  if (!adminExists) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] px-4">
        <SetupForm />
      </div>
    );
  }

  // If admin exists, enforce authentication
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect('/admin/login');
  }

  // Fetch all necessary data for the admin panel (already connected successfully)
  const productsObj = await Product.find({})
    .populate('category')
    .sort({ order: 1, createdAt: 1 });
    
  const categoriesObj = await Category.find({}).sort({ order: 1, createdAt: 1 });
  
  let settingsObj = await Settings.findOne({});
  if (!settingsObj) {
    settingsObj = await Settings.create({
      shopName: 'SweetSite',
      welcomeMessage: 'Feito com amor e dedicação 🍫✨',
      whatsappNumber: '47999990000',
      primaryColor: '#D4856A',
    });
  }

  // Serialize Mongoose documents
  const products = JSON.parse(JSON.stringify(productsObj));
  const categories = JSON.parse(JSON.stringify(categoriesObj));
  const settings = JSON.parse(JSON.stringify(settingsObj));

  return (
    <AdminDashboard
      initialProducts={products}
      initialCategories={categories}
      initialSettings={settings}
    />
  );
}
