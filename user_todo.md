# NoMoney - User Setup & Configuration Guide

## 🔧 **Required Configuration for Production**

### 📧 **Email Service Setup**

**Current Status:** Demo mode (emails logged to console)

To enable real email sending, choose one of these options:

#### Option 1: Gmail SMTP (Easiest)
```env
# Add to .env.local
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=your-app-password
```

**Steps:**
1. Enable 2FA on your Gmail account
2. Generate an App Password: https://support.google.com/accounts/answer/185833
3. Use the App Password (not your regular password)

#### Option 2: SendGrid (Recommended for production)
```env
# Add to .env.local
SENDGRID_API_KEY=your-sendgrid-api-key
```

**Steps:**
1. Create SendGrid account: https://sendgrid.com
2. Generate API key in Settings → API Keys
3. Verify your domain for better deliverability

#### Option 3: Resend (Modern choice)
```env
# Add to .env.local
RESEND_API_KEY=your-resend-api-key
```

**Steps:**
1. Create Resend account: https://resend.com
2. Generate API key
3. Add and verify your sending domain

#### Option 4: Custom SMTP
```env
# Add to .env.local
EMAIL_HOST=your-smtp-host
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=your-password
```

### 🗄️ **Database Configuration**

**Current Status:** SQLite (development)

#### For Production: PostgreSQL
```env
# Add to .env.local
DATABASE_URL="postgresql://username:password@host:5432/database_name"
```

**Recommended Providers:**
- **Vercel Postgres:** Integrated with Vercel deployment
- **Railway:** Free tier available
- **PlanetScale:** MySQL alternative
- **Supabase:** Includes additional features

### 🔐 **Environment Variables Setup**

Create `.env.local` file in your project root:

```env
# Database
DATABASE_URL="file:./dev.db"  # SQLite for development
# DATABASE_URL="postgresql://..." # PostgreSQL for production

# Email Service (choose one)
# Gmail SMTP
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# SendGrid
# SENDGRID_API_KEY=your-sendgrid-api-key

# Resend
# RESEND_API_KEY=your-resend-api-key

# Company Information
COMPANY_NAME="Your Company Name"
COMPANY_EMAIL="your-company@domain.com"
COMPANY_PHONE="+1 (555) 123-4567"
COMPANY_ADDRESS="123 Business Street\nYour City, ST 12345"

# Application Settings
DEFAULT_TAX_RATE=0.10
DEFAULT_CURRENCY=USD
INVOICE_NUMBER_PREFIX=INV
```

### 🚀 **Deployment Setup**

#### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

#### Alternative Platforms
- **Netlify:** Similar to Vercel
- **Railway:** Includes database hosting
- **DigitalOcean App Platform**
- **AWS Amplify**

## ✅ **Post-Deployment Checklist**

### Essential Tasks:
- [ ] Configure email service and test sending
- [ ] Setup production database
- [ ] Update company information in settings
- [ ] Test PDF generation
- [ ] Verify all forms work correctly
- [ ] Test responsive design on mobile
- [ ] Setup domain and SSL certificate
- [ ] Create initial client and invoice templates

### Security Tasks:
- [ ] Review environment variables
- [ ] Enable HTTPS redirect
- [ ] Setup proper error handling
- [ ] Configure CORS if needed
- [ ] Review database permissions

### Optional Enhancements:
- [ ] Setup analytics (Google Analytics, etc.)
- [ ] Configure monitoring (Sentry, LogRocket)
- [ ] Setup automated backups
- [ ] Add custom domain email (admin@yourdomain.com)
- [ ] Create additional email templates
- [ ] Customize invoice branding/logo

## 🆘 **Common Issues & Solutions**

### Email Not Sending
1. Check environment variables are set correctly
2. Verify SMTP credentials
3. Check spam folder
4. Enable "Less secure apps" for Gmail (not recommended for production)

### Database Connection Issues
1. Verify DATABASE_URL format
2. Check network connectivity
3. Ensure database exists and is accessible
4. Run `npx prisma generate` and `npx prisma db push`

### PDF Generation Issues
1. Ensure all invoice data is complete
2. Check for special characters in client/invoice data
3. Verify React-PDF dependencies are installed

## 📞 **Support**

If you encounter issues:
1. Check the browser console for errors
2. Review server logs
3. Verify all environment variables are set
4. Test with sample data first

---

**🎉 Once configured, NoMoney will be a fully functional invoice generator ready for business use!**