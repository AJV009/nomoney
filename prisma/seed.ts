import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create a default user
  const user = await prisma.user.upsert({
    where: { email: 'demo@nomoney.app' },
    update: {},
    create: {
      email: 'demo@nomoney.app',
      name: 'Demo User',
      company: 'NoMoney Corp',
      phone: '+1 (555) 123-4567',
      address: '123 Business Ave, Suite 100\nBusinessville, BV 12345',
    },
  });

  console.log('Created user:', user);

  // Create sample clients
  const client1 = await prisma.client.upsert({
    where: { id: 'client-1' },
    update: {},
    create: {
      id: 'client-1',
      name: 'Acme Corporation',
      email: 'billing@acme.com',
      phone: '+1 (555) 987-6543',
      company: 'Acme Corp',
      address: '456 Client Street\nClient City, CC 67890',
      userId: user.id,
    },
  });

  const client2 = await prisma.client.upsert({
    where: { id: 'client-2' },
    update: {},
    create: {
      id: 'client-2',
      name: 'Tech Startup Inc.',
      email: 'finance@techstartup.io',
      phone: '+1 (555) 246-8135',
      company: 'Tech Startup Inc.',
      address: '789 Innovation Blvd\nTech Valley, TV 13579',
      userId: user.id,
    },
  });

  console.log('Created clients:', client1, client2);

  // Create a sample invoice
  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-001',
      status: 'SENT',
      dueDate: new Date('2025-09-08'),
      subtotal: 1500,
      tax: 150,
      total: 1650,
      notes: 'Thank you for your business!',
      userId: user.id,
      clientId: client1.id,
      items: {
        create: [
          {
            name: 'Web Development',
            description: 'Frontend development services',
            quantity: 40,
            price: 25,
            total: 1000,
          },
          {
            name: 'Consulting',
            description: 'Technical consultation',
            quantity: 10,
            price: 50,
            total: 500,
          },
        ],
      },
    },
  });

  console.log('Created invoice:', invoice);

  // Create default email templates
  const template1 = await prisma.emailTemplate.create({
    data: {
      name: 'Professional Invoice',
      subject: 'Invoice {{invoiceNumber}} - Due {{dueDate}}',
      body: `
Dear {{clientName}},

I hope this email finds you well. Please find attached invoice {{invoiceNumber}} for {{total}}.

Invoice Details:
- Invoice Number: {{invoiceNumber}}
- Issue Date: {{issueDate}}
- Due Date: {{dueDate}}
- Amount: {{total}}

This invoice is due on {{dueDate}}. We accept various payment methods for your convenience.

If you have any questions regarding this invoice, please don't hesitate to reach out.

Thank you for your business!

Best regards,
{{companyName}}
      `.trim(),
      isDefault: true,
      userId: user.id,
    },
  });

  const template2 = await prisma.emailTemplate.create({
    data: {
      name: 'Friendly Reminder',
      subject: 'Friendly Payment Reminder - Invoice {{invoiceNumber}}',
      body: `
Hi {{clientName}},

Hope you're doing well! 

This is a friendly reminder that invoice {{invoiceNumber}} for {{total}} was due on {{dueDate}}.

We understand that things can get busy, so we wanted to give you a gentle nudge. If you've already sent payment, please disregard this message.

If you have any questions or concerns about this invoice, feel free to reach out - we're here to help!

Thanks so much,
{{companyName}}
      `.trim(),
      isDefault: false,
      userId: user.id,
    },
  });

  const template3 = await prisma.emailTemplate.create({
    data: {
      name: 'Formal Business',
      subject: 'Invoice {{invoiceNumber}} from {{companyName}}',
      body: `
Dear {{clientName}},

We are pleased to provide you with invoice {{invoiceNumber}} in the amount of {{total}}.

INVOICE SUMMARY:
Invoice Number: {{invoiceNumber}}
Issue Date: {{issueDate}}
Due Date: {{dueDate}}
Subtotal: {{subtotal}}
Tax: {{tax}}
Total Amount Due: {{total}}

Payment is due within the terms specified. Please remit payment by {{dueDate}} to avoid any late fees.

Should you have any questions or require clarification regarding this invoice, please contact us immediately.

We appreciate your prompt attention to this matter.

Respectfully,
{{companyName}}
      `.trim(),
      isDefault: false,
      userId: user.id,
    },
  });

  const template4 = await prisma.emailTemplate.create({
    data: {
      name: 'Simple & Clean',
      subject: 'Invoice {{invoiceNumber}} ({{total}})',
      body: `
Hello {{clientName}},

Your invoice is ready: {{invoiceNumber}}

Amount: {{total}}
Due: {{dueDate}}

Please see the attached PDF for full details.

Thanks!
{{companyName}}
      `.trim(),
      isDefault: false,
      userId: user.id,
    },
  });

  const template5 = await prisma.emailTemplate.create({
    data: {
      name: 'Overdue Notice',
      subject: 'OVERDUE: Invoice {{invoiceNumber}} - Immediate Action Required',
      body: `
Dear {{clientName}},

Our records indicate that invoice {{invoiceNumber}} for {{total}} is now overdue.

Original Due Date: {{dueDate}}
Days Overdue: [Please calculate manually]
Amount Due: {{total}}

To avoid any disruption to our services and additional late fees, please remit payment immediately.

If payment has already been sent, please provide confirmation. If you're experiencing difficulties, please contact us to discuss payment arrangements.

We value our business relationship and look forward to resolving this matter promptly.

Urgent attention required.

{{companyName}}
Accounts Receivable Department
      `.trim(),
      isDefault: false,
      userId: user.id,
    },
  });

  const template6 = await prisma.emailTemplate.create({
    data: {
      name: 'Thank You - Paid',
      subject: 'Payment Received - Thank You! Invoice {{invoiceNumber}}',
      body: `
Dear {{clientName}},

Thank you! We've received your payment for invoice {{invoiceNumber}}.

Payment Details:
- Invoice: {{invoiceNumber}}
- Amount: {{total}}
- Status: PAID

We truly appreciate your prompt payment and continued business partnership.

If you need a copy of your receipt or have any questions, please don't hesitate to reach out.

Looking forward to working with you again!

Best regards,
{{companyName}}
      `.trim(),
      isDefault: false,
      userId: user.id,
    },
  });

  console.log('Created email templates:', template1, template2, template3, template4, template5, template6);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });