// MongoDB Schema Setup Script
// Run this in MongoDB shell or MongoDB Compass

// ============================================
// 1. USERS COLLECTION
// ============================================
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 });

// Example document
db.users.insertOne({
  email: "customer@example.com",
  name: "John Doe",
  phone: "+1234567890",
  address: {
    street: "123 Main St",
    city: "San Francisco",
    state: "CA",
    zipCode: "94102",
    country: "USA"
  },
  vehicleInfo: {
    make: "Toyota",
    model: "Camry",
    year: 2020,
    licensePlate: "ABC1234",
    vin: "1HGBH41JXMN109186"
  },
  createdAt: new Date(),
  updatedAt: new Date()
});

// ============================================
// 2. SERVICES COLLECTION
// ============================================
db.services.createIndex({ serviceId: 1 }, { unique: true });
db.services.createIndex({ category: 1 });
db.services.createIndex({ isActive: 1 });

// Insert default services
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

// ============================================
// 3. TECHNICIANS COLLECTION
// ============================================
db.technicians.createIndex({ employeeId: 1 }, { unique: true });
db.technicians.createIndex({ email: 1 }, { unique: true });
db.technicians.createIndex({ isActive: 1, currentWorkload: 1 });
db.technicians.createIndex({ specialties: 1 });

// Example technician
db.technicians.insertOne({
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
});

// ============================================
// 4. ORDERS COLLECTION
// ============================================
db.orders.createIndex({ orderNumber: 1 }, { unique: true });
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ technicianId: 1 });
db.orders.createIndex({ scheduledDate: 1 });
db.orders.createIndex({ createdAt: -1 });

// ============================================
// 5. PAYMENTS COLLECTION
// ============================================
db.payments.createIndex({ orderId: 1 }, { unique: true });
db.payments.createIndex({ userId: 1, paymentDate: -1 });
db.payments.createIndex({ transactionId: 1 }, { unique: true });
db.payments.createIndex({ paymentStatus: 1 });

// ============================================
// 6. STATUS_UPDATES COLLECTION
// ============================================
db.status_updates.createIndex({ orderId: 1, timestamp: 1 });
db.status_updates.createIndex({ step: 1 });
db.status_updates.createIndex({ timestamp: -1 });

// ============================================
// HELPER FUNCTIONS
// ============================================

// Function to generate order number
function generateOrderNumber() {
  const count = db.orders.countDocuments();
  return `ORD-${String(count + 1).padStart(3, '0')}`;
}

// Function to find available technician
function findAvailableTechnician(serviceCategory) {
  return db.technicians.findOne({
    isActive: true,
    specialties: { $in: [serviceCategory] },
    $expr: { $lt: ["$currentWorkload", "$maxWorkload"] }
  }, {
    sort: { currentWorkload: 1 }
  });
}

// Function to create an order
function createOrder(userId, serviceIds, totalCost) {
  const orderNumber = generateOrderNumber();
  const services = serviceIds.map(serviceId => {
    const service = db.services.findOne({ serviceId: serviceId });
    return {
      serviceId: service._id,
      serviceName: service.title,
      cost: service.cost,
      status: "pending",
      progress: 0,
      estimatedDuration: service.estimatedDuration,
      startedAt: null,
      completedAt: null
    };
  });

  const order = {
    orderNumber: orderNumber,
    userId: userId,
    services: services,
    totalCost: totalCost,
    status: "pending",
    technicianId: null,
    technicianName: null,
    orderDate: new Date(),
    scheduledDate: null,
    estimatedCompletion: null,
    completedAt: null,
    paymentId: null,
    notes: "",
    createdAt: new Date(),
    updatedAt: new Date()
  };

  return db.orders.insertOne(order);
}

// Function to create payment
function createPayment(orderId, userId, amount, transactionId) {
  const payment = {
    orderId: orderId,
    userId: userId,
    amount: amount,
    currency: "USD",
    paymentMethod: "credit_card",
    paymentStatus: "completed",
    transactionId: transactionId,
    paymentDate: new Date(),
    refundedAt: null,
    refundAmount: null,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  return db.payments.insertOne(payment);
}

// Function to add status update
function addStatusUpdate(orderId, step, stepLabel, status, description) {
  const update = {
    orderId: orderId,
    step: step,
    stepLabel: stepLabel,
    status: status,
    description: description,
    updatedBy: "system",
    technicianId: null,
    timestamp: new Date(),
    metadata: {}
  };

  return db.status_updates.insertOne(update);
}

