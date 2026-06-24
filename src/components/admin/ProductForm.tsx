'use client';

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface Category {
  _id: string;
  name: string;
}

interface Product {
  _id?: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  category: any; // Can be object with _id or string ID
  available: boolean;
  featured: boolean;
  order: number;
}

interface ProductFormProps {
  categories: Category[];
  product: Product | null; // null means we are creating a new product
  onSaveSuccess: (savedProduct: Product) => void;
  onCancel: () => void;
}

export default function ProductForm({
  categories,
  product,
  onSaveSuccess,
  onCancel,
}: ProductFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [available, setAvailable] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [order, setOrder] = useState('0');
  const [isSaving, setIsSaving] = useState(false);
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');

  const isEditing = !!product;

  // Prefill form if editing
  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setDescription(product.description || '');
      setPrice(product.price ? product.price.toString() : '');
      setImageUrl(product.imageUrl || '');
      
      const catId = typeof product.category === 'object' 
        ? product.category._id 
        : product.category;
      setCategoryId(catId || '');
      
      setAvailable(product.available !== undefined ? product.available : true);
      setFeatured(product.featured !== undefined ? product.featured : false);
      setOrder(product.order ? product.order.toString() : '0');
      
      if (product.imageUrl && !product.imageUrl.startsWith('data:')) {
        setImageInputMode('url');
      } else {
        setImageInputMode('upload');
      }
    } else {
      // Default category to first available
      if (categories.length > 0) {
        setCategoryId(categories[0]._id);
      }
    }
  }, [product, categories]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      toast.error('A imagem deve ter menos de 1MB para ser salva diretamente.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
      toast.success('Imagem carregada com sucesso!');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!name.trim()) {
      toast.error('O nome do produto é obrigatório.');
      return;
    }

    if (!price || isNaN(Number(price)) || Number(price) < 0) {
      toast.error('Preço inválido.');
      return;
    }

    if (!categoryId) {
      toast.error('Selecione uma categoria.');
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading(isEditing ? 'Atualizando produto...' : 'Criando produto...');

    try {
      const url = isEditing ? `/api/products/${product._id}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          imageUrl,
          category: categoryId,
          available,
          featured,
          order: Number(order) || 0,
        }),
      });

      const data = await res.json();
      toast.dismiss(toastId);

      if (!res.ok) {
        toast.error(data.error || 'Erro ao salvar produto.');
      } else {
        toast.success(isEditing ? 'Produto atualizado!' : 'Produto criado com sucesso!');
        onSaveSuccess(data);
      }
    } catch (err) {
      toast.dismiss(toastId);
      toast.error('Erro de conexão ao salvar produto.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="border-b border-[#F2EFE9] pb-3 mb-2 flex items-center justify-between">
        <h3 className="font-serif text-lg font-semibold text-neutral-dark">
          {isEditing ? 'Editar Doce' : 'Novo Doce Maravilhoso'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="text-neutral-light hover:text-neutral-dark transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left Column: Info */}
        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              Nome do Doce <span className="text-primary">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Ex: Brigadeiro Belga ao Leite"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              Categoria <span className="text-primary">*</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark bg-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            >
              <option value="" disabled>Selecione uma categoria...</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price & Order */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-dark mb-1">
                Preço (R$) <span className="text-primary">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                placeholder="0,00"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-dark mb-1">
                Ordem de Exibição
              </label>
              <input
                type="number"
                min="0"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              Descrição do Doce
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva os ingredientes, peso, tamanho..."
              rows={3}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all resize-none"
            />
          </div>
        </div>

        {/* Right Column: Image & Toggles */}
        <div className="space-y-4">
          {/* Image Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-neutral-dark">
                Imagem do Doce
              </label>
              <div className="flex bg-[#F5F4F0] p-0.5 rounded-lg border border-[#EBE8E2]">
                <button
                  type="button"
                  onClick={() => setImageInputMode('upload')}
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                    imageInputMode === 'upload' ? 'bg-white shadow-xs text-neutral-dark' : 'text-neutral-light'
                  }`}
                >
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                    imageInputMode === 'url' ? 'bg-white shadow-xs text-neutral-dark' : 'text-neutral-light'
                  }`}
                >
                  URL
                </button>
              </div>
            </div>

            {imageInputMode === 'upload' ? (
              <div className="flex items-center gap-3">
                <label className="flex-1 px-4 py-3 bg-[#FAFAF8] border border-dashed border-[#E5E0D8] rounded-xl hover:bg-[#F2EFE9] text-xs font-medium text-neutral-light hover:text-neutral-dark cursor-pointer transition-colors text-center block">
                  Escolher arquivo de imagem
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://exemplo.com/foto-do-doce.jpg"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
            )}

            {/* Image Preview */}
            <div className="mt-2.5 flex items-center justify-center border border-[#F2EFE9] bg-[#FAFAF8] rounded-xl overflow-hidden aspect-video relative max-h-28">
              {imageUrl ? (
                <>
                  <img src={imageUrl} alt="Preview do produto" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full hover:bg-black/80 transition-colors cursor-pointer"
                    title="Remover Imagem"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </>
              ) : (
                <div className="text-center text-neutral-light/60 text-[11px] p-4">
                  <span className="text-3xl block mb-1">🍰</span>
                  Sem imagem. Aparecerá o ícone padrão no cardápio.
                </div>
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="bg-[#FAFAF8] border border-[#F2EFE9] rounded-xl p-4 space-y-4">
            {/* Available Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-neutral-dark">Disponível</h4>
                <p className="text-[10px] text-neutral-light">Disponível para compra imediata no cardápio.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#EAE8E2] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            {/* Featured Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-semibold text-neutral-dark">Destaque</h4>
                <p className="text-[10px] text-neutral-light">Aparecerá no banner de destaques horizontais.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#EAE8E2] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-accent"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="pt-4 border-t border-[#F2EFE9] flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-[#E5E0D8] text-neutral-dark hover:bg-[#F5F4F0] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2 bg-primary text-white font-semibold text-xs rounded-xl shadow-md hover:bg-primary/95 transition-all duration-300 flex items-center gap-2 cursor-pointer disabled:bg-primary/55"
        >
          {isSaving && (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {isEditing ? 'Salvar Alterações' : 'Criar Doce'}
        </button>
      </div>
    </form>
  );
}
