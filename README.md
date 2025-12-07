# Ask Anything Bot

A Telegram bot that allows users to submit questions (text or images) for approval, and admins can approve/reject them to post in a channel.

## Features

- Users can send questions as text or photos via Telegram bot
- Admin approval system with inline buttons
- Automatic posting to Telegram channel upon approval
- MongoDB for data storage

## Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env` and configure your environment variables:
   - `TELEGRAM_BOT_TOKEN`: Your main bot token
   - `TELEGRAM_ADMIN_BOT_TOKEN`: Your admin bot token
   - `ADMIN_CHAT_ID`: Chat ID for admin notifications
   - `TELEGRAM_CHANNEL_ID`: Channel username or ID
   - `MONGODB_URI`: MongoDB connection string
   - `DB_DATABASE`: Database name
4. Run the bot: `npm run bots:node`

## License

MIT
