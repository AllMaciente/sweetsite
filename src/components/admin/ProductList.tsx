'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

interface Category {
  _id: string;
  name: string;
}

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  category: Category | string; // Populated or ID
  available: boolean;
  featured: boolean;
  order: number;
}

interface ProductListProps {
  products: Product[];
  categories: Category[];
  onEdit: (product: Product) => void;
  onAddNew: () => void;
  onUpdate: () => void;
}

export default function ProductList({
  products,
  categories,
  onEdit,
  onAddNew,
  onUpdate,
}: ProductListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const formatPrice = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getCategoryName = (product: Product) => {
    if (typeof product.category === 'object' && product.category) {
      return product.category.name;
    }
    const cat = categories.find((c) => c._id === product.category);
    return cat ? cat.name : 'Sem categoria';
  };

  const getCategoryId = (product: Product) => {
    if (typeof product.category === 'object' && product.category) {
      return product.category._id;
    }
    return product.category;
  };

  // Filter products by search term and selected category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const catId = getCategoryId(product);
    const matchesCategory = selectedCategory === 'all' || catId === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleToggleAvailable = async (product: Product) => {
    const loading = toast.loading('Atualizando status...');
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !product.available }),
      });
      toast.dismiss(loading);

      if (res.ok) {
        toast.success('Disponibilidade atualizada!');
        onUpdate();
      } else {
        const errData = await res.json();
        toast.error(errData.error || 'Erro ao atualizar disponibilidade.');
      }
    } catch (e) {
      toast.dismiss(loading);
      toast.error('Erro de conexão.');
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    const loading = toast.loading('Atualizando destaque...');
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featured: !product.featured }),
      });
      toast.dismiss(loading);

      if (res.ok) {
        toast.success('Status de destaque atualizado!');
        onUpdate();
      } else {
        const errData = await res.json();
        toast.error(errData.error || 'Erro ao atualizar destaque.');
      }
    } catch (e) {
      toast.dismiss(loading);
      toast.error('Erro de conexão.');
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Tem certeza de que deseja excluir o doce "${product.name}"?`)) return;

    const loading = toast.loading('Excluindo doce...');
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: 'DELETE',
      });
      toast.dismiss(loading);

      if (res.ok) {
        toast.success('Doce excluído com sucesso!');
        onUpdate();
      } else {
        const errData = await res.json();
        toast.error(errData.error || 'Erro ao excluir doce.');
      }
    } catch (e) {
      toast.dismiss(loading);
      toast.error('Erro de conexão.');
    }
  };

  const handleMoveProduct = async (productIndex: number, direction: 'up' | 'down') => {
    // Reordering products is only valid when filtered by a specific category
    if (selectedCategory === 'all') {
      toast.error('Selecione uma categoria específica para poder reordenar os itens.');
      return;
    }

    const targetIndex = direction === 'up' ? productIndex - 1 : productIndex + 1;
    if (targetIndex < 0 || targetIndex >= filteredProducts.length) return;

    const current = filteredProducts[productIndex];
    const target = filteredProducts[targetIndex];

    const loading = toast.loading('Reordenando...');
    try {
      const currentOrder = current.order;
      const targetOrder = target.order === currentOrder 
        ? (direction === 'up' ? currentOrder - 1 : currentOrder + 1)
        : target.order;

      const res1 = await fetch(`/api/products/${current._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: targetOrder }),
      });

      const res2 = await fetch(`/api/products/${target._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: currentOrder }),
      });

      toast.dismiss(loading);

      if (res1.ok && res2.ok) {
        toast.success('Ordem atualizada!');
        onUpdate();
      } else {
        toast.error('Erro ao reordenar produtos.');
      }
    } catch (err) {
      toast.dismiss(loading);
      toast.error('Erro ao conectar.');
    }
  };

  return (
    <div className="bg-white border border-[#F2EFE9] rounded-2xl p-6 shadow-sm space-y-5">
      
      {/* Header and Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F2EFE9] pb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold text-neutral-dark">
            Cardápio de Doces
          </h3>
          <p className="text-xs text-neutral-light mt-1">
            Gerencie as delícias do seu menu, mude preços e atualize disponibilidade.
          </p>
        </div>
        
        <button
          onClick={onAddNew}
          className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary/95 transition-colors shadow-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer self-start md:self-auto"
        >
          <span>+ Novo Produto</span>
        </button>
      </div>

      {/* Filter controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search input */}
        <div className="sm:col-span-2 relative">
          <input
            type="text"
            placeholder="Buscar doce pelo nome ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-2 pl-9 rounded-xl border border-[#E5E0D8] text-xs text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8A297]">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21-21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.603 10.603Z" />
            </svg>
          </div>
        </div>

        {/* Category select */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-[#E5E0D8] text-xs text-neutral-dark bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
        >
          <option value="all">Todas as categorias</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto border border-[#F2EFE9] rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAF8] text-neutral-dark border-b border-[#F2EFE9] text-xs font-semibold">
              <th className="p-3.5">Doces ({filteredProducts.length})</th>
              <th className="p-3.5">Categoria</th>
              <th className="p-3.5">Preço</th>
              <th className="p-3.5 text-center">Disponível</th>
              <th className="p-3.5 text-center">Destaque</th>
              <th className="p-3.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FAFAF8] text-xs md:text-sm">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-neutral-light text-xs bg-white">
                  Nenhum doce cadastrado ou encontrado.
                </td>
              </tr>
            ) : (
              filteredProducts.map((prod, index) => (
                <tr key={prod._id} className="hover:bg-[#FAFAF8]/40 transition-colors">
                  {/* Name and Thumbnail */}
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#FAFAF8] border border-[#F2EFE9] flex items-center justify-center shrink-0">
                        {prod.imageUrl ? (
                          <img src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl select-none">🎂</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-neutral-dark truncate block max-w-[160px] md:max-w-[240px]">
                          {prod.name}
                        </span>
                        {prod.description && (
                          <span className="text-[10px] text-neutral-light truncate block max-w-[160px] md:max-w-[240px] mt-0.5">
                            {prod.description}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="p-3.5 font-medium text-neutral-dark">
                    {getCategoryName(prod)}
                  </td>

                  {/* Price */}
                  <td className="p-3.5 font-semibold text-neutral-dark">
                    {formatPrice(prod.price)}
                  </td>

                  {/* Available Toggle */}
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => handleToggleAvailable(prod)}
                      className={`relative inline-flex items-center h-5 w-9 rounded-full transition-colors duration-200 focus:outline-none cursor-pointer ${
                        prod.available ? 'bg-emerald-600' : 'bg-[#EAE8E2]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                          prod.available ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </td>

                  {/* Featured Toggle */}
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => handleToggleFeatured(prod)}
                      className={`relative inline-flex items-center h-5 w-9 rounded-full transition-colors duration-200 focus:outline-none cursor-pointer ${
                        prod.featured ? 'bg-accent' : 'bg-[#EAE8E2]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                          prod.featured ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </td>

                  {/* Actions (Edit, Delete, Order) */}
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* Only allow reordering if sorted by category */}
                      {selectedCategory !== 'all' && (
                        <>
                          <button
                            onClick={() => handleMoveProduct(index, 'up')}
                            disabled={index === 0}
                            className="p-1 text-neutral-light hover:text-neutral-dark hover:bg-[#F5F4F0] rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                            title="Mover para cima"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => handleMoveProduct(index, 'down')}
                            disabled={index === filteredProducts.length - 1}
                            className="p-1 text-neutral-light hover:text-neutral-dark hover:bg-[#F5F4F0] rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                            title="Mover para baixo"
                          >
                            ▼
                          </button>
                          <div className="h-4 w-[1px] bg-[#EAE8E2] mx-1" />
                        </>
                      )}

                      <button
                        onClick={() => onEdit(prod)}
                        className="p-1.5 text-neutral-light hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer"
                        title="Editar Doce"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleDelete(prod)}
                        className="p-1.5 text-neutral-light hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Excluir Doce"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9 9m9.768-1.5-.534 9a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</div>
);
}
