'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';

interface CartProps {
  settings: {
    shopName: string;
    whatsappNumber: string;
    whatsappMessage: string;
  };
  isMobileDrawer?: boolean;
}

export default function Cart({ settings, isMobileDrawer = false }: CartProps) {
  const {
    cartItems,
    cartTotal,
    cartCount,
    updateQuantity,
    removeFromCart,
    isCartOpen,
    setCartOpen,
    clearCart,
  } = useCart();

  const [clientName, setClientName] = useState('');
  const [observations, setObservations] = useState('');

  const formatPrice = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleSendOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || cartItems.length === 0) return;

    const whatsappNumber = settings.whatsappNumber;
    const template = settings.whatsappMessage;

    const formattedItems = cartItems
      .map(
        (item) =>
          `• ${item.quantity}x ${item.name} — ${formatPrice(item.price * item.quantity)}`
      )
      .join('\n');

    const formattedTotal = formatPrice(cartTotal);
    const formattedDate = new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    // Replace variables in the WhatsApp template
    const finalMessage = template
      .replace(/{{shopName}}/g, settings.shopName || 'SweetSite')
      .replace(/{{cliente}}/g, clientName.trim())
      .replace(/{{data}}/g, formattedDate)
      .replace(/{{itens}}/g, formattedItems)
      .replace(/{{total}}/g, formattedTotal)
      .replace(/{{observacoes}}/g, observations.trim() || 'Nenhuma');

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(finalMessage)}`;
    
    // Open WhatsApp in a new tab
    window.open(whatsappUrl, '_blank');
  };

  // If mobile drawer mode and not open, don't render anything
  if (isMobileDrawer && !isCartOpen) return null;

  const cartContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b border-[#F2EFE9] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🛒</span>
          <h2 className="font-serif text-xl font-semibold text-neutral-dark">
            Seu Carrinho
          </h2>
          <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
            {cartCount}
          </span>
        </div>
        {isMobileDrawer && (
          <button
            onClick={() => setCartOpen(false)}
            className="p-1.5 hover:bg-[#F5F4F0] rounded-full text-neutral-light hover:text-neutral-dark transition-colors cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Item List */}
      {cartItems.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#FAFAF8]/40">
          <span className="text-4xl mb-3 opacity-60 select-none">🧁</span>
          <p className="text-neutral-light text-sm font-medium">
            Seu carrinho está vazio.
          </p>
          <p className="text-neutral-light/60 text-xs mt-1">
            Adicione delícias do cardápio para começar!
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {cartItems.map((item) => (
            <div
              key={item._id}
              className="flex items-center gap-3 bg-[#FAFAF8]/80 p-2.5 rounded-xl border border-[#F2EFE9]"
            >
              {/* Thumbnail */}
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-[#F2EFE9] flex items-center justify-center shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl select-none">🎂</span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <h4 className="font-sans text-sm font-semibold text-neutral-dark truncate">
                  {item.name}
                </h4>
                <p className="text-primary text-xs font-semibold mt-0.5">
                  {formatPrice(item.price)}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center bg-white border border-[#EBE8E2] rounded-lg overflow-hidden shrink-0">
                <button
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                  className="w-6 h-6 flex items-center justify-center text-neutral-light hover:bg-[#F5F4F0] hover:text-neutral-dark font-bold text-xs cursor-pointer"
                >
                  −
                </button>
                <span className="w-6 text-center text-xs font-semibold text-neutral-dark select-none">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  className="w-6 h-6 flex items-center justify-center text-neutral-light hover:bg-[#F5F4F0] hover:text-neutral-dark font-bold text-xs cursor-pointer"
                >
                  +
                </button>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeFromCart(item._id)}
                className="text-neutral-light hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer shrink-0"
                aria-label="Remover item"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Form & Totals */}
      {cartItems.length > 0 && (
        <form onSubmit={handleSendOrder} className="p-4 border-t border-[#F2EFE9] bg-white space-y-4">
          {/* Inputs */}
          <div className="space-y-3">
            <div>
              <label htmlFor="clientName" className="block text-xs font-semibold text-neutral-dark mb-1">
                Seu Nome <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                id="clientName"
                placeholder="Como devemos te chamar?"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label htmlFor="observations" className="block text-xs font-semibold text-neutral-dark mb-1">
                Observações (Opcional)
              </label>
              <textarea
                id="observations"
                placeholder="Ex: sem amendoim, embalagem para presente..."
                rows={2}
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all resize-none"
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="pt-2 border-t border-[#FAFAF8] space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-light font-medium">
              <span>Itens no carrinho:</span>
              <span>{cartCount}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-neutral-dark font-semibold">
              <span>Total Geral:</span>
              <span className="text-lg text-neutral-dark font-bold">{formatPrice(cartTotal)}</span>
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={!clientName.trim()}
            className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-xl shadow-md hover:bg-emerald-700 disabled:bg-[#F5F4F0] disabled:text-neutral-light disabled:shadow-none disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.907h.004c4.368 0 7.926-3.558 7.93-7.93a7.9 7.9 0 0 0-2.327-5.613zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.09-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
            </svg>
            Enviar Pedido pelo WhatsApp
          </button>
        </form>
      )}
    </div>
  );

  if (isMobileDrawer) {
    return (
      <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/50 backdrop-blur-xs transition-opacity duration-300">
        <div
          className="absolute inset-0 cursor-pointer"
          onClick={() => setCartOpen(false)}
        />
        <div className="relative w-full max-h-[85vh] bg-white rounded-t-3xl overflow-hidden shadow-2xl animate-slide-up flex flex-col">
          {/* Accent bar */}
          <div className="w-12 h-1.5 bg-[#EAE8E2] rounded-full mx-auto my-3 shrink-0" />
          <div className="flex-1 overflow-hidden">{cartContent}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-fit sticky top-24 bg-white border border-[#F2EFE9] rounded-2xl shadow-sm overflow-hidden hidden lg:block">
      {cartContent}
    </div>
  );
}
