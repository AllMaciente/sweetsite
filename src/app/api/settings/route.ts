import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Settings from '@/models/Settings';

export async function GET() {
  try {
    await connectDB();
    let settings = await Settings.findOne({});
    if (!settings) {
      // Create a default settings document if it does not exist yet
      settings = await Settings.create({
        shopName: 'SweetSite',
        welcomeMessage: 'Feito com amor e dedicação 🍫✨',
        whatsappNumber: '47999990000',
        primaryColor: '#D4856A',
      });
    }
    return NextResponse.json(settings);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao buscar configurações' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const {
      shopName,
      welcomeMessage,
      whatsappNumber,
      whatsappMessage,
      primaryColor,
      logoUrl,
    } = body;

    if (shopName !== undefined && !shopName.trim()) {
      return NextResponse.json({ error: 'Nome da loja é obrigatório' }, { status: 400 });
    }

    if (whatsappNumber !== undefined) {
      const cleanNumber = whatsappNumber.replace(/\D/g, '');
      if (!cleanNumber || cleanNumber.length < 10) {
        return NextResponse.json(
          { error: 'Número do WhatsApp inválido. Digite DDD + Número, apenas dígitos (ex: 47999990000)' },
          { status: 400 }
        );
      }
    }

    await connectDB();

    const updatedSettings = await Settings.findOneAndUpdate(
      {},
      {
        ...(shopName !== undefined && { shopName: shopName.trim() }),
        ...(welcomeMessage !== undefined && { welcomeMessage: welcomeMessage.trim() }),
        ...(whatsappNumber !== undefined && { whatsappNumber: whatsappNumber.replace(/\D/g, '') }),
        ...(whatsappMessage !== undefined && { whatsappMessage }),
        ...(primaryColor !== undefined && { primaryColor }),
        ...(logoUrl !== undefined && { logoUrl }),
      },
      { new: true, upsert: true }
    );

    return NextResponse.json(updatedSettings);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao salvar configurações' },
      { status: 500 }
    );
  }
}
