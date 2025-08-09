# NoMoney - Invoice Generator

> **🚀 Built entirely with Claude Code with zero human intervention** - This complete invoice management system was created using Anthropic's Claude Code assistant, showcasing the power of AI-driven development.

A modern, professional invoice generator built with Next.js 15, TypeScript, and Prisma. NoMoney provides a complete business invoicing solution with client management, invoice creation, PDF generation, and email functionality.

## ✨ Features

- **Invoice Management**: Create, edit, and track invoices with automatic numbering (INV-001, INV-002, etc.)
- **Client Management**: Organize and manage your business clients with detailed profiles
- **PDF Generation**: Professional PDF invoices with customizable branding
- **Email Integration**: Send invoices directly to clients with customizable templates
- **Dashboard Analytics**: Overview of invoice statistics and business metrics
- **Multi-status Tracking**: DRAFT → SENT → PAID/OVERDUE → CANCELLED workflow
- **Template System**: Customizable email templates with variable substitution
- **Dark Mode Support**: Beautiful UI that adapts to your preferred theme
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Advanced Filtering**: Multi-select client filtering and sorting options

## 🛠️ Technology Stack

- **Frontend**: Next.js 15 with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS with Shadcn/ui components
- **Database**: Prisma ORM with SQLite (development) / PostgreSQL (production)
- **PDF Generation**: React-PDF (@react-pdf/renderer)
- **Email**: Nodemailer with multiple provider support
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives with custom styling

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/nomoney.git
cd nomoney
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📝 Available Scripts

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

## 🗄️ Database Schema

The application uses a multi-tenant design with the following core entities:

- **User**: Business owner/admin
- **Client**: Business customers with contact information
- **Invoice**: Bills with line items and status tracking
- **InvoiceItem**: Individual line items on invoices
- **EmailTemplate**: Customizable email templates for invoice sending

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="file:./dev.db"

# Email Configuration (choose one)
# Gmail SMTP
GMAIL_USER="your-email@gmail.com"
GMAIL_PASS="your-app-password"

# SendGrid
SENDGRID_API_KEY="your-sendgrid-api-key"

# Resend
RESEND_API_KEY="your-resend-api-key"

# Custom SMTP
SMTP_HOST="your-smtp-host"
SMTP_PORT=587
SMTP_USER="your-smtp-user"
SMTP_PASS="your-smtp-password"

# Company Information
COMPANY_NAME="Your Company Name"
COMPANY_EMAIL="your-company@example.com"
COMPANY_ADDRESS="Your Company Address"
```

### Production Setup

For production deployment:

1. **Database**: Configure PostgreSQL connection
2. **Email Service**: Set up one of the supported email providers
3. **Environment**: Update all environment variables
4. **Build**: Run `npm run build` to create production build

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (dashboard)/        # Dashboard routes
│   ├── api/               # API endpoints
│   └── dashboard/         # Dashboard pages
├── components/            # React components
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   └── ui/               # UI components (Shadcn/ui)
├── lib/                  # Utility functions
└── types/                # TypeScript type definitions
```

## 🎯 Key Features

### Invoice Management
- Automatic invoice numbering
- Line item management with calculations
- Status tracking and updates
- PDF generation with professional styling
- Email sending with template support

### Client Management
- Client profiles with contact information
- Invoice history tracking
- Advanced filtering and search
- Client-specific statistics

### Dashboard
- Business metrics overview
- Recent activity tracking
- Quick action buttons
- Responsive card layout

### Email System
- Multiple email provider support
- Template-based system with variables
- Demo mode for testing
- Professional email styling

## 🔒 Security Features

- Input validation with Zod schemas
- SQL injection prevention via Prisma
- Secure email handling
- Environment variable protection

## 🤝 Contributing

This project was built entirely with Claude Code, but contributions are welcome! Please feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide React](https://lucide.dev/)
- **Entirely created using [Claude Code](https://claude.ai/code) - AI-powered development**

## 📞 Support

For support and questions, please open an issue in the GitHub repository.

---

*Created with ❤️ and Claude Code*