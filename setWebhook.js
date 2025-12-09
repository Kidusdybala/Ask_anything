import 'dotenv/config'
import TelegramBot from 'node-telegram-bot-api'
import { TELEGRAM_BOT_TOKEN } from './bots/config.js'

if (!TELEGRAM_BOT_TOKEN) {
  console.error('TELEGRAM_BOT_TOKEN is required')
  process.exit(1)
}

if (!process.env.WEBHOOK_URL) {
  console.error('WEBHOOK_URL environment variable is required')
  process.exit(1)
}

const bot = new TelegramBot(TELEGRAM_BOT_TOKEN)

async function setWebhook() {
  try {
    const webhookUrl = `${process.env.WEBHOOK_URL}/webhook`
    console.log('Setting webhook to:', webhookUrl)

    const result = await bot.setWebHook(webhookUrl)
    console.log('Webhook set successfully:', result)

    // Get current webhook info
    const webhookInfo = await bot.getWebHookInfo()
    console.log('Current webhook info:', webhookInfo)
  } catch (error) {
    console.error('Failed to set webhook:', error.message)
    process.exit(1)
  }
}

setWebhook()