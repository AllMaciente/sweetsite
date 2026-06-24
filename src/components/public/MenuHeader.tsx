'use client';

import React from 'react';

interface MenuHeaderProps {
  shopName: string;
  welcomeMessage: string;
  logoUrl?: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function MenuHeader({
  shopName,
  welcomeMessage,
  logoUrl,
  searchQuery,
  setSearchQuery,
}: MenuHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-[#FAFAF8] pt-12 pb-8 px-4 border-b border-[#F2EFE9]">
      {/* Decorative background elements for premium craft feel */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
      
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center relative z-10">
        {/* Shop Logo */}
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={shopName}
            className="w-24 h-24 rounded-full object-cover shadow-md border-2 border-white mb-4 transition-transform hover:scale-105 duration-300"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20 mb-4 shadow-inner">
            <span className="text-3xl" role="img" aria-label="Bolo">🎂</span>
          </div>
        )}

        {/* Shop Name */}
        <h1 className="text-4xl md:text-5xl font-serif text-neutral-dark font-semibold tracking-tight mb-2">
          {shopName}
        </h1>

        {/* Welcome Message */}
        <p className="text-neutral-light text-sm md:text-base font-sans max-w-md mx-auto mb-8 italic">
          {welcomeMessage}
        </p>

        {/* Search Bar */}
        <div className="w-full max-w-md relative">
          <input
            type="text"
            placeholder="Buscar um doce maravilhoso..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-5 py-3 pl-12 rounded-full border border-[#E5E0D8] bg-white shadow-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all text-sm md:text-base"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A8A297]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21-21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.603 10.603Z"
              />
            </svg>
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-light hover:text-primary transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
