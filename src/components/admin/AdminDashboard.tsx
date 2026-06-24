'use client';

import React, { useState, useEffect } from 'react';
import { signOut, useSession } from 'next-auth/react';
import ProductList from './ProductList';
import CategoryManager from './CategoryManager';
import SettingsForm from './SettingsForm';
import ProductForm from './ProductForm';

interface Category {
  _id: string;
  name: string;
  slug: string;
  order: number;
}

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  category: any;
  available: boolean;
  featured: boolean;
  order: number;
}

interface Settings {
  shopName: string;
  welcomeMessage: string;
  whatsappNumber: string;
  whatsappMessage: string;
  primaryColor: string;
  logoUrl?: string;
}

interface AdminDashboardProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialSettings: Settings;
}

export default function AdminDashboard({
  initialProducts,
  initialCategories,
  initialSettings,
}: AdminDashboardProps) {
  const { data: session } = useSession();
  
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [settings, setSettings] = useState<Settings>(initialSettings);
  
  const [activeTab, setActiveTab] = useState<'menu' | 'categories' | 'settings'>('menu');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Product Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Refetch data from API to keep state in sync
  const refreshData = async () => {
    try {
      const resProd = await fetch('/api/products');
      if (resProd.ok) {
        const dataProd = await resProd.json();
        setProducts(dataProd);
      }

      const resCat = await fetch('/api/categories');
      if (resCat.ok) {
        const dataCat = await resCat.json();
        setCategories(dataCat);
      }

      const resSet = await fetch('/api/settings');
      if (resSet.ok) {
        const dataSet = await resSet.json();
        setSettings(dataSet);
      }
    } catch (error) {
      console.error('Erro ao recarregar dados do painel:', error);
    }
  };

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleProductSaveSuccess = () => {
    setIsProductModalOpen(false);
    setEditingProduct(null);
    refreshData();
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col md:flex-row font-sans">
      
      {/* Mobile Top Nav */}
      <div className="md:hidden bg-white border-b border-[#F2EFE9] p-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎂</span>
          <span className="font-serif font-bold text-neutral-dark text-lg">
            {settings.shopName} Admin
          </span>
        </div>
        
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-neutral-light hover:text-neutral-dark p-1.5 hover:bg-[#FAFAF8] rounded-lg transition-colors cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#F2EFE9] px-4 py-2 flex flex-col gap-1.5 sticky top-[57px] z-20 shadow-md">
          <button
            onClick={() => {
              setActiveTab('menu');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'menu' ? 'bg-primary text-white' : 'text-neutral-light hover:bg-[#FAFAF8]'
            }`}
          >
            🍰 Cardápio
          </button>
          <button
            onClick={() => {
              setActiveTab('categories');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'categories' ? 'bg-primary text-white' : 'text-neutral-light hover:bg-[#FAFAF8]'
            }`}
          >
            🏷️ Categorias
          </button>
          <button
            onClick={() => {
              setActiveTab('settings');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'settings' ? 'bg-primary text-white' : 'text-neutral-light hover:bg-[#FAFAF8]'
            }`}
          >
            ⚙️ Configurações
          </button>
          <div className="border-t border-[#F2EFE9] my-1 pt-2 flex items-center justify-between px-2 text-xs">
            <span className="text-neutral-light truncate font-medium max-w-[140px]">
              Olá, {session?.user?.name || 'Admin'}
            </span>
            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="text-red-500 hover:text-red-600 font-semibold cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 bg-white border-r border-[#F2EFE9] flex-col p-6 shrink-0 sticky top-0 h-screen justify-between shadow-xs">
        <div className="space-y-8">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 border-b border-[#F2EFE9] pb-4">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded-full object-cover border border-[#E5E0D8]" />
            ) : (
              <span className="text-3xl select-none">🎂</span>
            )}
            <div className="min-w-0">
              <h2 className="font-serif font-bold text-neutral-dark truncate text-base leading-none">
                {settings.shopName}
              </h2>
              <span className="text-[10px] font-medium text-emerald-600 mt-1 block">
                Painel Online
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            <button
              onClick={() => setActiveTab('menu')}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-primary text-white shadow-md shadow-primary/10 transform translate-x-1'
                  : 'text-neutral-light hover:bg-[#FAFAF8] hover:text-neutral-dark'
              }`}
            >
              <span className="text-sm">🍰</span> Cardápio
            </button>
            
            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                activeTab === 'categories'
                  ? 'bg-primary text-white shadow-md shadow-primary/10 transform translate-x-1'
                  : 'text-neutral-light hover:bg-[#FAFAF8] hover:text-neutral-dark'
              }`}
            >
              <span className="text-sm">🏷️</span> Categorias
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-primary text-white shadow-md shadow-primary/10 transform translate-x-1'
                  : 'text-neutral-light hover:bg-[#FAFAF8] hover:text-neutral-dark'
              }`}
            >
              <span className="text-sm">⚙️</span> Configurações
            </button>
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="border-t border-[#F2EFE9] pt-4 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary">
              {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-neutral-dark truncate leading-none">
                {session?.user?.name || 'Administrador'}
              </p>
              <p className="text-[9px] text-neutral-light truncate mt-0.5">
                {session?.user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="w-full py-2 bg-[#FAFAF8] hover:bg-red-50 hover:text-red-500 border border-[#E5E0D8] hover:border-red-100 rounded-xl text-xs font-semibold text-neutral-dark transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
            </svg>
            Sair do Painel
          </button>
        </div>
      </aside>

      {/* Main Panel Body */}
      <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full overflow-y-auto">
        
        {/* Render Tab Contents */}
        {activeTab === 'menu' && (
          <ProductList
            products={products}
            categories={categories}
            onEdit={handleOpenEditProduct}
            onAddNew={handleOpenAddProduct}
            onUpdate={refreshData}
          />
        )}

        {activeTab === 'categories' && (
          <CategoryManager
            categories={categories}
            onUpdate={refreshData}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsForm
            initialSettings={settings}
            onSaveSuccess={(updated) => setSettings(updated)}
          />
        )}
      </main>

      {/* Product Form Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh] animate-slide-up">
            <ProductForm
              categories={categories}
              product={editingProduct}
              onSaveSuccess={handleProductSaveSuccess}
              onCancel={() => setIsProductModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
