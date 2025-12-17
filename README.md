# Eshaan Logistics Backend

Automated quote management system with Excel export and email delivery.

## 📋 Features

- ✅ **Quote Form API**: Submit quote requests from Next.js frontend
- ✅ **Supabase Integration**: Store all quotes in database
- ✅ **Automated Excel Export**: Generate professional Excel reports
- ✅ **Scheduled Email Delivery**: Auto-send reports daily/weekly/monthly
- ✅ **Manual Export**: Trigger exports on-demand for testing

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In your Supabase project, go to **SQL Editor** and run:

```sql
-- Create quotes table
CREATE TABLE quotes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  service_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

-- Create policy to allow inserts from API
CREATE POLICY "Allow public insert" ON quotes
  FOR INSERT
  WITH CHECK (true);

-- Create policy to allow service role to read all
CREATE POLICY "Allow service role to read all" ON quotes
  FOR SELECT
  USING (true);
```

3. Copy your **Project URL** and **anon public** key from Settings > API

### 3. Setup Gmail App Password

For sending emails via Gmail:

1. Go to your Google Account settings
2. Enable **2-Step Verification**
3. Go to **App Passwords** ([myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords))
4. Generate a new app password for "Mail"
5. Copy the 16-character password

### 4. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your details:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key

# Email
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
RECIPIENT_EMAIL=client-email@example.com

# Server
PORT=3001
NODE_ENV=development

# Schedule (Cron syntax)
EXPORT_SCHEDULE=0 9 * * *  # Daily at 9 AM
TZ=Asia/Kolkata
```

### 5. Run the Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

## 📅 Cron Schedule Examples

Edit `EXPORT_SCHEDULE` in `.env`:

```bash
# Daily at 9 AM
0 9 * * *

# Every Monday at 9 AM
0 9 * * 1

# First day of every month at 9 AM
0 9 1 * *

# Every 6 hours
0 */6 * * *

# Twice daily (9 AM and 6 PM)
0 9,18 * * *
```

[Learn more about cron syntax](https://crontab.guru/)

## 🔌 API Endpoints

### Submit Quote
```bash
POST /api/quotes/submit
Content-Type: application/json

{
  "name": "John Doe",
  "mobile_number": "9876543210",
  "service_type": "Domestic Long-Haul"
}
```

### Get All Quotes
```bash
GET /api/quotes/all
```

### Trigger Export Manually
```bash
POST /api/quotes/export-now
```

### Health Check
```bash
GET /health
```

## 🎨 Frontend Integration (Next.js)

```typescript
// app/api/submit-quote/route.ts
export async function POST(req: Request) {
  const body = await req.json();
  
  const response = await fetch('http://localhost:3001/api/quotes/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  
  return Response.json(await response.json());
}
```

## 📧 Excel Report Format

Generated Excel files include:
- **Date**: When the quote was submitted (IST timezone)
- **Name**: Customer name
- **Mobile Number**: Contact number
- **Service Type**: Selected logistics service

Features:
- ✅ Professional formatting with company colors
- ✅ Alternating row colors for readability
- ✅ Auto-sized columns
- ✅ Branded header with red background

## 🚢 Deployment

### Option 1: Railway.app (Recommended)

1. Install Railway CLI:
```bash
npm i -g @railway/cli
```

2. Login and deploy:
```bash
railway login
railway init
railway up
```

3. Add environment variables in Railway dashboard

### Option 2: Render.com

1. Connect your GitHub repository
2. Create a new Web Service
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables

### Option 3: VPS (DigitalOcean, AWS, etc.)

1. Install Node.js 18+
2. Clone repository
3. Install PM2: `npm install -g pm2`
4. Start: `pm2 start src/index.js --name eshaan-backend`
5. Setup PM2 to restart on reboot: `pm2 startup`

## 🧪 Testing

### Test Email Configuration
```bash
# Start server and check console for email test
npm run dev
```

### Manually Trigger Export
```bash
curl -X POST http://localhost:3001/api/quotes/export-now
```

### Submit Test Quote
```bash
curl -X POST http://localhost:3001/api/quotes/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "mobile_number": "9876543210",
    "service_type": "Domestic Long-Haul"
  }'
```

## 🔧 Troubleshooting

### Email not sending?
- Verify Gmail App Password is correct (16 characters, no spaces)
- Check if 2-Step Verification is enabled
- Try with a different email service

### Cron job not running?
- Check `EXPORT_SCHEDULE` syntax at [crontab.guru](https://crontab.guru/)
- Verify timezone in `.env` matches your region
- Check console logs for cron registration

### Supabase connection failed?
- Verify `SUPABASE_URL` and `SUPABASE_KEY` are correct
- Check if RLS policies allow your operations
- Test connection in Supabase dashboard

## 📝 Notes

- **Timezone**: Default is `Asia/Kolkata` (IST). Change in `.env` if needed
- **Security**: Never commit `.env` file to Git
- **Production**: Update CORS origin in `src/index.js` for production domain

## 🤝 Support

For issues or questions, contact the development team.

---

**Built with ❤️ for Eshaan Logistics**