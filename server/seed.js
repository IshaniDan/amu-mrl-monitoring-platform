require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Alert = require('./models/Alert');

const regions = ['Punjab', 'Haryana', 'Rajasthan', 'Gujarat', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'Madhya Pradesh', 'West Bengal'];
const antimicrobials = ['Oxytetracycline', 'Tetracycline', 'Amoxicillin', 'Enrofloxacin', 'Ciprofloxacin', 'Sulfadiazine', 'Gentamicin', 'Streptomycin', 'Colistin', 'Tylosin', 'Erythromycin', 'Doxycycline', 'Neomycin', 'Trimethoprim', 'Penicillin G'];
const animalTypes = ['cattle', 'buffalo', 'goat', 'sheep', 'poultry', 'pig', 'fish'];
const productTypes = ['milk', 'meat', 'eggs', 'poultry_meat', 'fish', 'honey'];
const { MRL_REFERENCE } = require('./utils/mrlValidator');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Alert.deleteMany({});
    console.log('Cleared existing data');

    // Create users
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
    console.log(`Created ${users.length} users`);

    const farmers = users.filter(u => u.role === 'farmer');
    const labs = users.filter(u => u.role === 'lab');

    // Create products
    const productData = [];
    for (let i = 0; i < 30; i++) {
      const farmer = farmers[i % farmers.length];
      const antimicrobial = antimicrobials[i % antimicrobials.length];
      const productType = productTypes[i % productTypes.length];
      const animalType = animalTypes[i % animalTypes.length];
      const region = regions[i % regions.length];
      const safeMRL = MRL_REFERENCE[antimicrobial] ? (MRL_REFERENCE[antimicrobial][productType] || 100) : 100;

      // Mix of safe and unsafe results
      let labResult = null;
      let labId = null;
      let labName = null;
      let testDate = null;

      if (i < 24) { // 24 products have lab results
        const lab = labs[i % labs.length];
        labId = lab._id;
        labName = lab.name;
        testDate = new Date(2025, Math.floor(i / 3), (i % 28) + 1);

        if (i % 4 === 0) {
          // Unsafe: exceeds MRL
          labResult = safeMRL * (1.2 + Math.random() * 2);
        } else {
          // Safe: within MRL
          labResult = safeMRL * (0.1 + Math.random() * 0.8);
        }
        labResult = Math.round(labResult * 100) / 100;
      }

      productData.push({
        productId: `PRD-${String(i + 1).padStart(5, '0')}`,
        farmerId: farmer._id,
        farmerName: farmer.name,
        animalType,
        productType,
        antimicrobialUsed: antimicrobial,
        dosage: `${(Math.random() * 10 + 1).toFixed(1)} mg/kg`,
        dateOfAdministration: new Date(2025, Math.floor(i / 3), Math.max(1, (i % 28))),
        withdrawalPeriod: [7, 14, 21, 28][i % 4],
        labResultMRL: labResult,
        safeMRLThreshold: safeMRL,
        region,
        batchNumber: `BATCH-${2025}-${String(i + 1).padStart(3, '0')}`,
        labId,
        labName,
        testDate
      });
    }

    const products = await Product.create(productData);
    console.log(`Created ${products.length} products`);

    // Create alerts for unsafe products
    const unsafeProducts = products.filter(p => p.safetyStatus === 'unsafe');
    const alertData = unsafeProducts.map(p => ({
      productId: p.productId,
      productRef: p._id,
      type: 'unsafe_product',
      message: `UNSAFE: ${p.productId} (${p.productType}) from ${p.farmerName}. Residue ${p.labResultMRL} µg/kg exceeds MRL ${p.safeMRLThreshold} µg/kg.`,
      severity: 'critical',
      recipientRole: 'authority',
      farmerName: p.farmerName,
      region: p.region,
      antimicrobial: p.antimicrobialUsed
    }));

    if (alertData.length > 0) {
      const alerts = await Alert.create(alertData);
      console.log(`Created ${alerts.length} alerts`);
    }

    console.log('\n=== Seed Complete ===');
    console.log('Login Credentials:');
    console.log('  Admin:     admin@amumrl.gov.in / admin123');
    console.log('  Farmer:    farmer1@test.com / farmer123');
    console.log('  Lab:       lab1@test.com / lab12345');
    console.log('  Authority: authority1@test.com / auth1234');
    console.log(`\nProducts: ${products.length} (Safe: ${products.filter(p=>p.safetyStatus==='safe').length}, Unsafe: ${unsafeProducts.length}, Pending: ${products.filter(p=>p.safetyStatus==='pending').length})`);

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
