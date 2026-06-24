import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    await connectDB();
    const count = await User.countDocuments({});
    return NextResponse.json({ exists: count > 0 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao verificar administradores' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const count = await User.countDocuments({});
    
    // Block creation if an administrator already exists in the database
    if (count > 0) {
      return NextResponse.json(
        { error: 'Acesso negado. Já existe um administrador cadastrado.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return NextResponse.json(
        { error: 'Nome, e-mail e senha são obrigatórios' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'A senha deve ter pelo menos 6 caracteres' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    await newUser.save();

    return NextResponse.json(
      { message: 'Administrador criado com sucesso' },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Erro ao criar administrador' },
      { status: 500 }
    );
  }
}
