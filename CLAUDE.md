# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NoMoney is a modern invoice generator built with Next.js 15, TypeScript, and Prisma. It provides a complete business invoicing solution with client management, invoice creation, PDF generation, and email functionality.

## Development Commands

```bash
# Start development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Database commands
npx prisma generate      # Generate Prisma client
npx prisma db push       # Push schema changes to database
npx prisma db seed       # Seed database with sample data
npx prisma studio        # Open Prisma Studio for database management
```

## Architecture Overview

### Core Technology Stack
- **Frontend**: Next.js 15 with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS with Shadcn/ui components
- **Database**: Prisma ORM with SQLite (development) / PostgreSQL (production)
- **PDF Generation**: React-PDF (@react-pdf/renderer)
- **Email**: Nodemailer with multiple provider support
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives with custom styling

### Database Schema
The application uses a multi-tenant design with the following core entities:
- **User**: Business owner/admin (currently single-user with hardcoded ID)
- **Client**: Business customers
- **Invoice**: Bills with line items and status tracking
- **InvoiceItem**: Individual line items on invoices
- **EmailTemplate**: Customizable email templates for invoice sending

### Application Structure

#### Route Organization
```
/dashboard              - Main dashboard with stats overview
/dashboard/invoices     - Invoice management with filtering/sorting
/dashboard/clients      - Client management with detail sidebar
/dashboard/templates    - Email template management
/dashboard/settings     - Application and user settings
```

#### API Routes
```
/api/dashboard/stats    - Dashboard statistics
/api/invoices          - CRUD operations for invoices
/api/invoices/[id]/pdf - PDF generation endpoint
/api/invoices/[id]/send - Email sending functionality
/api/clients           - Client management
/api/templates         - Email template management
```

### Key Components

#### Form Components (`src/components/forms/`)
- **invoice-form.tsx**: Invoice creation/editing with dynamic line items
- **client-form.tsx**: Client information management
- **send-email-form.tsx**: Email composition with template selection
- **template-form.tsx**: Email template creation/editing

#### Layout Components (`src/components/layout/`)
- **dashboard-layout.tsx**: Main application layout wrapper
- **sidebar.tsx**: Navigation sidebar with active state management

#### UI Components (`src/components/ui/`)
Complete Shadcn/ui implementation with Radix UI primitives. All components follow consistent styling patterns and support dark mode.

### Data Flow Patterns

#### Invoice Management
1. Invoices are created with automatic number generation (INV-001, INV-002, etc.)
2. Status progression: DRAFT → SENT → PAID/OVERDUE → CANCELLED
3. PDF generation happens server-side using React-PDF
4. Email sending supports multiple templates and providers

#### Client-Invoice Relationship
- Clients can have multiple invoices
- Invoice filtering supports multi-select client filtering
- Client detail sheets show invoice history and statistics

#### Email System
- Template-based email system with variable substitution
- Currently in demo mode (logs to console)
- Production setup requires configuring one of: Gmail SMTP, SendGrid, Resend, or custom SMTP

## Configuration Requirements

### Environment Variables
The application requires proper environment setup for production use. Key variables:
- `DATABASE_URL`: Database connection string
- Email provider settings (see user_todo.md for options)
- Company information variables

### Database Setup
1. Development uses SQLite (`file:./dev.db`)
2. Production should use PostgreSQL
3. Schema changes require `npx prisma db push`
4. Initial data seeded via `prisma/seed.ts`

## Important Implementation Details

### Authentication System
Currently uses hardcoded user ID (`cme459qba0000h9lgwufwpk6y`) throughout the application. This is a placeholder for future authentication implementation.

### PDF Generation
- Server-side rendering using React-PDF
- Styled to match professional invoice standards  
- Includes company branding, line items, tax calculations
- Served directly via `/api/invoices/[id]/pdf` endpoint

### Email Templates
- Support variable substitution ({{clientName}}, {{total}}, etc.)
- Multiple pre-built templates available
- Demo mode logs emails instead of sending

### UI Patterns
- Consistent use of Shadcn/ui components
- Dark mode support via next-themes
- Responsive design with mobile-first approach
- Loading states and error handling throughout

### Filtering & Sorting
The invoices page includes sophisticated filtering:
- Multi-select client filtering using Popover + Checkbox
- Sorting by date, amount, and modification time
- URL parameter support for deep linking filtered views
- Real-time filter application without page refresh

## Development Workflow

When working with this codebase:

1. **Database Changes**: Always update the Prisma schema first, then run `npx prisma db push`
2. **New Components**: Follow the existing Shadcn/ui patterns and TypeScript interfaces
3. **Form Validation**: Use React Hook Form with Zod schemas
4. **API Endpoints**: Follow RESTful patterns and include proper error handling
5. **Styling**: Use Tailwind classes with consistent spacing and color variables

## Testing & Debugging

- Use `npm run dev` for development with hot reload
- Database can be inspected via `npx prisma studio`
- Email functionality can be tested in demo mode (check console logs)
- PDF generation can be tested via direct API calls to `/api/invoices/[id]/pdf`

## Production Considerations

Before deployment:
1. Configure production database (PostgreSQL recommended)
2. Set up email service provider
3. Update company information in environment variables
4. Test PDF generation with production data
5. Verify all environment variables are properly set

See `user_todo.md` for detailed production setup instructions.