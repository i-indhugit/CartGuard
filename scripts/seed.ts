import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { sampleDevices, sampleProducts } from '../data/demoCatalog';
dotenv.config({ path: '.env.local' });
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || 'cartguard_ai';

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not set in environment or .env.local');
  process.exit(1);
}

// Schemas inline for self-contained seed script
const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    stock: { type: Number, required: true, default: 50 },
    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
    compatibleDevices: [{ type: String }],
    requiredAccessories: [{ type: String }],
  },
  { timestamps: true }
);

const DeviceSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true },
    model: { type: String, required: true },
    category: { type: String, required: true },
    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
    supportedAccessories: [{ type: String }],
  },
  { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const Device = mongoose.models.Device || mongoose.model('Device', DeviceSchema);

async function seedDatabase() {
  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGODB_URI!, {
    dbName: MONGODB_DB,
  });
  console.log(`Connected successfully to database: ${MONGODB_DB}`);

  // Seed Products idempotently
  let productsInserted = 0;
  for (const item of sampleProducts) {
    const existing = await Product.findOne({ name: item.name });
    if (!existing) {
      await Product.create(item);
      productsInserted++;
    } else {
      await Product.updateOne({ name: item.name }, { $set: item });
    }
  }
  const totalProducts = await Product.countDocuments();
  console.log(`Products seeded: ${productsInserted} new inserted, ${totalProducts} total in database.`);

  // Seed Devices idempotently
  let devicesInserted = 0;
  for (const dev of sampleDevices) {
    const existing = await Device.findOne({ brand: dev.brand, model: dev.model });
    if (!existing) {
      await Device.create(dev);
      devicesInserted++;
    } else {
      await Device.updateOne({ brand: dev.brand, model: dev.model }, { $set: dev });
    }
  }
  const totalDevices = await Device.countDocuments();
  console.log(`Devices seeded: ${devicesInserted} new inserted, ${totalDevices} total in database.`);

  console.log('Database seeding completed successfully!');
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
