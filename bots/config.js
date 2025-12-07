import 'dotenv/config'

export const {
  TELEGRAM_BOT_TOKEN,
  TELEGRAM_ADMIN_BOT_TOKEN,
  TELEGRAM_CHANNEL_ID,
  ADMIN_CHAT_ID,
  MONGODB_URI,
  DB_DATABASE = 'ask_anything',
  TELEGRAM_CHANNEL_NUMERIC_ID,
} = process.env

export const contexts = ['Religion', 'Love', 'Music', 'Life', 'Career', 'Health', 'Other']

if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_ADMIN_BOT_TOKEN || !ADMIN_CHAT_ID || !MONGODB_URI) {
  console.error('Missing required env vars: TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_BOT_TOKEN, ADMIN_CHAT_ID, MONGODB_URI')
  process.exit(1)
}