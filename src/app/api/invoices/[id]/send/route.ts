import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { renderToBuffer } from '@react-pdf/renderer';
import { InvoicePDF } from '@/lib/pdf';
import { sendInvoiceEmail, renderEmailTemplate } from '@/lib/email';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const userId = 'cme459qba0000h9lgwufwpk6y';
    const body = await request.json();
    const { templateId, customSubject, customBody } = body;

    // Fetch invoice with all related data
    const invoice = await prisma.invoice.findFirst({
      where: { id, userId },
      include: {
        client: true,
        items: true,
        user: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Get email template
    let template;
    if (templateId) {
      template = await prisma.emailTemplate.findFirst({
        where: { id: templateId, userId },
      });
    } else {
      // Get default template
      template = await prisma.emailTemplate.findFirst({
        where: { userId, isDefault: true },
      });
    }

    if (!template) {
      return NextResponse.json(
        { error: 'No email template found' },
        { status: 404 }
      );
    }

    // Use custom subject/body if provided, otherwise use template
    const emailSubject = customSubject || template.subject;
    const emailBody = customBody || template.body;

    // Company info
    const companyInfo = {
      name: invoice.user.company || invoice.user.name,
      email: invoice.user.email,
      address: invoice.user.address || '',
      phone: invoice.user.phone || '',
    };

    // Render email template with variables
    const renderedEmail = renderEmailTemplate(
      { ...template, subject: emailSubject, body: emailBody },
      invoice as any,
      companyInfo
    );

    // Generate PDF
    const pdfBuffer = await renderToBuffer(
      InvoicePDF({ invoice: invoice as any, companyInfo })
    );

    // Send email
    const emailResult = await sendInvoiceEmail(
      invoice.client.email,
      renderedEmail.subject,
      renderedEmail.body,
      pdfBuffer,
      invoice.invoiceNumber,
      companyInfo.email,
      companyInfo.name
    );

    if (emailResult.success) {
      // Update invoice status to SENT if it was DRAFT
      if (invoice.status === 'DRAFT') {
        await prisma.invoice.update({
          where: { id },
          data: { status: 'SENT' },
        });
      }

      return NextResponse.json({
        message: 'Invoice sent successfully',
        emailResult,
      });
    } else {
      return NextResponse.json(
        { error: emailResult.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error sending invoice:', error);
    return NextResponse.json(
      { error: 'Failed to send invoice' },
      { status: 500 }
    );
  }
}