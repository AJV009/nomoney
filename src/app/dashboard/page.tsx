'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Users, DollarSign, Clock } from 'lucide-react';
import { InvoiceForm } from '@/components/forms/invoice-form';
import { ClientForm } from '@/components/forms/client-form';
import Link from 'next/link';

interface DashboardStats {
  totalInvoices: number;
  activeClients: number;
  totalRevenue: number;
  pendingInvoices: number;
  pendingAmount: number;
  recentInvoices: any[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalInvoices: 0,
    activeClients: 0,
    totalRevenue: 0,
    pendingInvoices: 0,
    pendingAmount: 0,
    recentInvoices: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      const data = await response.json();
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to NoMoney invoice generator
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : stats.totalInvoices}
            </div>
            <p className="text-xs text-muted-foreground">Total invoices created</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '...' : stats.activeClients}
            </div>
            <p className="text-xs text-muted-foreground">Registered clients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${loading ? '...' : stats.totalRevenue.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">From paid invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${loading ? '...' : stats.pendingAmount.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingInvoices} invoices pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <InvoiceForm
            trigger={<Button>Create Invoice</Button>}
            onSuccess={fetchStats}
          />
          <ClientForm
            trigger={<Button variant="outline">Add Client</Button>}
            onSuccess={fetchStats}
          />
          <Link href="/dashboard/invoices">
            <Button variant="outline">View All Invoices</Button>
          </Link>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4 text-muted-foreground">
              Loading recent activity...
            </div>
          ) : stats.recentInvoices.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              No recent activity. Create your first invoice to get started!
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentInvoices.map((invoice: any, index: number) => (
                <div key={invoice.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      invoice.status === 'PAID' ? 'bg-green-500' : 
                      invoice.status === 'SENT' ? 'bg-blue-500' : 
                      'bg-gray-500'
                    }`}></div>
                    <div>
                      <div className="text-sm font-medium">
                        Invoice {invoice.invoiceNumber} - {invoice.client?.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        ${invoice.total.toFixed(2)} • {invoice.status}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(invoice.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}