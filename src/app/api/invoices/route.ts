import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { CreateInvoiceData } from '@/types';

// GET /api/invoices - List all invoices
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const clientId = searchParams.get('clientId');

    // For now, we'll use a default user ID (in a real app, you'd get this from authentication)
    const userId = 'cme459qba0000h9lgwufwpk6y';

    const invoices = await prisma.invoice.findMany({
      where: {
        userId,
        ...(status && status !== 'all' ? { status: status as any } : {}),
        ...(clientId ? { clientId } : {}),
      },
      include: {
        client: true,
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ invoices });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch invoices' },
      { status: 500 }
    );
  }
}

// Generate next invoice number
const generateInvoiceNumber = async () => {
  const lastInvoice = await prisma.invoice.findFirst({
    orderBy: { createdAt: 'desc' },
  });

  if (!lastInvoice) {
    return 'INV-001';
  }

  const lastNumber = parseInt(lastInvoice.invoiceNumber.split('-')[1]);
  return `INV-${String(lastNumber + 1).padStart(3, '0')}`;
};

// POST /api/invoices - Create a new invoice
export async function POST(request: NextRequest) {
  try {
    const body: CreateInvoiceData = await request.json();
    const { clientId, dueDate, items, notes } = body;

    // Basic validation
    if (!clientId || !dueDate || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Client, due date, and at least one item are required' },
        { status: 400 }
      );
    }

    // For now, we'll use a default user ID
    const userId = 'cme459qba0000h9lgwufwpk6y';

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
    const tax = subtotal * 0.1; // 10% tax for demo
    const total = subtotal + tax;

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        userId,
        clientId,
        dueDate: new Date(dueDate),
        subtotal,
        tax,
        total,
        notes,
        items: {
          create: invoiceItems,
        },
      },
      include: {
        client: true,
        items: true,
      },
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error('Error creating invoice:', error);
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    );
  }
}