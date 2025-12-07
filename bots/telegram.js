import 'dotenv/config'
import TelegramBot from 'node-telegram-bot-api'
import { initDb, closeDb, client, resolveChannelTarget } from './database.js'
import { setupMainBotHandlers, setupAdminBotHandlers } from './handlers.js'
import { TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID } from './config.js'

if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_ADMIN_BOT_TOKEN || !ADMIN_CHAT_ID) {
  console.error('Missing required env vars: TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID')
  process.exit(1)
}
const mainBot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true })
const adminBot = new TelegramBot(TELEGRAM_ADMIN_BOT_TOKEN, { polling: true })

setupMainBotHandlers(mainBot, adminBot)
setupAdminBotHandlers(adminBot, mainBot)

initDb().then(() => resolveChannelTarget(mainBot)).catch((e) => {
  console.error('DB init failed:', e.message)
  process.exit(1)
})

process.on('SIGINT', async () => {
  try { await client.close() } catch {}
  process.exit(0)
})
