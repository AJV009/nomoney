import nodemailer from 'nodemailer';
import { Invoice, EmailTemplate } from '@/types';

// For demo purposes, we'll use a fake SMTP transporter
// In production, you'd configure this with real SMTP credentials
const createTransporter = () => {
  // This is a demo transporter that logs emails instead of sending them
  return nodemailer.createTransporter({
    streamTransport: true,
    newline: 'unix',
    buffer: true,
  });
};

export const renderEmailTemplate = (
  template: EmailTemplate,
  invoice: Invoice & { client: any },
  companyInfo: { name: string; email: string }
) => {
  const variables = {
    '{{clientName}}': invoice.client?.name || 'Client',
    '{{invoiceNumber}}': invoice.invoiceNumber,
    '{{total}}': `$${invoice.total.toFixed(2)}`,
    '{{dueDate}}': new Date(invoice.dueDate).toLocaleDateString(),
    '{{companyName}}': companyInfo.name,
    '{{issueDate}}': new Date(invoice.issueDate).toLocaleDateString(),
    '{{subtotal}}': `$${invoice.subtotal.toFixed(2)}`,
    '{{tax}}': `$${invoice.tax.toFixed(2)}`,
  };

  let subject = template.subject;
  let body = template.body;

  // Replace all variables in subject and body
  Object.entries(variables).forEach(([variable, value]) => {
    const regex = new RegExp(variable.replace(/[{}]/g, '\\$&'), 'g');
    subject = subject.replace(regex, value);
    body = body.replace(regex, value);
  });

  return { subject, body };
};

export const sendInvoiceEmail = async (
  to: string,
  subject: string,
  body: string,
  pdfBuffer: Buffer,
  invoiceNumber: string,
  fromEmail: string = 'noreply@nomoney.app',
  fromName: string = 'NoMoney'
) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      text: body,
      html: body.replace(/\n/g, '<br>'),
      attachments: [
        {
          filename: `${invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    
    // For demo purposes, we'll log the email instead of actually sending it
    console.log('Demo Email Sent:', {
      to,
      subject,
      body: body.substring(0, 100) + '...',
      attachmentSize: pdfBuffer.length,
      messageId: info.messageId,
    });

    return {
      success: true,
      messageId: info.messageId,
      message: 'Email sent successfully (demo mode)',
    };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: 'Failed to send email',
    };
  }
};

export const getDefaultTemplate = async (): Promise<EmailTemplate | null> => {
  // This would normally fetch from database
  // For demo, return a default template
  return {
    id: 'default',
    name: 'Default Invoice Template',
    subject: 'Invoice {{invoiceNumber}} - Due {{dueDate}}',
    body: `Dear {{clientName}},

Please find attached invoice {{invoiceNumber}} for {{total}}.

This invoice is due on {{dueDate}}.

Thank you for your business!

Best regards,
{{companyName}}`,
    isDefault: true,
    userId: 'demo',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};