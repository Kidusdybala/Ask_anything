import 'dotenv/config'
import TelegramBot from 'node-telegram-bot-api'
import { TELEGRAM_BOT_TOKEN } from './bots/config.js'

const bot = new TelegramBot(TELEGRAM_BOT_TOKEN)

const webhookUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/api/webhook` : 'http://localhost:3000/api/webhook'

bot.setWebhook(webhookUrl)
  .then(() => console.log('Webhook set to:', webhookUrl))
  .catch(err => console.error('Failed to set webhook:', err))