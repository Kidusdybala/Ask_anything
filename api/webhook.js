import 'dotenv/config'
import TelegramBot from 'node-telegram-bot-api'
import { initDb, closeDb, client, resolveChannelTarget } from '../bots/database.js'
import { setupMainBotHandlers, setupAdminBotHandlers } from '../bots/handlers.js'
import { TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID } from '../bots/config.js'

let dbInitialized = false

export default async function handler(req, res) {
  console.log('Webhook request received:', req.method, req.url)
  if (req.method !== 'POST') {
    console.log('Method not allowed:', req.method)
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    console.log('Processing webhook update:', JSON.stringify(req.body, null, 2))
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
    console.log('Processing update with mainBot')
    await mainBot.processUpdate(update)
    console.log('Update processed successfully')

    res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}