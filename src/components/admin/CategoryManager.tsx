'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

interface Category {
  _id: string;
  name: string;
  slug: string;
  order: number;
}

interface CategoryManagerProps {
  categories: Category[];
  onUpdate: () => void;
}

export default function CategoryManager({ categories, onUpdate }: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const loadingToast = toast.loading('Adicionando categoria...');

    try {
      const nextOrder = categories.length > 0 
        ? Math.max(...categories.map(c => c.order)) + 1 
        : 0;

      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName.trim(), order: nextOrder }),
      });

      const data = await res.json();
      toast.dismiss(loadingToast);

      if (!res.ok) {
        toast.error(data.error || 'Erro ao adicionar categoria.');
      } else {
        toast.success('Categoria adicionada com sucesso!');
        setNewCategoryName('');
        onUpdate();
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error('Erro de conexão ao adicionar categoria.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveRename = async (id: string) => {
    if (!editingName.trim()) {
      toast.error('O nome da categoria não pode ser vazio.');
      return;
    }

    const loadingToast = toast.loading('Renomeando categoria...');

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editingName.trim() }),
      });

      const data = await res.json();
      toast.dismiss(loadingToast);

      if (!res.ok) {
        toast.error(data.error || 'Erro ao renomear categoria.');
      } else {
        toast.success('Categoria renomeada com sucesso!');
        setEditingId(null);
        onUpdate();
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error('Erro de conexão ao renomear categoria.');
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Tem certeza de que deseja excluir a categoria "${name}"?`)) return;

    const loadingToast = toast.loading('Excluindo categoria...');

    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      toast.dismiss(loadingToast);

      if (!res.ok) {
        toast.error(data.error || 'Erro ao excluir categoria.');
      } else {
        toast.success('Categoria excluída com sucesso!');
        onUpdate();
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error('Erro de conexão ao excluir categoria.');
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const current = categories[index];
    const target = categories[targetIndex];

    const toastId = toast.loading('Reordenando...');

    try {
      // Swap order values
      const currentOrder = current.order;
      const targetOrder = target.order === currentOrder 
        ? (direction === 'up' ? currentOrder - 1 : currentOrder + 1)
        : target.order;

      // Update current
      const res1 = await fetch(`/api/categories/${current._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: targetOrder }),
      });

      // Update target
      const res2 = await fetch(`/api/categories/${target._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: currentOrder }),
      });

      toast.dismiss(toastId);

      if (res1.ok && res2.ok) {
        toast.success('Ordem atualizada!');
        onUpdate();
      } else {
        toast.error('Erro ao salvar nova ordenação.');
      }
    } catch (err) {
      toast.dismiss(toastId);
      toast.error('Erro de conexão ao reordenar.');
    }
  };

  return (
    <div className="bg-white border border-[#F2EFE9] rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-[#F2EFE9] pb-4">
        <h3 className="font-serif text-xl font-semibold text-neutral-dark">
          Gerenciador de Categorias
        </h3>
        <p className="text-xs text-neutral-light mt-1">
          Crie, renomeie e ordene as seções do seu cardápio.
        </p>
      </div>

      {/* Inline Add Category Form */}
      <form onSubmit={handleAddCategory} className="flex gap-2">
        <input
          type="text"
          placeholder="Nova categoria (ex: Bolos de Festa)"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          required
          className="flex-1 px-4 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary/95 transition-colors shadow-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:bg-primary/55"
        >
          {isSubmitting ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>+ Adicionar</span>
          )}
        </button>
      </form>

      {/* Categories List */}
      <div className="divide-y divide-[#FAFAF8] border border-[#F2EFE9] rounded-xl overflow-hidden">
        {categories.length === 0 ? (
          <div className="p-8 text-center text-neutral-light text-sm bg-[#FAFAF8]/40">
            Nenhuma categoria cadastrada ainda.
          </div>
        ) : (
          categories.map((cat, index) => {
            const isEditing = editingId === cat._id;
            
            return (
              <div
                key={cat._id}
                className="flex items-center justify-between p-3.5 bg-white hover:bg-[#FAFAF8]/40 transition-colors gap-3"
              >
                {/* Name / Edit Input */}
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="flex-1 max-w-xs px-2.5 py-1 rounded-lg border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveRename(cat._id)}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Salvar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Cancelar"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <span className="font-sans text-sm font-semibold text-neutral-dark truncate block">
                      {cat.name}
                    </span>
                  )}
                </div>

                {/* Actions (Move, Edit, Delete) */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* Reorder Up */}
                  <button
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-1.5 text-neutral-light hover:text-neutral-dark hover:bg-[#F5F4F0] rounded-lg disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
                    title="Mover para Cima"
                  >
                    ▲
                  </button>
                  
                  {/* Reorder Down */}
                  <button
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === categories.length - 1}
                    className="p-1.5 text-neutral-light hover:text-neutral-dark hover:bg-[#F5F4F0] rounded-lg disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
                    title="Mover para Baixo"
                  >
                    ▼
                  </button>

                  <div className="h-4 w-[1px] bg-[#EAE8E2] mx-1" />

                  {/* Edit Button */}
                  {!isEditing && (
                    <button
                      onClick={() => {
                        setEditingId(cat._id);
                        setEditingName(cat.name);
                      }}
                      className="p-1.5 text-neutral-light hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer"
                      title="Renomear"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                      </svg>
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDeleteCategory(cat._id, cat.name)}
                    className="p-1.5 text-neutral-light hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Excluir"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9 9m9.768-1.5-.534 9a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
