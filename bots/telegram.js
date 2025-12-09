import 'dotenv/config'
import express from 'express'
import TelegramBot from 'node-telegram-bot-api'
import { initDb, closeDb, client, resolveChannelTarget } from './database.js'
import { setupMainBotHandlers, setupAdminBotHandlers } from './handlers.js'
import { TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID } from './config.js'

if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_ADMIN_BOT_TOKEN || !ADMIN_CHAT_ID) {
  console.error('Missing required env vars: TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID')
  process.exit(1)
}

const isWebhook = !!process.env.WEBHOOK_URL

const mainBot = new TelegramBot(TELEGRAM_BOT_TOKEN)
const adminBot = new TelegramBot(TELEGRAM_ADMIN_BOT_TOKEN)

setupMainBotHandlers(mainBot, adminBot)
setupAdminBotHandlers(adminBot, mainBot)

if (isWebhook) {
  const app = express()
  app.use(express.json())

  app.post('/webhook', (req, res) => {
    mainBot.processUpdate(req.body)
    res.sendStatus(200)
  })

  // Add health check endpoint for Leapcell
  app.get('/kaithheathcheck', (req, res) => {
    res.status(200).send('OK')
  })

  const port = process.env.PORT || 8080
  app.listen(port, async () => {
    console.log(`Server running on port ${port}`)
    try {
      await mainBot.setWebHook(`${process.env.WEBHOOK_URL}/webhook`)
      console.log('Webhook set to:', `${process.env.WEBHOOK_URL}/webhook`)
    } catch (error) {
      console.error('Failed to set webhook:', error)
    }
  })
} else {
  // Polling for local development
  mainBot.startPolling()
  adminBot.startPolling()
}

initDb().then(() => resolveChannelTarget(mainBot)).catch((e) => {
  console.error('DB init failed:', e.message)
  process.exit(1)
})

process.on('SIGINT', async () => {
  try { await client.close() } catch {}
  process.exit(0)
})
