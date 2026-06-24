import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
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

    await connectDB();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return NextResponse.json({ error: 'Nome do produto é obrigatório' }, { status: 400 });
      }
      product.name = name.trim();
    }

    if (description !== undefined) {
      product.description = description ? description.trim() : '';
    }

    if (price !== undefined) {
      if (isNaN(Number(price)) || Number(price) < 0) {
        return NextResponse.json({ error: 'Preço inválido' }, { status: 400 });
      }
      product.price = Number(price);
    }

    if (imageUrl !== undefined) {
      product.imageUrl = imageUrl;
    }

    if (category !== undefined) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 400 });
      }
      product.category = category;
    }

    if (available !== undefined) {
      product.available = Boolean(available);
    }

    if (featured !== undefined) {
      product.featured = Boolean(featured);
    }

    if (order !== undefined) {
      product.order = Number(order);
    }

    await product.save();

    const populated = await Product.findById(product._id).populate('category');
    return NextResponse.json(populated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar produto' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Produto excluído com sucesso' });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao excluir produto' },
      { status: 500 }
    );
  }
}
