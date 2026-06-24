import React from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import SetupForm from '@/components/admin/SetupForm';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  await connectDB();

  // Check if any admin exists in the database
  const adminExists = (await User.countDocuments({})) > 0;

  // If no admin exists, show the initial setup screen to create the first account
  if (!adminExists) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAF8] px-4">
        <SetupForm />
      </div>
    );
  }

  // If admin exists, enforce authentication
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect('/admin/login');
  }

  // Fetch all necessary data for the admin panel
  const productsObj = await Product.find({})
    .populate('category')
    .sort({ order: 1, createdAt: 1 });
    
  const categoriesObj = await Category.find({}).sort({ order: 1, createdAt: 1 });
  
  let settingsObj = await Settings.findOne({});
  if (!settingsObj) {
    settingsObj = await Settings.create({
      shopName: 'SweetSite',
      welcomeMessage: 'Feito com amor e dedicação 🍫✨',
      whatsappNumber: '47999990000',
      primaryColor: '#D4856A',
    });
  }

  // Serialize Mongoose documents to plain JSON objects for client components
  const products = JSON.parse(JSON.stringify(productsObj));
  const categories = JSON.parse(JSON.stringify(categoriesObj));
  const settings = JSON.parse(JSON.stringify(settingsObj));

  return (
    <AdminDashboard
      initialProducts={products}
      initialCategories={categories}
      initialSettings={settings}
    />
  );
}
