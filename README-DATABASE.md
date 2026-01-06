# Database Setup Instructions

## MongoDB Connection Details
- **Database Name**: `car_service_reminder`
- **Port**: `27017`
- **Connection String**: `mongodb://localhost:27017/car_service_reminder`

---

## Method 1: Using MongoDB Shell (mongosh) - Recommended

### Step 1: Connect to MongoDB
```bash
mongosh "mongodb://localhost:27017/car_service_reminder"
```

### Step 2: Run the initialization script
```bash
# From the project directory
mongosh "mongodb://localhost:27017/car_service_reminder" < init-database.js
```

Or copy and paste the contents of `init-database.js` directly into the MongoDB shell.

---

## Method 2: Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. Select or create database: `car_service_reminder`
4. Click on the database name to open it
5. Click on the "MONGOSH" tab at the bottom
6. Copy and paste the entire contents of `init-database.js`
7. Press Enter or click "Run"

---

## Method 3: Using Node.js Script

### Step 1: Install MongoDB driver (if not already installed)
```bash
cd customer-service-app
npm install mongodb
```

### Step 2: Create a Node.js runner script
Create a file `run-init.js`:

```javascript
const { MongoClient } = require('mongodb');
const fs = require('fs');

const uri = 'mongodb://localhost:27017';
const dbName = 'car_service_reminder';

async function initDatabase() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db(dbName);
    
    // Read and execute the init script
    const script = fs.readFileSync('./init-database.js', 'utf8');
    
    // Replace 'use' command with direct db reference
    const modifiedScript = script.replace(/use\('car_service_reminder'\);/g, '');
    
    // Create a function that uses the db reference
    const execScript = new Function('db', 'print', modifiedScript);
    
    execScript(db, console.log);
    
    console.log('✅ Database initialized successfully!');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

initDatabase();
```

### Step 3: Run it
```bash
node run-init.js
```

---

## Method 4: Manual Setup via MongoDB Shell

Connect to MongoDB and run these commands one by one:

```javascript
use('car_service_reminder');

// Users
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 });

// Services
db.services.createIndex({ serviceId: 1 }, { unique: true });
db.services.createIndex({ category: 1 });
db.services.createIndex({ isActive: 1 });

// Technicians
db.technicians.createIndex({ employeeId: 1 }, { unique: true });
db.technicians.createIndex({ email: 1 }, { unique: true });
db.technicians.createIndex({ isActive: 1, currentWorkload: 1 });
db.technicians.createIndex({ specialties: 1 });

// Orders
db.orders.createIndex({ orderNumber: 1 }, { unique: true });
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ technicianId: 1 });
db.orders.createIndex({ scheduledDate: 1 });
db.orders.createIndex({ createdAt: -1 });

// Payments
db.payments.createIndex({ orderId: 1 }, { unique: true });
db.payments.createIndex({ userId: 1, paymentDate: -1 });
db.payments.createIndex({ transactionId: 1 }, { unique: true, sparse: true });
db.payments.createIndex({ paymentStatus: 1 });

// Status Updates
db.status_updates.createIndex({ orderId: 1, timestamp: 1 });
db.status_updates.createIndex({ step: 1 });
db.status_updates.createIndex({ timestamp: -1 });
```

Then insert the default services and technicians (see `init-database.js` for the data).

---

## Verify Installation

After running the initialization, verify everything is set up:

```javascript
use('car_service_reminder');

// Check collections
db.getCollectionNames();

// Check services
db.services.find().pretty();

// Check technicians
db.technicians.find().pretty();

// Check indexes
db.services.getIndexes();
```

---

## Troubleshooting

### Error: "database already exists"
This is fine! The script will skip inserting data if it already exists.

### Error: "connection refused"
- Make sure MongoDB is running: `mongod` or check your MongoDB service
- Verify port 27017 is correct
- Check MongoDB connection string

### Error: "index already exists"
This is normal if you're re-running the script. The script will handle this gracefully.

---

## Next Steps

After initialization:
1. ✅ Database schema is ready
2. ✅ Default services are loaded
3. ✅ Sample technicians are created
4. ✅ All indexes are created

You can now connect your backend API to this database!

