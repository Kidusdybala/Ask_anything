# Leapcell Deployment Guide

Your bot is now configured for Leapcell deployment! Here are the fixes applied and deployment steps:

## 🔧 Fixes Applied

### ✅ **Webhook Mode Enabled**
- Added `WEBHOOK_URL` environment variable
- Bot now runs as web server instead of polling

### ✅ **Correct Port Configuration**
- Changed default port from 3000 to 8080 (Leapcell requirement)
- Added health check endpoint `/kaithheathcheck`

### ✅ **Environment Variables**
- Added `WEBHOOK_URL` placeholder
- Fixed `ADMIN_CHAT_ID` spacing issue

## 🚀 Deployment Steps

### 1. Update Environment Variables in Leapcell
In your Leapcell dashboard, set these environment variables:

```
DB_DATABASE=ask_anything
MONGODB_URI=mongodb+srv://Kidus:sy75bg03zmgoHh7P@cluster0.cwkhv7q.mongodb.net/ask_anything
ADMIN_CHAT_ID=1890482340
TELEGRAM_BOT_TOKEN=8317016292:AAE7SA0HxIGrtzuTL59wsFRBDSVQ38pDRls
TELEGRAM_ADMIN_BOT_TOKEN=8502200785:AAGXk7I_X6VKy3bNed3AjRpQT-Ov42nF5GU
TELEGRAM_CHANNEL_ID=@askanything134
WEBHOOK_URL=https://skanything-buddykk7781-xxemn3zd.leapcell.dev
```

**Replace `WEBHOOK_URL` with your actual Leapcell app URL!**

### 2. ⚠️ CRITICAL: Fix Channel Permissions
**This is causing the "chat not found" error in your logs!**

Your bot needs admin permissions in the channel to post approved questions:

1. Open Telegram and go to your channel `@askanything134`
2. Tap the channel name → "Manage Channel" → "Administrators"
3. Add your **main bot** (the one with token `8317016292:AAE...`) as an administrator
4. Grant these permissions:
   - ✅ Post messages
   - ✅ Edit messages
   - ✅ Delete messages
   - ✅ Add administrators (optional)

**Without this, the bot cannot post to your channel!**

### 3. Redeploy
Push these code changes to your repository and redeploy on Leapcell.

## 🔍 Troubleshooting

### Health Check Issues
- ✅ Fixed: Added `/kaithheathcheck` endpoint
- ✅ Fixed: Port now defaults to 8080

### Multiple Instances (409 Conflict)
- This happens when Leapcell restarts the service
- Should resolve with proper webhook setup
- Only one instance will run once webhooks are working

### Webhook Setup
- Run `npm run set-webhook` locally to test webhook setting
- Make sure `WEBHOOK_URL` is your Leapcell domain

## 📊 Expected Behavior After Fix

Once deployed correctly, you should see:
```
Server running on port 8080
Connected to MongoDB and ready
Webhook set to: https://skanything-buddykk7781-xxemn3zd.leapcell.dev/webhook
```

No more polling errors or health check failures!

## 🎯 Next Steps

1. Update `WEBHOOK_URL` in Leapcell environment variables
2. Add bot as channel admin in Telegram
3. Redeploy and test
4. Your bot should work perfectly! 🚀