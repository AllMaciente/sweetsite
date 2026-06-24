import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] px-4 text-center">
      <div className="max-w-md space-y-6">
        {/* Cake Emoji with bouncing effect */}
        <span className="text-7xl block animate-bounce select-none" role="img" aria-label="Bolo de fatia">
          🍰
        </span>

        <div className="space-y-2">
          <h1 className="font-serif text-4xl font-bold text-neutral-dark tracking-tight">
            Página Não Encontrada
          </h1>
          <p className="text-sm text-neutral-light max-w-xs mx-auto">
            Oops! Parece que essa delícia de página não foi encontrada no nosso cardápio.
          </p>
        </div>

        <div>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white font-semibold text-sm rounded-xl shadow-md hover:bg-primary/95 transition-all duration-300 transform active:scale-95 cursor-pointer"
          >
            Voltar ao Cardápio
          </Link>
        </div>
      </div>
    </div>
  );
}
