import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

export async function GET() {
  try {
    await connectDB();
    const products = await Product.find({})
      .populate('category')
      .sort({ order: 1, createdAt: 1 });
    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao buscar produtos' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      description,
      price,
      imageUrl,
      category,
      available,
      featured,
      order,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Nome do produto é obrigatório' }, { status: 400 });
    }

    if (price === undefined || isNaN(Number(price)) || Number(price) < 0) {
      return NextResponse.json({ error: 'Preço inválido' }, { status: 400 });
    }

    if (!category) {
      return NextResponse.json({ error: 'Categoria é obrigatória' }, { status: 400 });
    }

    await connectDB();

    // Verify category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 400 });
    }

    const newProduct = new Product({
      name: name.trim(),
      description: description ? description.trim() : '',
      price: Number(price),
      imageUrl: imageUrl || '',
      category,
      available: available !== undefined ? Boolean(available) : true,
      featured: featured !== undefined ? Boolean(featured) : false,
      order: order !== undefined ? Number(order) : 0,
    });

    await newProduct.save();

    const populated = await Product.findById(newProduct._id).populate('category');

    return NextResponse.json(populated, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao criar produto' },
      { status: 500 }
    );
  }
}
