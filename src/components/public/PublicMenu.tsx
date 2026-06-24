'use client';

import React, { useState } from 'react';
import MenuHeader from './MenuHeader';
import CategoryNav from './CategoryNav';
import ProductCard from './ProductCard';
import Cart from './Cart';
import CartButton from './CartButton';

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
  category: any; // Can be Category object or ID depending on population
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

interface PublicMenuProps {
  settings: Settings;
  categories: Category[];
  products: Product[];
}

export default function PublicMenu({ settings, categories, products }: PublicMenuProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter products by search query
  const filteredProducts = products.filter((product) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    
    return (
      product.name.toLowerCase().includes(query) ||
      (product.description && product.description.toLowerCase().includes(query))
    );
  });

  // Filter featured products (only show if available and matches search)
  const featuredProducts = products.filter(
    (product) => product.featured && product.available && 
    (searchQuery ? product.name.toLowerCase().includes(searchQuery.toLowerCase()) : true)
  );

  // Group products by category
  const getProductsByCategory = (categoryId: string) => {
    return filteredProducts
      .filter((p) => {
        const pCatId = typeof p.category === 'object' ? p.category._id : p.category;
        return pCatId === categoryId;
      })
      .sort((a, b) => a.order - b.order);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Public Header */}
      <MenuHeader
        shopName={settings.shopName}
        welcomeMessage={settings.welcomeMessage}
        logoUrl={settings.logoUrl}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Sticky Category Navigation */}
      {categories.length > 0 && <CategoryNav categories={categories} />}

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Products Column (Left) */}
          <div className="lg:col-span-3 space-y-12">
            
            {/* Highlights Section */}
            {featuredProducts.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <span className="text-xl">⭐</span>
                  <h2 className="font-serif text-2xl font-semibold text-neutral-dark">
                    Nossos Destaques
                  </h2>
                </div>
                
                {/* Horizontal scrollable grid */}
                <div className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1 no-scrollbar -mx-4 md:mx-0 px-4 md:px-0">
                  {featuredProducts.map((product) => (
                    <div key={product._id} className="w-[240px] md:w-[280px] shrink-0">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Menu by Categories */}
            <div className="space-y-12">
              {categories.map((category) => {
                const categoryProducts = getProductsByCategory(category._id);
                if (categoryProducts.length === 0) return null;

                return (
                  <section
                    key={category._id}
                    id={`category-${category.slug}`}
                    className="scroll-mt-24 space-y-5"
                  >
                    <div className="border-b border-[#F2EFE9] pb-2 flex items-center justify-between">
                      <h3 className="font-serif text-2xl font-semibold text-neutral-dark">
                        {category.name}
                      </h3>
                      <span className="text-xs text-neutral-light font-medium">
                        {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'itens'}
                      </span>
                    </div>

                    {/* Responsive Grid: 1 col mobile, 2 tablet, 3 desktop */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {categoryProducts.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  </section>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <span className="text-5xl mb-4 select-none">🧁</span>
                  <h3 className="font-serif text-xl font-semibold text-neutral-dark mb-1">
                    Nenhum doce encontrado
                  </h3>
                  <p className="text-neutral-light text-sm max-w-xs">
                    Não encontramos resultados para "{searchQuery}". Tente buscar por outros termos!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Cart Column (Right) - Desktop Sticky Sidebar */}
          <div className="lg:col-span-1 h-full">
            <Cart settings={settings} isMobileDrawer={false} />
          </div>
        </div>
      </main>

      {/* Floating Cart Button for Mobile */}
      <CartButton />

      {/* Mobile Cart Drawer Overlay */}
      <Cart settings={settings} isMobileDrawer={true} />
    </div>
  );
}
