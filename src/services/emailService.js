import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail', // You can change this to other services
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS // Use App Password for Gmail
  }
});

export async function sendEmailWithExcel(excelBuffer, filename, quotesCount) {
  const date = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const mailOptions = {
    from: {
      name: 'Eshaan Logistics System',
      address: process.env.EMAIL_USER
    },
    to: process.env.RECIPIENT_EMAIL,
    subject: `Quote Requests Report - ${date}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #D32F2F; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Eshaan Logistics</h1>
        </div>
        
        <div style="padding: 30px; background-color: #f9f9f9;">
          <h2 style="color: #333;">Quote Requests Report</h2>
          <p style="color: #666; font-size: 16px;">
            Hello,
          </p>
          <p style="color: #666; font-size: 16px;">
            Please find attached the quote requests report for your records.
          </p>
          
          <div style="background-color: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px; color: #666;">Report Date:</td>
                <td style="padding: 10px; color: #333; font-weight: bold;">${date}</td>
              </tr>
              <tr style="background-color: #f5f5f5;">
                <td style="padding: 10px; color: #666;">Total Requests:</td>
                <td style="padding: 10px; color: #333; font-weight: bold;">${quotesCount}</td>
              </tr>
              <tr>
                <td style="padding: 10px; color: #666;">File Name:</td>
                <td style="padding: 10px; color: #333; font-weight: bold;">${filename}</td>
              </tr>
            </table>
          </div>
          
          <p style="color: #666; font-size: 14px; margin-top: 30px;">
            This is an automated report from the Eshaan Logistics quote management system.
          </p>
        </div>
        
        <div style="background-color: #333; padding: 20px; text-align: center;">
          <p style="color: #999; margin: 0; font-size: 12px;">
            © ${new Date().getFullYear()} Eshaan Logistics. All rights reserved.
          </p>
        </div>
      </div>
    `,
    attachments: [
      {
        filename: filename,
        content: excelBuffer,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    ]
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw error;
  }
}

// Test email configuration
export async function testEmailConfig() {
  try {
    await transporter.verify();
    console.log('✅ Email server is ready to send emails');
    return true;
  } catch (error) {
    console.error('❌ Email configuration error:', error.message);
    return false;
  }
}