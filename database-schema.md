# MongoDB Database Schema Design

## Collections Overview

1. **users** - Customer information
2. **services** - Available service catalog
3. **orders** - Service orders/bookings
4. **payments** - Payment transactions
5. **technicians** - Service technicians
6. **status_updates** - Order status timeline/history

---

## 1. Users Collection

Stores customer information.

```javascript
{
  _id: ObjectId("..."),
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
  createdAt: ISODate("2024-01-15T10:00:00Z"),
  updatedAt: ISODate("2024-01-15T10:00:00Z")
}
```

**Indexes:**
- `{ email: 1 }` - Unique index for login/authentication
- `{ phone: 1 }` - For quick lookups

---

## 2. Services Collection

Stores the catalog of available services.

```javascript
{
  _id: ObjectId("..."),
  serviceId: 1, // Numeric ID matching frontend
  title: "Oil Change",
  description: "Complete oil change service with synthetic or conventional oil, oil filter replacement, and fluid level check.",
  cost: 49.99,
  category: "Maintenance", // Maintenance, Repair, Diagnostics, Climate, Electrical
  estimatedDuration: 30, // minutes
  isActive: true,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

**Indexes:**
- `{ serviceId: 1 }` - Unique index
- `{ category: 1 }` - For filtering by category
- `{ isActive: 1 }` - For showing only active services

---

## 3. Orders Collection

Main collection for service orders. Supports multiple services per order.

```javascript
{
  _id: ObjectId("..."),
  orderNumber: "ORD-001", // Human-readable order ID
  userId: ObjectId("..."), // Reference to users collection
  services: [
    {
      serviceId: ObjectId("..."), // Reference to services collection
      serviceName: "Oil Change",
      cost: 49.99,
      status: "pending", // Individual service status
      progress: 0, // 0-100
      estimatedDuration: 30,
      startedAt: null,
      completedAt: null
    },
    {
      serviceId: ObjectId("..."),
      serviceName: "Tire Rotation",
      cost: 79.99,
      status: "pending",
      progress: 0,
      estimatedDuration: 45,
      startedAt: null,
      completedAt: null
    }
  ],
  totalCost: 129.98,
  status: "pending", // Overall order status: pending, in-progress, completed, cancelled
  technicianId: ObjectId("..."), // Reference to technicians collection (nullable)
  technicianName: "John Smith", // Denormalized for quick access
  orderDate: ISODate("2024-01-15T10:00:00Z"),
  scheduledDate: ISODate("2024-01-16T09:00:00Z"), // When service is scheduled
  estimatedCompletion: ISODate("2024-01-16T10:00:00Z"),
  completedAt: null,
  paymentId: ObjectId("..."), // Reference to payments collection
  notes: "Customer requested synthetic oil",
  createdAt: ISODate("2024-01-15T10:00:00Z"),
  updatedAt: ISODate("2024-01-15T10:00:00Z")
}
```

**Indexes:**
- `{ orderNumber: 1 }` - Unique index
- `{ userId: 1, createdAt: -1 }` - For user's order history
- `{ status: 1 }` - For filtering by status
- `{ technicianId: 1 }` - For technician's assigned orders
- `{ scheduledDate: 1 }` - For scheduling queries
- `{ createdAt: -1 }` - For recent orders

---

## 4. Payments Collection

Stores payment transaction information.

```javascript
{
  _id: ObjectId("..."),
  orderId: ObjectId("..."), // Reference to orders collection
  userId: ObjectId("..."), // Reference to users collection
  amount: 129.98,
  currency: "USD",
  paymentMethod: "credit_card", // credit_card, debit_card, paypal, etc.
  paymentStatus: "completed", // pending, completed, failed, refunded
  transactionId: "txn_1234567890", // External payment gateway transaction ID
  paymentDate: ISODate("2024-01-15T10:05:00Z"),
  refundedAt: null,
  refundAmount: null,
  createdAt: ISODate("2024-01-15T10:05:00Z"),
  updatedAt: ISODate("2024-01-15T10:05:00Z")
}
```

**Indexes:**
- `{ orderId: 1 }` - Unique index (one payment per order)
- `{ userId: 1, paymentDate: -1 }` - For user's payment history
- `{ transactionId: 1 }` - Unique index for external transactions
- `{ paymentStatus: 1 }` - For filtering by status

---

## 5. Technicians Collection

Stores technician information.

```javascript
{
  _id: ObjectId("..."),
  employeeId: "TECH-001",
  name: "John Smith",
  email: "john.smith@tekion.com",
  phone: "+1234567890",
  specialties: ["Maintenance", "Repair"], // Service categories they handle
  isActive: true,
  currentWorkload: 2, // Number of active orders
  maxWorkload: 5, // Maximum concurrent orders
  rating: 4.8, // Average rating
  totalOrdersCompleted: 150,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-15T10:00:00Z")
}
```

**Indexes:**
- `{ employeeId: 1 }` - Unique index
- `{ email: 1 }` - Unique index
- `{ isActive: 1, currentWorkload: 1 }` - For finding available technicians
- `{ specialties: 1 }` - For matching technicians to service categories

---

## 6. Status Updates Collection

Tracks the timeline/progress of orders (for the status page).

```javascript
{
  _id: ObjectId("..."),
  orderId: ObjectId("..."), // Reference to orders collection
  step: "payment_confirmed", // payment_confirmed, service_scheduled, work_in_progress, service_completed
  stepLabel: "Payment Confirmed",
  status: "completed", // completed, in-progress, pending
  description: "Payment of $129.98 has been confirmed",
  updatedBy: "system", // system, technician, admin
  technicianId: ObjectId("..."), // If updated by technician
  timestamp: ISODate("2024-01-15T10:05:00Z"),
  metadata: {
    // Additional context
    paymentId: ObjectId("..."),
    amount: 129.98
  }
}
```

**Indexes:**
- `{ orderId: 1, timestamp: 1 }` - For order timeline
- `{ step: 1 }` - For filtering by step type
- `{ timestamp: -1 }` - For recent updates

---

## Relationships Summary

```
Users (1) ──< (Many) Orders
Orders (1) ──< (Many) Services (embedded array)
Orders (1) ──< (1) Payment
Orders (Many) ──< (1) Technician
Orders (1) ──< (Many) Status Updates
```

---

## Example Queries

### Get user's orders
```javascript
db.orders.find({ userId: ObjectId("...") }).sort({ createdAt: -1 })
```

### Get order with populated data
```javascript
db.orders.aggregate([
  { $match: { orderNumber: "ORD-001" } },
  { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
  { $lookup: { from: "technicians", localField: "technicianId", foreignField: "_id", as: "technician" } },
  { $lookup: { from: "payments", localField: "paymentId", foreignField: "_id", as: "payment" } },
  { $lookup: { from: "status_updates", localField: "_id", foreignField: "orderId", as: "statusHistory" } }
])
```

### Find available technician for a service
```javascript
db.technicians.find({
  isActive: true,
  specialties: { $in: ["Maintenance"] },
  currentWorkload: { $lt: "$maxWorkload" }
}).sort({ currentWorkload: 1 }).limit(1)
```

### Get active orders for a technician
```javascript
db.orders.find({
  technicianId: ObjectId("..."),
  status: { $in: ["pending", "in-progress"] }
}).sort({ scheduledDate: 1 })
```

---

## Notes

1. **Denormalization**: Some fields like `technicianName` are stored in orders for quick access without joins
2. **Embedded vs Referenced**: Services are embedded in orders array since they're specific to that order instance
3. **Status Tracking**: Both order-level and service-level status for granular tracking
4. **Timestamps**: All collections include `createdAt` and `updatedAt` for audit trails
5. **Soft Deletes**: Consider adding `deletedAt` field if you need soft delete functionality

