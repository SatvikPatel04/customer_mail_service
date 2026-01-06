# Status Progression Flow

## Overview
The `POST /api/status/[orderId]` endpoint automatically progresses an order through 7 service stages, advancing one step every 10 seconds.

## Status Progression Steps

### Step 0: Car Collected (10% progress)
- **Status**: `car_collected`
- **Label**: "Car Has Been Collected for Service"
- **Progress**: 10%
- **When**: Immediately after payment is confirmed
- **Note**: This is the starting point after payment

### Step 1: Inspection Started (20% progress)
- **Status**: `inspection_started`
- **Label**: "Vehicle Inspection Started"
- **Progress**: 20%
- **When**: 10 seconds after car is collected

### Step 2: Inspection Completed (30% progress)
- **Status**: `inspection_completed`
- **Label**: "Vehicle Inspection Completed"
- **Progress**: 30%
- **When**: 20 seconds after car is collected

### Step 3: Service Started (40% progress)
- **Status**: `service_started`
- **Label**: "Service Work Started"
- **Progress**: 40%
- **When**: 30 seconds after car is collected
- **Special Action**: Automatically assigns a technician at this step

### Step 4: Service In Progress (60% progress)
- **Status**: `service_in_progress`
- **Label**: "Service Work In Progress"
- **Progress**: 60%
- **When**: 40 seconds after car is collected

### Step 5: Service Near Completion (80% progress)
- **Status**: `service_near_completion`
- **Label**: "Service Work Near Completion"
- **Progress**: 80%
- **When**: 50 seconds after car is collected

### Step 6: Service Completed (100% progress)
- **Status**: `service_completed`
- **Label**: "Car Service Completed"
- **Progress**: 100%
- **When**: 60 seconds after car is collected
- **Special Action**: 
  - Sets `completedAt` timestamp
  - Reduces technician workload
  - Increments technician's `totalOrdersCompleted`

## Timeline Example

```
Time 0s:   Payment Confirmed (created by payment API)
Time 0s:   Car Collected (status: car_collected, 10%)
Time 10s:  Inspection Started (status: inspection_started, 20%)
Time 20s:  Inspection Completed (status: inspection_completed, 30%)
Time 30s:  Service Started (status: service_started, 40%) ← Technician assigned
Time 40s:  Service In Progress (status: service_in_progress, 60%)
Time 50s:  Service Near Completion (status: service_near_completion, 80%)
Time 60s:  Service Completed (status: service_completed, 100%) ← Final step
```

## What the API Does

### On Each Call (Every 10 seconds):

1. **Checks Current Status**
   - Reads the order from database
   - Finds current status in the progression array
   - Determines next step

2. **Updates Order**
   - Sets new status
   - Updates progress percentage
   - Assigns technician (if at `service_started` step)
   - Updates `technicianName` field
   - Sets `completedAt` (if final step)

3. **Updates Service Array**
   - Updates all services in the order's `services` array
   - Sets service status to `in-progress` or `completed`
   - Updates service progress percentage

4. **Creates Status Update Record**
   - Inserts a new document in `status_updates` collection
   - Records the step, label, status, and timestamp
   - Links to the order and technician

5. **Manages Technician Workload**
   - Increments `currentWorkload` when service starts
   - Decrements `currentWorkload` when service completes
   - Increments `totalOrdersCompleted` when service completes

## Response Format

```json
{
  "success": true,
  "status": "inspection_started",
  "label": "Vehicle Inspection Started",
  "progress": 20
}
```

## Error Handling

- **Already Completed**: Returns success message if service is already at final step
- **Invalid Order ID**: Returns 400 error
- **Order Not Found**: Returns 404 error
- **Database Error**: Returns 500 error

## Notes

- The progression is **automatic** - no manual intervention needed
- Each step takes **exactly 10 seconds** (controlled by frontend interval)
- The progression **stops** at `service_completed` (won't go beyond)
- Technician assignment happens **automatically** at step 3 (`service_started`)
- All status changes are **logged** in the `status_updates` collection for history

