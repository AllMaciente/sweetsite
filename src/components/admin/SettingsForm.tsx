'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

interface Settings {
  shopName: string;
  welcomeMessage: string;
  whatsappNumber: string;
  whatsappMessage: string;
  primaryColor: string;
  logoUrl?: string;
}

interface SettingsFormProps {
  initialSettings: Settings;
  onSaveSuccess: (updatedSettings: Settings) => void;
}

export default function SettingsForm({ initialSettings, onSaveSuccess }: SettingsFormProps) {
  const [shopName, setShopName] = useState(initialSettings.shopName || '');
  const [welcomeMessage, setWelcomeMessage] = useState(initialSettings.welcomeMessage || '');
  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsappNumber || '');
  const [whatsappMessage, setWhatsappMessage] = useState(initialSettings.whatsappMessage || '');
  const [primaryColor, setPrimaryColor] = useState(initialSettings.primaryColor || '#D4856A');
  const [logoUrl, setLogoUrl] = useState(initialSettings.logoUrl || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (limit to 1MB for base64 storage safety)
    if (file.size > 1024 * 1024) {
      toast.error('A imagem deve ter menos de 1MB para upload direto.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoUrl(reader.result as string);
      toast.success('Logotipo carregado com sucesso!');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!shopName.trim()) {
      toast.error('O nome da loja é obrigatório.');
      return;
    }

    const cleanPhone = whatsappNumber.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      toast.error('Por favor, informe um número de WhatsApp válido com DDD.');
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading('Salvando configurações...');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopName,
          welcomeMessage,
          whatsappNumber: cleanPhone,
          whatsappMessage,
          primaryColor,
          logoUrl,
        }),
      });

      const data = await res.json();
      toast.dismiss(toastId);

      if (!res.ok) {
        toast.error(data.error || 'Erro ao salvar configurações.');
      } else {
        toast.success('Configurações salvas com sucesso!');
        onSaveSuccess(data);
        // Refresh page to apply color changes
        window.location.reload();
      }
    } catch (err) {
      toast.dismiss(toastId);
      toast.error('Erro de conexão ao salvar configurações.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-[#F2EFE9] rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-[#F2EFE9] pb-4">
        <h3 className="font-serif text-xl font-semibold text-neutral-dark">
          Configurações da Loja
        </h3>
        <p className="text-xs text-neutral-light mt-1">
          Personalize a identidade visual e o comportamento do seu cardápio.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: General Info & Brand */}
        <div className="space-y-5">
          {/* Shop Name */}
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              Nome da Loja <span className="text-primary">*</span>
            </label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              required
              placeholder="Ex: Doce Sonho Confeitaria"
              className="w-full px-4 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>

          {/* Welcome Message */}
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              Mensagem de Boas-vindas
            </label>
            <input
              type="text"
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              placeholder="Ex: Feito com amor e dedicação 🍫✨"
              className="w-full px-4 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>

          {/* WhatsApp Number */}
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              WhatsApp para Pedidos <span className="text-primary">*</span>
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              required
              placeholder="Ex: 47999990000 (somente números)"
              className="w-full px-4 py-2 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
            <p className="text-[10px] text-neutral-light mt-1">
              Digite o DDD + número do telefone (somente números, sem espaços ou traços).
            </p>
          </div>

          {/* Color & Logo */}
          <div className="grid grid-cols-2 gap-4">
            {/* Theme Color */}
            <div>
              <label className="block text-xs font-semibold text-neutral-dark mb-1">
                Cor Primária
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-[#E5E0D8] cursor-pointer shrink-0 p-0 overflow-hidden"
                />
                <input
                  type="text"
                  value={primaryColor.toUpperCase()}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  maxLength={7}
                  className="w-full px-2 py-2 rounded-xl border border-[#E5E0D8] text-center text-sm font-mono text-neutral-dark focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
                />
              </div>
            </div>

            {/* Logo Image */}
            <div>
              <label className="block text-xs font-semibold text-neutral-dark mb-1">
                Logotipo da Loja
              </label>
              <div className="flex items-center gap-3">
                <label className="px-3 py-2 bg-[#FAFAF8] border border-[#E5E0D8] rounded-xl hover:bg-[#F2EFE9] text-xs font-medium text-neutral-dark cursor-pointer transition-colors flex items-center justify-center shrink-0">
                  Selecionar
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {logoUrl ? (
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#E5E0D8]">
                    <img src={logoUrl} alt="Logo preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 hover:opacity-100 transition-opacity duration-200 text-[9px] font-bold"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <span className="text-2xl opacity-40">🎂</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: WhatsApp Template Customizer */}
        <div className="flex flex-col h-full space-y-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-dark mb-1">
              Template da Mensagem do WhatsApp
            </label>
            <textarea
              value={whatsappMessage}
              onChange={(e) => setWhatsappMessage(e.target.value)}
              rows={8}
              required
              className="w-full px-4 py-3 rounded-xl border border-[#E5E0D8] text-sm text-neutral-dark font-sans focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all resize-none"
              placeholder="Template da mensagem de pedido..."
            />
          </div>

          {/* Variables Reference Box */}
          <div className="bg-[#FAFAF8] border border-[#F2EFE9] rounded-xl p-3.5 space-y-2">
            <h4 className="text-xs font-semibold text-neutral-dark flex items-center gap-1">
              <span>💡</span> Variáveis Disponíveis:
            </h4>
            <ul className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px] text-neutral-light font-medium">
              <li>
                <code className="bg-[#EAE8E2] text-neutral-dark px-1 py-0.5 rounded font-mono text-[10px]">
                  {"{{cliente}}"}
                </code>{' '}
                Nome do cliente
              </li>
              <li>
                <code className="bg-[#EAE8E2] text-neutral-dark px-1 py-0.5 rounded font-mono text-[10px]">
                  {"{{data}}"}
                </code>{' '}
                Data e hora
              </li>
              <li>
                <code className="bg-[#EAE8E2] text-neutral-dark px-1 py-0.5 rounded font-mono text-[10px]">
                  {"{{itens}}"}
                </code>{' '}
                Lista de doces
              </li>
              <li>
                <code className="bg-[#EAE8E2] text-neutral-dark px-1 py-0.5 rounded font-mono text-[10px]">
                  {"{{total}}"}
                </code>{' '}
                Total do pedido
              </li>
              <li>
                <code className="bg-[#EAE8E2] text-neutral-dark px-1 py-0.5 rounded font-mono text-[10px]">
                  {"{{observacoes}}"}
                </code>{' '}
                Observações
              </li>
              <li>
                <code className="bg-[#EAE8E2] text-neutral-dark px-1 py-0.5 rounded font-mono text-[10px]">
                  {"{{shopName}}"}
                </code>{' '}
                Nome da loja
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="pt-4 border-t border-[#F2EFE9] flex items-center justify-end gap-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-white hover:bg-[#F5F4F0] border border-[#E5E0D8] rounded-xl text-xs font-semibold text-neutral-dark transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          Visualizar Cardápio
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-3.5 h-3.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
            />
          </svg>
        </a>

        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2 bg-primary text-white font-semibold text-xs rounded-xl shadow-md hover:bg-primary/95 transition-all duration-300 flex items-center gap-2 cursor-pointer disabled:bg-primary/55 disabled:cursor-not-allowed"
        >
          {isSaving && (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          Salvar Configurações
        </button>
      </div>
    </form>
  );
}
