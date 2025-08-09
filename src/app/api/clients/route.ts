import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { CreateClientData } from '@/types';

// GET /api/clients - List all clients
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    // For now, we'll use a default user ID (in a real app, you'd get this from authentication)
    const userId = 'cme459qba0000h9lgwufwpk6y'; // Use the seeded user ID

    const clients = await prisma.client.findMany({
      where: {
        userId,
        OR: search
          ? [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { company: { contains: search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { invoices: true },
        },
      },
    });

    return NextResponse.json({ clients });
  } catch (error) {
    console.error('Error fetching clients:', error);
    return NextResponse.json(
      { error: 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

// POST /api/clients - Create a new client
export async function POST(request: NextRequest) {
  try {
    const body: CreateClientData = await request.json();
    const { name, email, phone, address, company } = body;

    // Basic validation
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      );
    }

    // For now, we'll use a default user ID (in a real app, you'd get this from authentication)
    const userId = 'cme459qba0000h9lgwufwpk6y';

    // Check if client with this email already exists for this user
    const existingClient = await prisma.client.findFirst({
      where: { userId, email },
    });

    if (existingClient) {
      return NextResponse.json(
        { error: 'A client with this email already exists' },
        { status: 409 }
      );
    }

    const client = await prisma.client.create({
      data: {
        name,
        email,
        phone,
        address,
        company,
        userId,
      },
    });

    return NextResponse.json({ client }, { status: 201 });
  } catch (error) {
    console.error('Error creating client:', error);
    return NextResponse.json(
      { error: 'Failed to create client' },
      { status: 500 }
    );
  }
}