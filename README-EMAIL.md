# Email Notifications Setup

## Overview
The application sends email notifications to customers at two key points:
1. **After Payment Success** - Car picked up for service
2. **After All Services Completed** - Car ready for pickup

## Email Service: Nodemailer

We're using [Nodemailer](https://nodemailer.com) for email delivery, which works with any SMTP server (Gmail, Outlook, SendGrid, etc.).

## Setup Instructions

### Option 1: Demo Mode (No Configuration Needed)

For testing/development, emails will be logged to the console. No setup required!

### Option 2: Gmail Setup

1. Enable 2-Step Verification on your Gmail account
2. Generate an App Password:
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Create a new app password for "Mail"
   - Copy the 16-character password

3. Add to your `.env.local` file:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
SMTP_FROM=Tekion Service <your-email@gmail.com>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Option 3: Outlook/Hotmail Setup

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASSWORD=your-password
SMTP_FROM=Tekion Service <your-email@outlook.com>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Option 4: Custom SMTP Server

```env
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-username
SMTP_PASSWORD=your-password
SMTP_FROM=Tekion Service <noreply@yourdomain.com>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Demo Mode

If `SMTP_HOST` is not set or is set to `demo`, the application will:
- Log emails to the console instead of sending them
- Perfect for development/testing
- Shows full email content in terminal

## Email Templates

### 1. Car Picked Up Email
**Sent:** Immediately after payment is confirmed

**Content:**
- Order number
- List of scheduled services
- Link to track service status
- Professional Tekion branding

### 2. Service Completed Email
**Sent:** When all services are completed

**Content:**
- Order number
- List of completed services (with checkmarks)
- Total amount
- Ready for pickup notification
- Link to view order details

## Testing

### Option 1: Demo Mode (No Configuration)
1. Don't set `SMTP_HOST` or set it to `demo`
2. Check your server console - emails will be logged there with full HTML
3. Perfect for local development and testing

### Option 2: Real Emails (With SMTP Configuration)
1. Set up SMTP credentials (Gmail, Outlook, or custom SMTP)
2. Add to `.env.local`
3. Restart your dev server
4. Emails will be sent to customer email addresses

## Database Requirements

The system automatically retrieves customer email from the `users` collection:
- Looks up user by `userId` from the order
- Uses `email` field for sending
- Uses `name` field for personalization (falls back to "Valued Customer")

## Email Flow

```
Payment Success
    ↓
Create Payment Record
    ↓
Update Order Status to "car_collected"
    ↓
Get Customer Info from Database
    ↓
Send "Car Picked Up" Email
    ↓
[Service Progression - Every 10 seconds]
    ↓
All Services Completed
    ↓
Update Order Status to "service_completed"
    ↓
Get Customer Info from Database
    ↓
Send "Service Completed" Email
```

## Troubleshooting

### Emails not sending?
1. Check if `RESEND_API_KEY` is set correctly
2. Check server console for errors
3. Verify customer email exists in database
4. In demo mode, check console logs instead

### Email format issues?
- Templates use HTML with inline CSS
- Responsive design for mobile devices
- Tekion branding colors (#00CDB4)

## Customization

To customize email templates, edit:
- `lib/email.ts` - Email template functions
- Modify HTML content, styling, or add more information

