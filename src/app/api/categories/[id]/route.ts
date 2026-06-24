import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { name, order } = body;

    await connectDB();

    const category = await Category.findById(params.id);
    if (!category) {
      return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 });
    }

    if (name !== undefined) {
      category.name = name.trim();
    }
    if (order !== undefined) {
      category.order = Number(order);
    }

    await category.save();
    return NextResponse.json(category);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao atualizar categoria' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    await connectDB();

    // Check if there are any products linked to this category
    const linkedProductsCount = await Product.countDocuments({ category: params.id });
    if (linkedProductsCount > 0) {
      return NextResponse.json(
        {
          error: `Não é possível excluir esta categoria pois ela possui ${linkedProductsCount} produto(s) vinculado(s).`
        },
        { status: 400 }
      );
    }

    const deletedCategory = await Category.findByIdAndDelete(params.id);
    if (!deletedCategory) {
      return NextResponse.json({ error: 'Categoria não encontrada' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Categoria excluída com sucesso' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao excluir categoria' }, { status: 500 });
  }
}
