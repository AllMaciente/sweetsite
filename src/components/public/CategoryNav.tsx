'use client';

import React, { useEffect, useState } from 'react';

interface CategoryNavProps {
  categories: { _id: string; name: string; slug: string }[];
}

export default function CategoryNav({ categories }: CategoryNavProps) {
  const [activeSlug, setActiveSlug] = useState<string>('');

  useEffect(() => {
    if (categories.length > 0 && !activeSlug) {
      setActiveSlug(categories[0].slug);
    }
  }, [categories, activeSlug]);

  useEffect(() => {
    if (categories.length === 0) return;

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const categorySlug = entry.target.id.replace('category-', '');
          setActiveSlug(categorySlug);
        }
      });
    };

    const observerOptions = {
      root: null,
      rootMargin: '-120px 0px -70% 0px', // Trigger when section occupies the top area
      threshold: 0,
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    categories.forEach((cat) => {
      const el = document.getElementById(`category-${cat.slug}`);
      if (el) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [categories]);

  const scrollToCategory = (slug: string) => {
    const el = document.getElementById(`category-${slug}`);
    if (el) {
      const yOffset = -70; // Adjust for the sticky nav height
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveSlug(slug);
    }
  };

  return (
    <nav className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[#F2EFE9] shadow-xs overflow-x-auto no-scrollbar py-3">
      <div className="max-w-4xl mx-auto px-4 flex gap-2 md:justify-center">
        {categories.map((cat) => {
          const isActive = activeSlug === cat.slug;
          return (
            <button
              key={cat._id}
              onClick={() => scrollToCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-xs md:text-sm font-medium transition-all duration-300 cursor-pointer select-none ${
                isActive
                  ? 'bg-primary text-white shadow-md shadow-primary/20 transform scale-[1.02]'
                  : 'bg-white text-neutral-light border border-[#EBE8E2] hover:bg-[#F5F4F0] hover:text-neutral-dark'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
