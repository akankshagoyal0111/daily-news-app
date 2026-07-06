# Daily News App - Backend Setup Guide

## Overview
This is a fully functional backend for your Daily News App that:
- Fetches real news from NewsAPI
- Sends personalized daily digests to your email via SendGrid
- Stores subscriptions in Supabase
- Runs on Vercel (free tier)
- Sends daily digest at **8 AM India Time (2:30 AM UTC)**

## Prerequisites
Before deploying, you'll need accounts for:

1. **NewsAPI** (free tier: 100 requests/day)
   - Sign up: https://newsapi.org
   - Get your API key from dashboard

2. **SendGrid** (free tier: 100 emails/day)
   - Sign up: https://sendgrid.com
   - Create an API key: Settings > API Keys > Create API Key
   - Verify sender email (for testing: your own email)

3. **Supabase** (free tier: sufficient for this use case)
   - Sign up: https://supabase.com
   - Create new project
   - Note your Project URL and Anon Key

4. **Vercel** (free tier)
   - Sign up: https://vercel.com (use GitHub account)

## Step-by-Step Setup

### 1. Create Supabase Database
1. Go to https://supabase.com and create a new project
2. Wait for project to be ready
3. Go to **SQL Editor** (left sidebar)
4. Copy-paste the entire content of `schema.sql`
5. Click "Run" to create tables
6. Go to **Settings > API** and copy:
   - `Project URL`
   - `Anon Key` (public)

### 2. Get API Keys

**NewsAPI:**
1. Visit https://newsapi.org/account
2. Copy your API key

**SendGrid:**
1. Visit https://app.sendgrid.com/settings/api_keys
2. Click "Create API Key"
3. Give it name: "Daily News App"
4. Copy the API key
5. Go to **Settings > Sender Authentication** and verify your email (akanksha.goyal0111@gmail.com)

**Generate Cron Secret:**
- Open terminal and run: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- Copy the output

### 3. Create Environment Variables

1. Create a `.env.local` file in your project root:
```
NEWSAPI_KEY=your_newsapi_key_here
SENDGRID_API_KEY=your_sendgrid_api_key_here
SENDGRID_FROM_EMAIL=akanksha.goyal0111@gmail.com
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
ADMIN_EMAIL=akanksha.goyal0111@gmail.com
CRON_SECRET=your_random_secret_key_here
APP_URL=https://your-vercel-app.vercel.app
NODE_ENV=production
```

### 4. Deploy to Vercel

1. Push all files to GitHub
2. Go to https://vercel.com/new
3. Import your GitHub repository
4. In **Environment Variables**, add all variables from `.env.local`
5. Click "Deploy"
6. Wait for deployment to complete
7. Copy your Vercel app URL (e.g., `https://daily-news-app.vercel.app`)

### 5. Configure Cron Job

After deployment, update `APP_URL` in Vercel:
1. Go to your Vercel project settings
2. Add/update env var: `APP_URL=https://your-vercel-app.vercel.app`
3. Redeploy

The cron job in `vercel.json` will automatically trigger `/api/send-digest` daily at **2:30 AM UTC (8 AM India Time)**.

## Testing

### Test Email Send (Manual)
```bash
curl "https://your-vercel-app.vercel.app/api/send-digest?secret=YOUR_CRON_SECRET"
```

### Test Subscribe API
```bash
curl -X POST https://your-vercel-app.vercel.app/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "topics": ["Politics", "Sports", "International"]
  }'
```

## API Endpoints

### POST /api/subscribe
Subscribe to daily digest.

**Request:**
```json
{
  "email": "user@example.com",
  "topics": ["Politics", "Sports", "International"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription created successfully",
  "email": "user@example.com",
  "topics": ["Politics", "Sports", "International"]
}
```

### POST /api/update-preferences
Update subscription topics.

**Request:**
```json
{
  "email": "user@example.com",
  "topics": ["Politics", "General"]
}
```

### GET /api/send-digest?secret=CRON_SECRET
Trigger digest send (called automatically daily).

## Available Topics
- Politics
- Sports
- Geopolitical
- International
- General
- GCC

## Frontend Integration

The frontend DC will need to be updated to call these APIs:

```javascript
// Subscribe
fetch('https://your-app.vercel.app/api/subscribe', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, topics })
})

// Update preferences
fetch('https://your-app.vercel.app/api/update-preferences', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, topics })
})
```

## Troubleshooting

**No email received:**
1. Check Vercel function logs
2. Verify SendGrid API key and sender email
3. Check if admin email is in SendGrid verified senders
4. Check NEWSAPI_KEY is valid

**Cron not triggering:**
1. Verify `CRON_SECRET` is set in Vercel env
2. Check function logs in Vercel dashboard
3. Manually test with curl command above

**Database errors:**
1. Verify Supabase credentials
2. Ensure `schema.sql` has been run
3. Check Supabase project is active (not paused)

## File Structure
```
.
├── api/
│   ├── subscribe.js          # Handle subscriptions
│   ├── update-preferences.js  # Update topics
│   └── send-digest.js         # Send daily digest (cron triggered)
├── lib/
│   ├── newsapi.js             # NewsAPI helper
│   ├── sendgrid.js            # SendGrid helper
│   └── supabase.js            # Supabase helper
├── schema.sql                 # Database schema
├── vercel.json                # Vercel config + cron
├── package.json               # Dependencies
└── .env.example               # Environment template
```

## Next Steps

1. Complete setup following steps above
2. Update frontend DC to call the APIs
3. Test subscription flow
4. Monitor first digest send
5. Scale to other users (remove ADMIN_EMAIL hardcoding)

---

**Questions?** Check the API logs in Vercel dashboard or test manually with curl commands.
