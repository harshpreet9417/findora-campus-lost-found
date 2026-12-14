const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const AuditLog = require('../models/AuditLog');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/findora';
    await mongoose.connect(mongoUri);
    console.log(`[Seeder] Connected to MongoDB at: ${mongoUri}`);

    // Clear existing data
    console.log('[Seeder] Cleaning existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Item.deleteMany({}),
      Claim.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    console.log('[Seeder] Seeding users with hashed passwords...');
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('DemoPass@123', salt);

    const users = await User.create([
      {
        name: 'Campus Administrator',
        email: 'admin@chitkara.edu.in',
        studentId: 'EMP-ADM-001',
        phone: '+91 98765 00001',
        role: 'admin',
        passwordHash,
      },
      {
        name: 'Campus Moderator (Lost & Found Desk)',
        email: 'moderator@chitkara.edu.in',
        studentId: 'EMP-MOD-002',
        phone: '+91 98765 00002',
        role: 'moderator',
        passwordHash,
      },
      {
        name: 'Harekam Kaur',
        email: 'harekam2410990324@chitkara.edu.in',
        studentId: '2410990324',
        phone: '+91 98765 00003',
        role: 'student',
        passwordHash,
      },
      {
        name: 'Harshpreet Kaur',
        email: 'harshpreet2410990339@chitkara.edu.in',
        studentId: '2410990339',
        phone: '+91 98765 00004',
        role: 'student',
        passwordHash,
      },
      {
        name: 'Rushil Latawa',
        email: 'rushil2410990622@chitkara.edu.in',
        studentId: '2410990622',
        phone: '+91 98765 00005',
        role: 'student',
        passwordHash,
      },
      {
        name: 'Sukhbir Singh',
        email: 'sukhbir2410990636@chitkara.edu.in',
        studentId: '2410990636',
        phone: '+91 98765 00006',
        role: 'student',
        passwordHash,
      },
    ]);

    const admin = users[0];
    const harekam = users[2];
    const harshpreet = users[3];
    const rushil = users[4];
    const sukhbir = users[5];

    console.log('[Seeder] Seeding Lost & Found items across campus...');
    const items = await Item.create([
      {
        title: 'Chitkara Student ID Card (B.E CSE)',
        description: 'Lost my ID card with blue university lanyard and bus pass sleeve inside.',
        type: 'lost',
        category: 'Identity Cards & Documents',
        location: 'Turing Hall, Lab 3',
        dateOccurred: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        images: [],
        status: 'open',
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date(),
        reportedBy: harekam._id,
      },
      {
        title: 'Casio Scientific Calculator fx-991EX',
        description: 'Found a black and white Casio calculator left on desk row 3 after Mathematics lecture.',
        type: 'found',
        category: 'Electronics',
        location: 'Einstein Block, Room 204',
        dateOccurred: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
        images: [],
        status: 'claimed',
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date(),
        reportedBy: sukhbir._id,
      },
      {
        title: 'Navy Blue Stainless Steel Water Bottle',
        description: 'Found an insulated navy blue water bottle with small university sports sticker.',
        type: 'found',
        category: 'Bottles',
        location: 'Central Library, Ground Floor reading zone',
        dateOccurred: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        images: [],
        status: 'open',
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date(),
        reportedBy: harshpreet._id,
      },
      {
        title: 'Bike Keys with Red Keychain',
        description: 'Lost a pair of two keys with a red Honda logo rubber keychain.',
        type: 'lost',
        category: 'Keys',
        location: 'Faraday Block Parking Area',
        dateOccurred: new Date(Date.now() - 72 * 60 * 60 * 1000),
        images: [],
        status: 'open',
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date(),
        reportedBy: rushil._id,
      },
      {
        title: 'Noise Buds VS102 Wireless Earbuds Case',
        description: 'Found a white earphone charging case near table 12 in the cafeteria.',
        type: 'found',
        category: 'Electronics',
        location: 'Student Cafeteria (Picasso Block)',
        dateOccurred: new Date(Date.now() - 18 * 60 * 60 * 1000),
        images: [],
        status: 'open',
        approvalStatus: 'approved',
        approvedBy: admin._id,
        approvedAt: new Date(),
        reportedBy: harshpreet._id,
      },
    ]);

    const calculatorItem = items[1];

    console.log('[Seeder] Seeding sample claim with private proof...');
    const claim = await Claim.create({
      item: calculatorItem._id,
      claimant: rushil._id,
      proofDescription:
        'Private proof: The back of the battery compartment has initials "RL" scratched with a compass tip, and the protective cover has a sticker of Linux Tux.',
      proofImages: [],
      status: 'pending',
    });

    console.log('[Seeder] Seeding initial audit logs...');
    await AuditLog.create([
      {
        actor: admin._id,
        action: 'SYSTEM_SEEDED',
        targetType: 'System',
        targetId: 'SEED_RUN_1',
        details: { usersCount: users.length, itemsCount: items.length },
      },
      {
        actor: rushil._id,
        action: 'CLAIM_SUBMITTED',
        targetType: 'Claim',
        targetId: claim._id,
        details: { itemTitle: calculatorItem.title },
      },
    ]);

    console.log('----------------------------------------------------');
    console.log('✅ Findora Demonstration Database Seeded Successfully!');
    console.log('----------------------------------------------------');
    console.log('Demo Credentials (All accounts share password: DemoPass@123):');
    console.log('  👑 Admin:     admin@chitkara.edu.in');
    console.log('  🛡️ Moderator: moderator@chitkara.edu.in');
    console.log('  🎓 Student 1: harekam2410990324@chitkara.edu.in');
    console.log('  🎓 Student 2: harshpreet2410990339@chitkara.edu.in');
    console.log('  🎓 Student 3: rushil2410990622@chitkara.edu.in');
    console.log('  🎓 Student 4: sukhbir2410990636@chitkara.edu.in');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seeder] Error during seeding:', error);
    process.exit(1);
  }
};

seedData();
