import 'dotenv/config'
import TelegramBot from 'node-telegram-bot-api'
import { initDb, closeDb, client, resolveChannelTarget } from '../bots/database.js'
import { setupMainBotHandlers, setupAdminBotHandlers } from '../bots/handlers.js'
import { TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID } from '../bots/config.js'

let dbInitialized = false

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    // Initialize DB if not done
    if (!dbInitialized) {
      await initDb()
      dbInitialized = true
    }

    // Create bots
    const mainBot = new TelegramBot(TELEGRAM_BOT_TOKEN)
    const adminBot = new TelegramBot(TELEGRAM_ADMIN_BOT_TOKEN)

    // Setup handlers
    setupMainBotHandlers(mainBot, adminBot)
    setupAdminBotHandlers(adminBot, mainBot)

    // Resolve channel if needed
    await resolveChannelTarget(mainBot)

    // Process the update
    const update = req.body
    await mainBot.processUpdate(update)

    res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}