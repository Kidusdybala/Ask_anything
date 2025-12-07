import { MongoClient, ObjectId } from 'mongodb'
import { MONGODB_URI, DB_DATABASE, TELEGRAM_CHANNEL_ID, TELEGRAM_CHANNEL_NUMERIC_ID } from './config.js'

export const client = new MongoClient(MONGODB_URI)
export let questions
export let comments
export let channelTarget = TELEGRAM_CHANNEL_ID

export async function initDb() {
  await client.connect()
  const db = client.db(DB_DATABASE)
  questions = db.collection('questions')
  comments = db.collection('comments')
  console.log('Connected to MongoDB and ready')
}

export async function resolveChannelTarget(mainBot) {
  try {
    if (TELEGRAM_CHANNEL_NUMERIC_ID) {
      channelTarget = Number(TELEGRAM_CHANNEL_NUMERIC_ID)
      console.log('Using numeric channel id from env:', channelTarget)
      return
    }
    const chat = await mainBot.getChat(TELEGRAM_CHANNEL_ID)
    if (chat && chat.id) {
      channelTarget = chat.id
      console.log('Resolved channel id:', channelTarget)
    }
  } catch (e) {
    console.error('Failed to resolve channel id. Ensure the bot is added as admin to the channel. Error:', e.message)
  }
}

export async function closeDb() {
  try { await client.close() } catch {}
}