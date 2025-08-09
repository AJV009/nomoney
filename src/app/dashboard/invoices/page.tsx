'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Plus, MoreHorizontal, FileText, DollarSign, Clock, CheckCircle, Download, Send, Filter, ChevronDown, ArrowUpDown } from 'lucide-react';
import { Invoice, InvoiceStatus } from '@/types';
import { InvoiceForm } from '@/components/forms/invoice-form';
import { SendEmailForm } from '@/components/forms/send-email-form';
import { useRouter, useSearchParams } from 'next/navigation';

const statusColors: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  SENT: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  PAID: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  OVERDUE: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  CANCELLED: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
};

type SortOption = 'newest' | 'oldest' | 'amount-high' | 'amount-low' | 'latest-modified';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const router = useRouter();
  const searchParams = useSearchParams();

  const fetchInvoices = async () => {
    try {
      const response = await fetch('/api/invoices');
      const data = await response.json();
      if (data.invoices) {
        setAllInvoices(data.invoices);
        applyFiltersAndSorting(data.invoices, statusFilter, selectedClients, sortBy);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients');
      const data = await response.json();
      if (data.clients) {
        setClients(data.clients);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const applyFiltersAndSorting = (invoicesList: Invoice[], status: string, clientIds: string[], sort: SortOption) => {
    let filtered = [...invoicesList];

    // Apply status filter
    if (status !== 'all') {
      filtered = filtered.filter(invoice => invoice.status === status);
    }

    // Apply client filter
    if (clientIds.length > 0) {
      filtered = filtered.filter(invoice => clientIds.includes(invoice.clientId));
    }

    // Apply sorting
    switch (sort) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'amount-high':
        filtered.sort((a, b) => b.total - a.total);
        break;
      case 'amount-low':
        filtered.sort((a, b) => a.total - b.total);
        break;
      case 'latest-modified':
        filtered.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
        break;
    }

    setInvoices(filtered);
  };

  useEffect(() => {
    fetchInvoices();
    fetchClients();
    
    // Check for client filter in URL params
    const clientParam = searchParams.get('client');
    if (clientParam) {
      setSelectedClients([clientParam]);
    }
  }, [searchParams]);

  useEffect(() => {
    if (allInvoices.length > 0) {
      applyFiltersAndSorting(allInvoices, statusFilter, selectedClients, sortBy);
    }
  }, [statusFilter, selectedClients, sortBy, allInvoices]);

  const handleStatusFilter = (status: string) => {
    setStatusFilter(status);
  };

  const handleClientToggle = (clientId: string, checked: boolean) => {
    if (checked) {
      setSelectedClients(prev => [...prev, clientId]);
    } else {
      setSelectedClients(prev => prev.filter(id => id !== clientId));
    }
  };

  const handleClearClientFilters = () => {
    setSelectedClients([]);
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
  };

  const handleStatusUpdate = async (invoiceId: string, newStatus: InvoiceStatus) => {
    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchInvoices();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update invoice status');
      }
    } catch (error) {
      console.error('Error updating invoice status:', error);
      alert('Failed to update invoice status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    
    try {
      const response = await fetch(`/api/invoices/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        fetchInvoices();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete invoice');
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Failed to delete invoice');
    }
  };

  const getStats = () => {
    const totalInvoices = invoices.length;
    const paidInvoices = invoices.filter(i => i.status === 'PAID').length;
    const totalRevenue = invoices
      .filter(i => i.status === 'PAID')
      .reduce((sum, i) => sum + i.total, 0);
    const pendingAmount = invoices
      .filter(i => ['SENT', 'OVERDUE'].includes(i.status))
      .reduce((sum, i) => sum + i.total, 0);

    return { totalInvoices, paidInvoices, totalRevenue, pendingAmount };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">
            Create and manage your invoices
          </p>
        </div>
        <InvoiceForm
          trigger={
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Invoice
            </Button>
          }
          onSuccess={() => fetchInvoices()}
        />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">
              {stats.paidInvoices} paid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">From paid invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.pendingAmount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalInvoices ? Math.round((stats.paidInvoices / stats.totalInvoices) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Invoices paid</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Invoices</CardTitle>
            <div className="flex items-center gap-4">
              {/* Client Filter */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-48">
                    <Filter className="w-4 h-4 mr-2" />
                    Clients {selectedClients.length > 0 && `(${selectedClients.length})`}
                    <ChevronDown className="w-4 h-4 ml-auto" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64" align="start">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Filter by Clients</h4>
                      {selectedClients.length > 0 && (
                        <Button variant="ghost" size="sm" onClick={handleClearClientFilters}>
                          Clear
                        </Button>
                      )}
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {clients.map((client) => (
                        <div key={client.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`client-${client.id}`}
                            checked={selectedClients.includes(client.id)}
                            onCheckedChange={(checked) => handleClientToggle(client.id, checked as boolean)}
                          />
                          <label
                            htmlFor={`client-${client.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                          >
                            <div>
                              <div>{client.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {client._count.invoices} invoice{client._count.invoices !== 1 ? 's' : ''}
                              </div>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              {/* Sort */}
              <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="w-48">
                  <ArrowUpDown className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="amount-high">Amount: High to Low</SelectItem>
                  <SelectItem value="amount-low">Amount: Low to High</SelectItem>
                  <SelectItem value="latest-modified">Latest Modified</SelectItem>
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="SENT">Sent</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="OVERDUE">Overdue</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading invoices...</div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No invoices found.{' '}
              <InvoiceForm
                trigger={
                  <Button variant="link" className="p-0 h-auto">
                    Create your first invoice
                  </Button>
                }
                onSuccess={() => fetchInvoices()}
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice: any) => (
                  <TableRow 
                    key={invoice.id} 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)}
                  >
                    <TableCell className="font-medium">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{invoice.client?.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {invoice.client?.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      ${invoice.total.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[invoice.status as InvoiceStatus]}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(invoice.issueDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {new Date(invoice.dueDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)}
                          >
                            View Invoice
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <a
                              href={`/api/invoices/${invoice.id}/pdf`}
                              target="_blank"
                              className="flex items-center w-full px-2 py-1.5 text-sm"
                            >
                              Download PDF
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <SendEmailForm
                              invoice={invoice}
                              trigger={
                                <button className="flex items-center w-full px-2 py-1.5 text-sm">
                                  Send Email
                                </button>
                              }
                              onSuccess={() => fetchInvoices()}
                            />
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <InvoiceForm
                              invoice={invoice}
                              trigger={
                                <button className="w-full text-left px-2 py-1.5 text-sm">
                                  Edit Invoice
                                </button>
                              }
                              onSuccess={() => fetchInvoices()}
                            />
                          </DropdownMenuItem>
                          {invoice.status === 'DRAFT' && (
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(invoice.id, 'SENT');
                              }}
                            >
                              Mark as Sent
                            </DropdownMenuItem>
                          )}
                          {invoice.status === 'SENT' && (
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(invoice.id, 'PAID');
                              }}
                            >
                              Mark as Paid
                            </DropdownMenuItem>
                          )}
                          {invoice.status !== 'PAID' && (
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(invoice.id);
                              }}
                            >
                              Delete Invoice
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}