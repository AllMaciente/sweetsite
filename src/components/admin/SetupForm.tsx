'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function SetupForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!name.trim() || !email.trim() || !password) {
      toast.error('Por favor, preencha todos os campos.');
      return;
    }

    if (password.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setIsLoading(true);
    const loadingToast = toast.loading('Criando conta administrativa...');

    try {
      const res = await fetch('/api/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();
      toast.dismiss(loadingToast);

      if (!res.ok) {
        toast.error(data.error || 'Erro ao criar conta administrativa.');
      } else {
        toast.success('Conta administrativa criada! Redirecionando...');
        
        // Short delay to let them see the success toast, then redirect to login
        setTimeout(() => {
          router.push('/admin/login');
        }, 1500);
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error('Erro de conexão ao configurar administrador.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl border border-[#F2EFE9] shadow-md p-8 flex flex-col">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100 text-emerald-600 mb-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"
            />
          </svg>
        </div>
        <h2 className="font-serif text-2xl font-semibold text-neutral-dark">
          Configuração Inicial
        </h2>
        <p className="text-xs text-neutral-light mt-1">
          Crie a primeira conta de administrador para começar a gerenciar sua loja.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="setup-name" className="block text-xs font-semibold text-neutral-dark mb-1">
            Seu Nome
          </label>
          <input
            type="text"
            id="setup-name"
            placeholder="Ex: Maria da Silva"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
          />
        </div>

        <div>
          <label htmlFor="setup-email" className="block text-xs font-semibold text-neutral-dark mb-1">
            E-mail Administrativo
          </label>
          <input
            type="email"
            id="setup-email"
            placeholder="admin@seusite.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
          />
        </div>

        <div>
          <label htmlFor="setup-password" className="block text-xs font-semibold text-neutral-dark mb-1">
            Senha (mínimo 6 caracteres)
          </label>
          <input
            type="password"
            id="setup-password"
            placeholder="Escolha uma senha segura"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2.5 bg-emerald-600 text-white font-semibold text-sm rounded-xl shadow-md hover:bg-emerald-700 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:bg-emerald-600/50"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            'Criar Conta Administrativa'
          )}
        </button>
      </form>
    </div>
  );
}
