# Deployment Guide - Eshaan Logistics Backend

## 🎯 Best Deployment Options

### Option 1: Railway.app (⭐ Recommended for Beginners)

**Why Railway?**
- ✅ Free tier available
- ✅ Automatic deployments from Git
- ✅ Built-in environment variable management
- ✅ 24/7 uptime (keeps cron jobs running)
- ✅ Easy domain setup

**Steps:**

1. **Install Railway CLI**
```bash
npm i -g @railway/cli
```

2. **Initialize Project**
```bash
cd backend
railway login
railway init
```

3. **Deploy**
```bash
railway up
```

4. **Set Environment Variables**
   - Go to Railway dashboard
   - Click on your project
   - Go to "Variables" tab
   - Add all variables from `.env`

5. **Get Your URL**
   - Railway will provide a URL like: `your-app.up.railway.app`
   - Update CORS settings in `src/index.js`

**Cost:** Free tier includes $5 credit/month (enough for small apps)

---

### Option 2: Render.com (Free, but goes to sleep)

**Why Render?**
- ✅ Completely free
- ✅ Easy GitHub integration
- ⚠️ Sleeps after 15 minutes of inactivity (wakes up on request)

**Steps:**

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-repo-url
git push -u origin main
```

2. **Create Web Service on Render**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `backend` directory if in monorepo

3. **Configure**
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node

4. **Add Environment Variables**
   - In Render dashboard, go to "Environment"
   - Add all variables from `.env`

**Note:** Cron jobs work, but service sleeps when inactive. For 24/7 cron, upgrade to paid plan ($7/month)

---

### Option 3: Vercel (Serverless - Different Approach)

**Why Vercel?**
- ✅ Great for Next.js projects
- ✅ Free tier
- ⚠️ Requires converting cron to Vercel Cron Jobs

**Steps:**

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Create `vercel.json`**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/index.js"
    }
  ],
  "crons": [
    {
      "path": "/api/quotes/export-now",
      "schedule": "0 9 * * *"
    }
  ]
}
```

3. **Deploy**
```bash
vercel
```

4. **Set Environment Variables**
```bash
vercel env add SUPABASE_URL
vercel env add SUPABASE_KEY
# ... add all other variables
```

---

### Option 4: VPS (DigitalOcean, AWS, etc.)

**Why VPS?**
- ✅ Full control
- ✅ Reliable 24/7 uptime
- ✅ Good for production
- ⚠️ Requires more technical knowledge

**Steps:**

1. **Create VPS** (Ubuntu 22.04 recommended)

2. **SSH into server**
```bash
ssh root@your-server-ip
```

3. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

4. **Install PM2**
```bash
npm install -g pm2
```

5. **Clone & Setup**
```bash
git clone your-repo-url
cd backend
npm install
```

6. **Create `.env` file**
```bash
nano .env
# Paste your environment variables
```

7. **Start with PM2**
```bash
pm2 start src/index.js --name eshaan-backend
pm2 startup  # Enable auto-restart on server reboot
pm2 save
```

8. **Setup Nginx (Optional - for custom domain)**
```bash
sudo apt install nginx
sudo nano /etc/nginx/sites-available/eshaan
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/eshaan /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🔐 Environment Variables Checklist

Before deploying, ensure you have:

- [x] `SUPABASE_URL`
- [x] `SUPABASE_KEY`
- [x] `EMAIL_USER`
- [x] `EMAIL_PASS`
- [x] `RECIPIENT_EMAIL`
- [x] `PORT` (usually 3001)
- [x] `NODE_ENV` (production)
- [x] `EXPORT_SCHEDULE`
- [x] `TZ`

---

## 🧪 Post-Deployment Testing

1. **Test Health Endpoint**
```bash
curl https://your-app-url/health
```

2. **Test Quote Submission**
```bash
curl -X POST https://your-app-url/api/quotes/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test",
    "mobile_number": "9876543210",
    "service_type": "Test Service"
  }'
```

3. **Manually Trigger Export**
```bash
curl -X POST https://your-app-url/api/quotes/export-now
```

4. **Check Email**
   - Wait for email to arrive
   - Verify Excel attachment opens correctly

---

## 🚀 Frontend Connection

Update your Next.js frontend to use the deployed URL:

```typescript
// .env.local in Next.js project
NEXT_PUBLIC_API_URL=https://your-app-url
```

```typescript
// In your form submission
const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/quotes/submit`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
});
```

---

## 📊 Monitoring

### Railway
- View logs in dashboard
- Set up alerts for crashes

### Render
- Check logs in dashboard
- Monitor wake/sleep times

### VPS with PM2
```bash
pm2 logs eshaan-backend  # View logs
pm2 status                # Check status
pm2 restart eshaan-backend  # Restart if needed
```

---

## 🔄 Updating After Deployment

### Railway/Render (Auto-deploy)
```bash
git add .
git commit -m "Update"
git push
# Automatically deploys!
```

### VPS
```bash
ssh root@your-server-ip
cd backend
git pull
npm install
pm2 restart eshaan-backend
```

---

## ⚠️ Important Security Notes

1. **Never commit `.env` file**
2. **Use HTTPS in production** (Railway/Render provide this automatically)
3. **Update CORS origins** in `src/index.js` to your frontend domain
4. **Keep dependencies updated**: `npm audit fix`

---

## 💡 Recommendation

**For this project, I recommend Railway.app:**
- Easy setup
- Free tier sufficient
- Cron jobs work 24/7
- No sleep issues
- Perfect for production-ready apps

**Quick Deploy to Railway:**
```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

Then add environment variables in dashboard, and you're live! 🎉