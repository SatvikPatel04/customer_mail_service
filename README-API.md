# API Documentation

## Setup

1. Make sure MongoDB is running on `localhost:27017`
2. Create a `.env.local` file in the root directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/car_service_reminder
   ```
3. Run the database initialization script (see README-DATABASE.md)

## API Endpoints

### 1. Checkout - Create Order
**POST** `/api/checkout`

Creates a new order with selected services.

**Request Body:**
```json
{
  "serviceIds": [1, 2, 3],
  "totalCost": 129.98
}
```

**Response:**
```json
{
  "success": true,
  "orderId": "507f1f77bcf86cd799439011",
  "orderNumber": "ORD-001",
  "totalCost": 129.98
}
```

---

### 2. Payment - Process Payment
**POST** `/api/checkout/payment`

Processes payment for an order (dummy payment for demo).

**Request Body:**
```json
{
  "orderId": "507f1f77bcf86cd799439011"
}
```

**Response:**
```json
{
  "success": true,
  "paymentId": "507f1f77bcf86cd799439012",
  "transactionId": "txn_1234567890_abc123"
}
```

---

### 3. Get Order Status
**GET** `/api/status/[orderId]`

Gets the current status and timeline of an order.

**Response:**
```json
{
  "order": {
    "_id": "507f1f77bcf86cd799439011",
    "orderNumber": "ORD-001",
    "status": "car_collected",
    "services": [...],
    "totalCost": 129.98,
    "technicianName": "John Smith"
  },
  "statusUpdates": [
    {
      "step": "payment_confirmed",
      "stepLabel": "Payment Confirmed",
      "status": "completed",
      "timestamp": "2024-01-15T10:05:00Z"
    }
  ],
  "technician": {...}
}
```

---

### 4. Auto-Progress Status
**POST** `/api/status/[orderId]`

Automatically progresses the order status to the next step. Called every 10 seconds by the frontend.

**Response:**
```json
{
  "success": true,
  "status": "inspection_started",
  "label": "Vehicle Inspection Started",
  "progress": 20
}
```

**Status Progression:**
1. `car_collected` - Car Has Been Collected for Service
2. `inspection_started` - Vehicle Inspection Started
3. `inspection_completed` - Vehicle Inspection Completed
4. `service_started` - Service Work Started
5. `service_in_progress` - Service Work In Progress
6. `service_near_completion` - Service Work Near Completion
7. `service_completed` - Car Service Completed

---

### 5. Get My Services
**GET** `/api/my-services?userId=<userId>`

Gets all orders for a user (or all orders if no userId provided).

**Response:**
```json
[
  {
    "id": "ORD-001",
    "serviceName": "Oil Change",
    "status": "in-progress",
    "orderDate": "2024-01-15",
    "cost": 49.99,
    "technician": "John Smith",
    "progress": 60
  }
]
```

---

### 6. Get Services
**GET** `/api/services`

Gets all available services from the catalog.

**Response:**
```json
[
  {
    "id": 1,
    "title": "Oil Change",
    "description": "...",
    "cost": "49.99",
    "category": "Maintenance"
  }
]
```

---

## Frontend Integration

### Checkout Flow:
1. User selects services on home page
2. Clicks checkout → goes to `/checkout` with service IDs
3. User clicks "Pay Now" → calls `/api/checkout` to create order
4. Then calls `/api/checkout/payment` to process payment
5. Redirects to `/status?orderId=<orderId>`

### Status Page:
- Automatically calls `POST /api/status/[orderId]` every 10 seconds
- Displays real-time status updates
- Shows progress timeline

### My Services Page:
- Calls `GET /api/my-services` on load
- Displays all user orders with current status

---

## Notes

- All payments are dummy/simulated for demo purposes
- Status auto-progression happens every 10 seconds on the status page
- Orders are automatically assigned to available technicians when service starts
- Technician workload is tracked and updated automatically

