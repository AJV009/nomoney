export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  name: string;
  company?: string;
  phone?: string;
  address?: string;
  logo?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  total: number;
  invoiceId: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  userId: string;
  clientId: string;
  createdAt: Date;
  updatedAt: Date;
  client?: Client;
  items?: InvoiceItem[];
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  isDefault: boolean;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Form types for creating/updating
export interface CreateClientData {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  company?: string;
}

export interface CreateInvoiceData {
  clientId: string;
  dueDate: Date;
  items: {
    name: string;
    description?: string;
    quantity: number;
    price: number;
  }[];
  notes?: string;
}