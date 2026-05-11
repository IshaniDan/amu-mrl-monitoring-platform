const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async () => {
  try {
    // Try local MongoDB first
    if (process.env.MONGODB_URI && !process.env.USE_MEMORY_DB) {
      try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
          serverSelectionTimeoutMS: 3000
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return;
      } catch (err) {
        console.log('Local MongoDB not available, using in-memory database...');
      }
    }

    // Fallback to in-memory MongoDB
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`In-Memory MongoDB Connected: ${conn.connection.host}`);
    console.log('Note: Data will be lost when server restarts.');

    // Auto-seed when using memory DB
    await seedData();
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

async function seedData() {
  const User = require('../models/User');
  const Product = require('../models/Product');
  const Alert = require('../models/Alert');
  const { MRL_REFERENCE } = require('../utils/mrlValidator');

  const userCount = await User.countDocuments();
  if (userCount > 0) return; // Already seeded

  console.log('Auto-seeding sample data...');

  const regions = ['Punjab', 'Haryana', 'Rajasthan', 'Gujarat', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'Madhya Pradesh', 'West Bengal'];
  const antimicrobials = ['Oxytetracycline', 'Tetracycline', 'Amoxicillin', 'Enrofloxacin', 'Ciprofloxacin', 'Sulfadiazine', 'Gentamicin', 'Streptomycin', 'Colistin', 'Tylosin', 'Erythromycin', 'Doxycycline', 'Neomycin', 'Trimethoprim', 'Penicillin G'];
  const animalTypes = ['cattle', 'buffalo', 'goat', 'sheep', 'poultry', 'pig', 'fish'];
  const productTypes = ['milk', 'meat', 'eggs', 'poultry_meat', 'fish', 'honey'];

  const users = await User.create([
    { name: 'Admin User', email: 'admin@amumrl.gov.in', password: 'admin123', role: 'admin', organization: 'FSSAI', region: 'Delhi' },
    { name: 'Rajesh Kumar', email: 'farmer1@test.com', password: 'farmer123', role: 'farmer', organization: 'Green Valley Farm', region: 'Punjab' },
    { name: 'Priya Sharma', email: 'farmer2@test.com', password: 'farmer123', role: 'farmer', organization: 'Sunshine Dairy', region: 'Haryana' },
    { name: 'Amit Patel', email: 'farmer3@test.com', password: 'farmer123', role: 'farmer', organization: 'Patel Poultry', region: 'Gujarat' },
    { name: 'Dr. Meera Lab', email: 'lab1@test.com', password: 'lab12345', role: 'lab', organization: 'National Food Lab', region: 'Delhi' },
    { name: 'Dr. Suresh Lab', email: 'lab2@test.com', password: 'lab12345', role: 'lab', organization: 'State Veterinary Lab', region: 'Maharashtra' },
    { name: 'Officer Singh', email: 'authority1@test.com', password: 'auth1234', role: 'authority', organization: 'Food Safety Authority', region: 'Punjab' },
    { name: 'Officer Reddy', email: 'authority2@test.com', password: 'auth1234', role: 'authority', organization: 'Animal Husbandry Dept', region: 'Karnataka' }
  ]);

  const farmers = users.filter(u => u.role === 'farmer');
  const labs = users.filter(u => u.role === 'lab');
  const productData = [];

  for (let i = 0; i < 30; i++) {
    const farmer = farmers[i % farmers.length];
    const antimicrobial = antimicrobials[i % antimicrobials.length];
    const productType = productTypes[i % productTypes.length];
    const animalType = animalTypes[i % animalTypes.length];
    const region = regions[i % regions.length];
    const safeMRL = MRL_REFERENCE[antimicrobial] ? (MRL_REFERENCE[antimicrobial][productType] || 100) : 100;

    let labResult = null, labId = null, labName = null, testDate = null;
    if (i < 24) {
      const lab = labs[i % labs.length];
      labId = lab._id;
      labName = lab.name;
      testDate = new Date(2025, Math.floor(i / 3), (i % 28) + 1);
      labResult = i % 4 === 0 ? Math.round(safeMRL * (1.2 + Math.random() * 2) * 100) / 100 : Math.round(safeMRL * (0.1 + Math.random() * 0.8) * 100) / 100;
    }

    productData.push({
      productId: `PRD-${String(i + 1).padStart(5, '0')}`,
      farmerId: farmer._id, farmerName: farmer.name,
      animalType, productType, antimicrobialUsed: antimicrobial,
      dosage: `${(Math.random() * 10 + 1).toFixed(1)} mg/kg`,
      dateOfAdministration: new Date(2025, Math.floor(i / 3), Math.max(1, (i % 28))),
      withdrawalPeriod: [7, 14, 21, 28][i % 4],
      labResultMRL: labResult, safeMRLThreshold: safeMRL, region,
      batchNumber: `BATCH-2025-${String(i + 1).padStart(3, '0')}`,
      labId, labName, testDate
    });
  }

  const products = await Product.create(productData);
  const unsafeProducts = products.filter(p => p.safetyStatus === 'unsafe');

  if (unsafeProducts.length > 0) {
    await Alert.create(unsafeProducts.map(p => ({
      productId: p.productId, productRef: p._id, type: 'unsafe_product',
      message: `UNSAFE: ${p.productId} (${p.productType}) from ${p.farmerName}. Residue ${p.labResultMRL} µg/kg exceeds MRL ${p.safeMRLThreshold} µg/kg.`,
      severity: 'critical', recipientRole: 'authority',
      farmerName: p.farmerName, region: p.region, antimicrobial: p.antimicrobialUsed
    })));
  }

  console.log(`Seeded: ${users.length} users, ${products.length} products (${products.filter(p=>p.safetyStatus==='safe').length} safe, ${unsafeProducts.length} unsafe), ${unsafeProducts.length} alerts`);
}

module.exports = connectDB;
