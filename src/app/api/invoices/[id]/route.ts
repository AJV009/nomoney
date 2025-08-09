import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { CreateInvoiceData } from '@/types';

// GET /api/invoices/[id] - Get a specific invoice
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const userId = 'cme459qba0000h9lgwufwpk6y';

    const invoice = await prisma.invoice.findFirst({
      where: { id, userId },
      include: {
        client: true,
        items: true,
      },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    console.error('Error fetching invoice:', error);
    return NextResponse.json(
      { error: 'Failed to fetch invoice' },
      { status: 500 }
    );
  }
}

// PUT /api/invoices/[id] - Update an invoice
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body: CreateInvoiceData & { status?: string } = await request.json();
    const { clientId, dueDate, items, notes, status } = body;
    const userId = 'cme459qba0000h9lgwufwpk6y';

    // Check if invoice exists and belongs to user
    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, userId },
    });

    if (!existingInvoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Don't allow editing paid invoices
    if (existingInvoice.status === 'PAID') {
      return NextResponse.json(
        { error: 'Cannot edit paid invoices' },
        { status: 409 }
      );
    }

    let updateData: any = {};

    if (status) {
      updateData.status = status;
    }

    if (clientId && dueDate && items) {
      // Verify client belongs to user
      const client = await prisma.client.findFirst({
        where: { id: clientId, userId },
      });

      if (!client) {
        return NextResponse.json(
          { error: 'Client not found' },
          { status: 404 }
        );
      }

      // Calculate totals
      const invoiceItems = items.map(item => ({
        ...item,
        total: item.quantity * item.price,
      }));

      const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
      const tax = subtotal * 0.1;
      const total = subtotal + tax;

      updateData = {
        ...updateData,
        clientId,
        dueDate: new Date(dueDate),
        subtotal,
        tax,
        total,
        notes,
      };

      // Update items - delete old ones and create new ones
      await prisma.invoiceItem.deleteMany({
        where: { invoiceId: id },
      });
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
        items: true,
      },
    });

    // Create new items if provided
    if (items) {
      const invoiceItems = items.map(item => ({
        ...item,
        total: item.quantity * item.price,
        invoiceId: id,
      }));

      await prisma.invoiceItem.createMany({
        data: invoiceItems,
      });

      // Fetch updated invoice with items
      const updatedInvoice = await prisma.invoice.findFirst({
        where: { id },
        include: {
          client: true,
          items: true,
        },
      });

      return NextResponse.json({ invoice: updatedInvoice });
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    console.error('Error updating invoice:', error);
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    );
  }
}

// DELETE /api/invoices/[id] - Delete an invoice
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const userId = 'cme459qba0000h9lgwufwpk6y';

    // Check if invoice exists and belongs to user
    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, userId },
    });

    if (!existingInvoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    // Don't allow deleting paid invoices
    if (existingInvoice.status === 'PAID') {
      return NextResponse.json(
        { error: 'Cannot delete paid invoices' },
        { status: 409 }
      );
    }

    await prisma.invoice.delete({ where: { id } });

    return NextResponse.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Error deleting invoice:', error);
    return NextResponse.json(
      { error: 'Failed to delete invoice' },
      { status: 500 }
    );
  }
}