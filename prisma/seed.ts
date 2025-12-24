import { PrismaClient } from '../node_modules/@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Nettoyer la BDD
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Database cleaned');

  // Hash du mot de passe
  const hashedPassword = await bcrypt.hash('password123', 10);

  // USERS
  const john = await prisma.user.create({
    data: {
      email: 'john@example.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      phone: '+33612345678',
      role: 'CUSTOMER',
    },
  });

  const marie = await prisma.user.create({
    data: {
      email: 'marie@example.com',
      password: hashedPassword,
      firstName: 'Marie',
      lastName: 'Dupont',
      role: 'CUSTOMER',
    },
  });

  const seller = await prisma.user.create({
    data: {
      email: 'seller@example.com',
      password: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Seller',
      phone: '+33698765432',
      role: 'SELLER',
    },
  });

  console.log('✅ Users created');

  // ADDRESSES
  const johnAddress = await prisma.address.create({
    data: {
      userId: john.id,
      street: '123 Rue de la Paix',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
      isDefault: true,
    },
  });

  const marieAddress = await prisma.address.create({
    data: {
      userId: marie.id,
      street: '456 Avenue des Champs',
      city: 'Lyon',
      postalCode: '69001',
      country: 'France',
      isDefault: true,
    },
  });

  console.log('✅ Addresses created');

  // CATEGORIES
  const electronics = await prisma.category.create({
    data: {
      name: 'Électronique',
      slug: 'electronique',
      description: 'Tous les appareils électroniques',
    },
  });

  const smartphones = await prisma.category.create({
    data: {
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Téléphones portables dernière génération',
      parentId: electronics.id,
    },
  });

  const computers = await prisma.category.create({
    data: {
      name: 'Ordinateurs',
      slug: 'ordinateurs',
      description: 'PC portables et de bureau',
      parentId: electronics.id,
    },
  });

  console.log('✅ Categories created');

  // PRODUCTS
  const iphone = await prisma.product.create({
    data: {
      name: 'iPhone 15 Pro',
      slug: 'iphone-15-pro',
      description: 'Le dernier iPhone avec puce A17 Pro',
      price: 1299.99,
      stock: 50,
      categoryId: smartphones.id,
      sellerId: seller.id,
      imageUrl: 'https://via.placeholder.com/600x600?text=iPhone+15+Pro',
    },
  });

  const samsung = await prisma.product.create({
    data: {
      name: 'Samsung Galaxy S24 Ultra',
      slug: 'samsung-galaxy-s24-ultra',
      description: 'Flagship Samsung avec S Pen',
      price: 1199.99,
      stock: 30,
      categoryId: smartphones.id,
      sellerId: seller.id,
      imageUrl: 'https://via.placeholder.com/600x600?text=Samsung+S24',
    },
  });

  const macbook = await prisma.product.create({
    data: {
      name: 'MacBook Pro 14" M3',
      slug: 'macbook-pro-14-m3',
      description: 'MacBook Pro avec puce M3',
      price: 2299.99,
      stock: 20,
      categoryId: computers.id,
      sellerId: seller.id,
      imageUrl: 'https://via.placeholder.com/600x600?text=MacBook+Pro',
    },
  });

  console.log('✅ Products created');

  // CART (panier de John)
  const johnCart = await prisma.cart.create({
    data: {
      userId: john.id,
    },
  });

  await prisma.cartItem.createMany({
    data: [
      {
        cartId: johnCart.id,
        productId: iphone.id,
        quantity: 1,
      },
      {
        cartId: johnCart.id,
        productId: macbook.id,
        quantity: 1,
      },
    ],
  });

  console.log('✅ Cart created');

  // ORDER (commande de Marie)
  const marieOrder = await prisma.order.create({
    data: {
      userId: marie.id,
      addressId: marieAddress.id,
      total: 1199.99,
      status: 'DELIVERED',
      paymentMethod: 'card',
    },
  });

  await prisma.orderItem.create({
    data: {
      orderId: marieOrder.id,
      productId: samsung.id,
      quantity: 1,
      price: 1199.99,
    },
  });

  console.log('✅ Orders created');

  // REVIEWS
  await prisma.review.createMany({
    data: [
      {
        productId: iphone.id,
        userId: marie.id,
        rating: 5,
        title: 'Excellent téléphone !',
        comment: "Meilleur iPhone que j'ai eu",
      },
      {
        productId: samsung.id,
        userId: john.id,
        rating: 4,
        title: 'Très bon',
        comment: 'Super téléphone, juste un peu cher',
      },
    ],
  });

  console.log('✅ Reviews created');
  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });