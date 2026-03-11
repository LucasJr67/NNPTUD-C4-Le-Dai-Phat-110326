const mongoose = require('mongoose');
const Category = require('../schemas/categories');
const Product = require('../schemas/products');
const Role = require('../schemas/roles');
const User = require('../schemas/users');
const data = require('./data');

const MONGO_URI = 'mongodb+srv://LucasJr:123@webproject.0jnk3go.mongodb.net/NNPTUD-C4';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[OK] Connected to MongoDB Atlas');

    // --- Clear existing data ---
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Role.deleteMany({});
    await User.deleteMany({});
    console.log('[OK] Cleared all existing data');

    // --- Seed Categories ---
    const categoryIdMap = {};
    const categories = data.dataCategories;

    for (const cat of categories) {
      try {
        const newCat = await Category.create({
          name: cat.name,
          slug: cat.slug,
          image: cat.image
        });
        categoryIdMap[cat.id] = newCat._id;
      } catch (e) {
        console.log('[SKIP] Category "' + cat.name + '": ' + e.message);
      }
    }
    console.log('[OK] Seeded ' + Object.keys(categoryIdMap).length + ' categories');

    // --- Seed Products ---
    const products = data.dataProducts;
    let productCount = 0;

    for (const prod of products) {
      const categoryObjectId = prod.category ? categoryIdMap[prod.category.id] : null;

      if (!categoryObjectId) {
        console.log('[SKIP] Product "' + prod.title + '" - category not found');
        continue;
      }

      try {
        await Product.create({
          title: prod.title,
          slug: prod.slug,
          price: prod.price,
          description: prod.description,
          images: prod.images,
          category: categoryObjectId
        });
        productCount++;
      } catch (e) {
        console.log('[SKIP] Product "' + prod.title + '": ' + e.message);
      }
    }
    console.log('[OK] Seeded ' + productCount + ' products');

    // --- Seed Roles ---
    const adminRole = await Role.create({ name: 'admin', description: 'Administrator' });
    const userRole = await Role.create({ name: 'user', description: 'Regular User' });
    console.log('[OK] Seeded 2 roles (admin, user)');

    // --- Seed Users ---
    await User.create({
      username: 'admin',
      password: '123456',
      email: 'admin@example.com',
      fullName: 'Admin User',
      status: true,
      role: adminRole._id
    });
    await User.create({
      username: 'user1',
      password: '123456',
      email: 'user1@example.com',
      fullName: 'Normal User',
      status: true,
      role: userRole._id
    });
    console.log('[OK] Seeded 2 users (admin, user1)');

    console.log('[DONE] Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[ERROR] Seed failed: ' + err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

seed();
