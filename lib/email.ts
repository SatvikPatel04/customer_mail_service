import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
  // For demo/testing - uses console logging if no SMTP config
  if (!process.env.SMTP_HOST || process.env.SMTP_HOST === 'demo') {
    return {
      sendMail: async (options: any) => {
        console.log('\n📧 Email (Demo Mode):');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('To:', options.to);
        console.log('Subject:', options.subject);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('HTML Content:', options.html);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        return { messageId: 'demo-' + Date.now() };
      },
    };
  }

  // Real SMTP configuration
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number.parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.SMTP_FROM || 'Tekion Service <noreply@tekion.com>',
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    if (process.env.SMTP_HOST && process.env.SMTP_HOST !== 'demo') {
      console.log('✅ Email sent:', info.messageId);
    }
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error };
  }
}

export async function sendCarPickedUpEmail(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  services: string[]
) {
  const serviceList = services.map((service, index) => 
    `<li style="margin: 8px 0;">${index + 1}. ${service}</li>`
  ).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Car Picked Up for Service</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #00CDB4; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">TEKION</h1>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          <h2 style="color: #00CDB4; margin-top: 0;">Your Car Has Been Picked Up for Service</h2>
          
          <p>Dear ${customerName || 'Valued Customer'},</p>
          
          <p>We're excited to inform you that your vehicle has been successfully picked up and is now in our service facility.</p>
          
          <div style="background-color: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #00CDB4;">
            <p style="margin: 0 0 10px 0;"><strong>Order Number:</strong> ${orderNumber}</p>
            <p style="margin: 0;"><strong>Services Scheduled:</strong></p>
            <ul style="margin: 10px 0; padding-left: 20px;">
              ${serviceList}
            </ul>
          </div>
          
          <p>Our team of expert technicians will begin working on your vehicle shortly. You can track the progress of your service in real-time through your account.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/my-services" 
               style="background-color: #00CDB4; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Track Service Status
            </a>
          </div>
          
          <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 14px;">
            If you have any questions or concerns, please don't hesitate to contact us.<br>
            <strong>Tekion Customer Service</strong>
          </p>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject: `Your Car Has Been Picked Up - Order ${orderNumber}`,
    html,
  });
}

export async function sendServiceCompletedEmail(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  services: string[],
  totalCost: number
) {
  const serviceList = services.map((service, index) => 
    `<li style="margin: 8px 0;">${index + 1}. ${service} ✓</li>`
  ).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Car Service Completed</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #00CDB4; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0;">TEKION</h1>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          <h2 style="color: #00CDB4; margin-top: 0;">🎉 Your Car Service is Complete!</h2>
          
          <p>Dear ${customerName || 'Valued Customer'},</p>
          
          <p>Great news! All services on your vehicle have been completed successfully and your car is ready for pickup.</p>
          
          <div style="background-color: white; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #00CDB4;">
            <p style="margin: 0 0 10px 0;"><strong>Order Number:</strong> ${orderNumber}</p>
            <p style="margin: 0 0 10px 0;"><strong>Services Completed:</strong></p>
            <ul style="margin: 10px 0; padding-left: 20px;">
              ${serviceList}
            </ul>
            <p style="margin: 10px 0 0 0;"><strong>Total Amount:</strong> $${totalCost.toFixed(2)}</p>
          </div>
          
          <div style="background-color: #e8f5e9; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; color: #2e7d32;"><strong>✓ Your vehicle is ready for pickup!</strong></p>
            <p style="margin: 10px 0 0 0; color: #666;">Please visit our service center at your earliest convenience to collect your vehicle.</p>
          </div>
          
          <p>Thank you for choosing Tekion for your automotive service needs. We look forward to serving you again!</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/my-services" 
               style="background-color: #00CDB4; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              View Order Details
            </a>
          </div>
          
          <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 14px;">
            If you have any questions or concerns, please don't hesitate to contact us.<br>
            <strong>Tekion Customer Service</strong>
          </p>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: customerEmail,
    subject: `Your Car Service is Complete - Order ${orderNumber}`,
    html,
  });
}
