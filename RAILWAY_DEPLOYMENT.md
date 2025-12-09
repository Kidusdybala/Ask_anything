# Railway Deployment Guide

Your Telegram bot is now ready for Railway deployment! Follow these steps:

## 🚀 Deployment Steps

### 1. Create Railway Account
- Go to [railway.app](https://railway.app)
- Sign up with GitHub (recommended for easy deployment)

### 2. Create New Project
- Click "New Project"
- Select "Deploy from GitHub repo"
- Connect your repository

### 3. Automatic Configuration
Railway will automatically:
- Detect Node.js project
- Run `npm install`
- Use `npm start` to run your bot
- Generate a public URL (e.g., `your-project.up.railway.app`)

### 4. Set Environment Variables
In your Railway project dashboard, go to "Variables" and add:

```
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_ADMIN_BOT_TOKEN=your_admin_bot_token_here
ADMIN_CHAT_ID=your_admin_chat_id
MONGODB_URI=your_mongodb_atlas_uri
TELEGRAM_CHANNEL_ID=@your_channel_username
DB_DATABASE=ask_anything
```

**Important**: Railway automatically provides `WEBHOOK_URL` as your app's URL.

### 5. Deploy
- Click "Deploy" - Railway will build and deploy automatically
- Your bot will be live at the generated Railway URL

## 🔧 Post-Deployment Setup

### Set Webhook (Optional)
After deployment, you can manually set the webhook using:

```bash
npm run set-webhook
```

This runs the `setWebhook.js` script which sets the webhook to `YOUR_RAILWAY_URL/webhook`.

### Verify Deployment
- Check Railway logs to ensure the bot started successfully
- Test your bot by sending `/start` in Telegram
- Check that webhook is properly configured

## 📊 Monitoring

- View logs in Railway dashboard
- Monitor resource usage
- Scale up if needed (free tier: 512MB RAM, 1GB disk)

## 🛠 Troubleshooting

### Common Issues:
1. **Bot not responding**: Check if webhook URL is correct
2. **Database connection failed**: Verify MongoDB Atlas allows Railway IPs
3. **Environment variables missing**: Double-check all required vars are set

### Useful Commands:
- `railway logs` - View application logs
- `railway variables` - Manage environment variables
- `railway restart` - Restart the service

## 💡 Railway Features for Your Bot

- **Always-on**: Your bot stays running 24/7
- **Auto-scaling**: Handles traffic spikes
- **Free tier**: Perfect for development and small bots
- **Database integration**: Can add PostgreSQL if needed
- **Custom domains**: Add your own domain later

Your bot is production-ready! 🎉