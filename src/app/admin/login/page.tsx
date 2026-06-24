'use client';

import React, { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const { status } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [shopName, setShopName] = useState('SweetSite');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.shopName) {
          setShopName(data.shopName);
        }
      })
      .catch((err) => console.error('Erro ao buscar nome da loja:', err));
  }, []);

  useEffect(() => {
    if (status === 'authenticated') {
      window.location.href = '/admin';
    }
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!email.trim() || !password) {
      toast.error('Por favor, preencha todos os campos.');
      return;
    }

    setIsLoading(true);
    const loadingToast = toast.loading('Autenticando...');

    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });

      toast.dismiss(loadingToast);

      if (result?.error) {
        toast.error('E-mail ou senha inválidos.');
        return;
      }

      if (result?.ok) {
        toast.success('Login realizado com sucesso!');
        // Recarrega a página para o servidor reconhecer a sessão imediatamente
        window.location.href = '/admin';
        return;
      }

      toast.error('Não foi possível entrar. Tente novamente.');
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error('Erro no login:', error);
      toast.error('Ocorreu um erro ao tentar realizar o login.');
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading' || status === 'authenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] px-4 relative">
      <div className="absolute top-6 left-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs md:text-sm font-medium text-neutral-light hover:text-primary transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-4 h-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
            />
          </svg>
          Voltar ao cardápio
        </Link>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl border border-[#F2EFE9] shadow-md p-8 flex flex-col">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 text-primary mb-3">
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
                d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
              />
            </svg>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-neutral-dark">
            Painel Administrativo
          </h2>
          <p className="text-xs text-neutral-light mt-1">
            Entre com suas credenciais para gerenciar a {shopName}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-neutral-dark mb-1">
              E-mail
            </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="username"
              placeholder="seuemail@exemplo.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-neutral-dark mb-1">
              Senha
            </label>
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark placeholder-[#A8A297] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-primary text-white font-semibold text-sm rounded-xl shadow-md hover:bg-primary/95 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:bg-primary/55 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Entrar no Painel'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
