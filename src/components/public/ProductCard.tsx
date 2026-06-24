'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    available: boolean;
    featured: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const [isAnimating, setIsAnimating] = useState(false);

  const cartItem = cartItems.find((item) => item._id === product._id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleAdd = () => {
    addToCart({
      _id: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl || '',
    });
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const formatPrice = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#F2EFE9] overflow-hidden shadow-xs hover:shadow-md hover:scale-[1.02] transition-all duration-300 flex flex-col h-full relative group">
      {/* Featured Badge */}
      {product.featured && (
        <span className="absolute top-3 left-3 z-10 bg-accent text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
          Destaque ✨
        </span>
      )}

      {/* Product Image */}
      <div className="aspect-square w-full bg-[#FAFAF8] overflow-hidden relative border-b border-[#F2EFE9] flex items-center justify-center">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="text-5xl text-primary/20 select-none">🎂</div>
        )}
        
        {!product.available && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-neutral-dark/80 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
              Indisponível
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-serif text-lg font-semibold text-neutral-dark mb-1 group-hover:text-primary transition-colors line-clamp-1">
          {product.name}
        </h3>
        
        <p className="text-neutral-light text-xs md:text-sm mb-4 flex-1 line-clamp-2 h-10 overflow-hidden">
          {product.description || 'Deliciosa receita artesanal preparada com muito amor.'}
        </p>

        {/* Footer (Price + Actions) */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#FAFAF8]">
          <span className="font-sans text-base font-semibold text-neutral-dark">
            {formatPrice(product.price)}
          </span>

          {/* Action Button */}
          {!product.available ? (
            <button
              disabled
              className="px-3 py-1.5 bg-[#F5F4F0] text-neutral-light text-xs font-medium rounded-xl border border-[#EBE8E2] cursor-not-allowed"
            >
              Esgotado
            </button>
          ) : quantity > 0 ? (
            <div className="flex items-center bg-[#FAFAF8] border border-[#EBE8E2] rounded-xl overflow-hidden shadow-xs">
              <button
                onClick={() => updateQuantity(product._id, quantity - 1)}
                className="w-8 h-8 flex items-center justify-center text-neutral-light hover:bg-[#F2EFE9] hover:text-neutral-dark transition-colors font-semibold"
                aria-label="Diminuir quantidade"
              >
                −
              </button>
              <span className="w-8 text-center text-xs font-semibold text-neutral-dark select-none">
                {quantity}
              </span>
              <button
                onClick={() => updateQuantity(product._id, quantity + 1)}
                className="w-8 h-8 flex items-center justify-center text-neutral-light hover:bg-[#F2EFE9] hover:text-neutral-dark transition-colors font-semibold"
                aria-label="Aumentar quantidade"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className={`px-4 py-1.5 bg-primary text-white text-xs font-medium rounded-xl shadow-xs hover:bg-primary/95 transition-all duration-300 transform active:scale-95 cursor-pointer ${
                isAnimating ? 'animate-ping' : ''
              }`}
            >
              Adicionar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
