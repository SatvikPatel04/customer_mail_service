// MongoDB Schema Initialization Script
// Database: car_service_reminder
// Port: 27017
// 
// Usage:
//   Option 1: MongoDB Shell
//     mongosh "mongodb://localhost:27017/car_service_reminder" < init-database.js
//
//   Option 2: MongoDB Compass
//     Copy and paste this script into the MongoDB Shell tab
//
//   Option 3: Node.js
//     node init-database.js

// Switch to the car_service_reminder database
use('car_service_reminder');

print('🚀 Initializing car_service_reminder database...\n');

// ============================================
// 1. USERS COLLECTION
// ============================================
print('📝 Creating users collection...');
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 });
print('✅ Users collection ready\n');

// ============================================
// 2. SERVICES COLLECTION
// ============================================
print('📝 Creating services collection...');
db.services.createIndex({ serviceId: 1 }, { unique: true });
db.services.createIndex({ category: 1 });
db.services.createIndex({ isActive: 1 });

// Check if services already exist
const existingServices = db.services.countDocuments();
if (existingServices === 0) {
  print('📦 Inserting default services...');
  db.services.insertMany([
    {
      serviceId: 1,
      title: "Oil Change",
      description: "Complete oil change service with synthetic or conventional oil, oil filter replacement, and fluid level check.",
      cost: 49.99,
      category: "Maintenance",
      estimatedDuration: 30,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 2,
      title: "Tire Rotation & Balance",
      description: "Professional tire rotation and balancing to ensure even tire wear and smooth ride.",
      cost: 79.99,
      category: "Maintenance",
      estimatedDuration: 45,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 3,
      title: "Brake Service",
      description: "Complete brake inspection, pad replacement, rotor resurfacing, and brake fluid flush.",
      cost: 299.99,
      category: "Repair",
      estimatedDuration: 120,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 4,
      title: "Engine Diagnostics",
      description: "Advanced computer diagnostics to identify engine issues and optimize performance.",
      cost: 129.99,
      category: "Diagnostics",
      estimatedDuration: 60,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 5,
      title: "AC Service",
      description: "Air conditioning system inspection, refrigerant recharge, and leak detection.",
      cost: 149.99,
      category: "Climate",
      estimatedDuration: 60,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 6,
      title: "Battery Replacement",
      description: "Battery testing, replacement with premium battery, and electrical system check.",
      cost: 179.99,
      category: "Electrical",
      estimatedDuration: 30,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 7,
      title: "Transmission Service",
      description: "Transmission fluid change, filter replacement, and complete system inspection.",
      cost: 249.99,
      category: "Maintenance",
      estimatedDuration: 90,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      serviceId: 8,
      title: "Wheel Alignment",
      description: "Four-wheel alignment service to improve handling, tire wear, and fuel efficiency.",
      cost: 99.99,
      category: "Maintenance",
      estimatedDuration: 60,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);
  print(`✅ Inserted ${db.services.countDocuments()} services\n`);
} else {
  print(`ℹ️  Services already exist (${existingServices} services found)\n`);
}

// ============================================
// 3. TECHNICIANS COLLECTION
// ============================================
print('📝 Creating technicians collection...');
db.technicians.createIndex({ employeeId: 1 }, { unique: true });
db.technicians.createIndex({ email: 1 }, { unique: true });
db.technicians.createIndex({ isActive: 1, currentWorkload: 1 });
db.technicians.createIndex({ specialties: 1 });

// Insert sample technicians if none exist
const existingTechnicians = db.technicians.countDocuments();
if (existingTechnicians === 0) {
  print('👨‍🔧 Inserting sample technicians...');
  db.technicians.insertMany([
    {
      employeeId: "TECH-001",
      name: "John Smith",
      email: "john.smith@tekion.com",
      phone: "+1234567890",
      specialties: ["Maintenance", "Repair"],
      isActive: true,
      currentWorkload: 0,
      maxWorkload: 5,
      rating: 4.8,
      totalOrdersCompleted: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      employeeId: "TECH-002",
      name: "Sarah Johnson",
      email: "sarah.johnson@tekion.com",
      phone: "+1234567891",
      specialties: ["Maintenance", "Diagnostics"],
      isActive: true,
      currentWorkload: 0,
      maxWorkload: 5,
      rating: 4.9,
      totalOrdersCompleted: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      employeeId: "TECH-003",
      name: "Mike Davis",
      email: "mike.davis@tekion.com",
      phone: "+1234567892",
      specialties: ["Repair", "Electrical"],
      isActive: true,
      currentWorkload: 0,
      maxWorkload: 5,
      rating: 4.7,
      totalOrdersCompleted: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);
  print(`✅ Inserted ${db.technicians.countDocuments()} technicians\n`);
} else {
  print(`ℹ️  Technicians already exist (${existingTechnicians} technicians found)\n`);
}

// ============================================
// 4. ORDERS COLLECTION
// ============================================
print('📝 Creating orders collection...');
db.orders.createIndex({ orderNumber: 1 }, { unique: true });
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ technicianId: 1 });
db.orders.createIndex({ scheduledDate: 1 });
db.orders.createIndex({ createdAt: -1 });
print('✅ Orders collection ready\n');

// ============================================
// 5. PAYMENTS COLLECTION
// ============================================
print('📝 Creating payments collection...');
db.payments.createIndex({ orderId: 1 }, { unique: true });
db.payments.createIndex({ userId: 1, paymentDate: -1 });
db.payments.createIndex({ transactionId: 1 }, { unique: true, sparse: true });
db.payments.createIndex({ paymentStatus: 1 });
print('✅ Payments collection ready\n');

// ============================================
// 6. STATUS_UPDATES COLLECTION
// ============================================
print('📝 Creating status_updates collection...');
db.status_updates.createIndex({ orderId: 1, timestamp: 1 });
db.status_updates.createIndex({ step: 1 });
db.status_updates.createIndex({ timestamp: -1 });
print('✅ Status updates collection ready\n');

// ============================================
// SUMMARY
// ============================================
print('\n' + '='.repeat(50));
print('✅ Database initialization complete!');
print('='.repeat(50));
print(`📊 Collections created:`);
print(`   - users: ${db.users.countDocuments()} documents`);
print(`   - services: ${db.services.countDocuments()} documents`);
print(`   - technicians: ${db.technicians.countDocuments()} documents`);
print(`   - orders: ${db.orders.countDocuments()} documents`);
print(`   - payments: ${db.payments.countDocuments()} documents`);
print(`   - status_updates: ${db.status_updates.countDocuments()} documents`);
print('='.repeat(50) + '\n');

