import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = 'cme459qba0000h9lgwufwpk6y';

    // Get total invoices
    const totalInvoices = await prisma.invoice.count({
      where: { userId },
    });

    // Get active clients
    const activeClients = await prisma.client.count({
      where: { userId },
    });

    // Get total revenue (sum of all paid invoices)
    const revenueData = await prisma.invoice.aggregate({
      where: { userId, status: 'PAID' },
      _sum: { total: true },
    });
    const totalRevenue = revenueData._sum.total || 0;

    // Get pending invoices (sent but not paid)
    const pendingInvoices = await prisma.invoice.count({
      where: { userId, status: { in: ['SENT', 'OVERDUE'] } },
    });

    // Get pending amount
    const pendingData = await prisma.invoice.aggregate({
      where: { userId, status: { in: ['SENT', 'OVERDUE'] } },
      _sum: { total: true },
    });
    const pendingAmount = pendingData._sum.total || 0;

    // Get recent invoices
    const recentInvoices = await prisma.invoice.findMany({
      where: { userId },
      include: { client: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Get monthly revenue for the chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await prisma.invoice.groupBy({
      by: ['createdAt'],
      where: {
        userId,
        status: 'PAID',
        createdAt: { gte: sixMonthsAgo },
      },
      _sum: { total: true },
    });

    const stats = {
      totalInvoices,
      activeClients,
      totalRevenue,
      pendingInvoices,
      pendingAmount,
      recentInvoices,
      monthlyRevenue,
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}