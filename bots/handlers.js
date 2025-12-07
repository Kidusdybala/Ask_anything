import { ObjectId } from 'mongodb'
import { ADMIN_CHAT_ID } from './config.js'
import { questions, comments, channelTarget } from './database.js'
import { mainMenuKeyboard, contextKeyboard, approveRejectKeyboard, questionKeyboard } from './keyboards.js'

export const userStates = new Map()

export async function notifyAdmin(adminBot, question) {
  const textLines = [
    'New question submitted:',
    '',
    question.question_text || '(no text)',
  ]
  if (question.hashtags && question.hashtags.length > 0) {
    textLines.push('', 'Hashtags: ' + question.hashtags.map(h => `#${h}`).join(' '))
  }
  if (question.photo_file_id) {
    textLines.push('', '[Has image]')
  }

  const msg = textLines.join('\n')
  const reply_markup = { reply_markup: approveRejectKeyboard(String(question._id)) }
  try {
    await adminBot.sendMessage(Number(ADMIN_CHAT_ID), msg, reply_markup)
    console.log('Sent to admin')
  } catch (e) {
    console.error('Send to admin failed:', e.message)
  }
}

export async function sendToGroup(mainBot, question) {
  let text = question.question_text || ''
  if (question.hashtags && question.hashtags.length > 0) {
    const context = question.hashtags[0]
    text = `#${context}\n\n${text}`
  }
  try {
    const fresh = await questions.findOne({ _id: question._id })
    if (fresh && fresh.message_id) {
      return
    }
    let sentMessage
    if (question.photo_file_id) {
      sentMessage = await mainBot.sendPhoto(channelTarget, question.photo_file_id, { caption: text })
    } else {
      sentMessage = await mainBot.sendMessage(channelTarget, text)
    }
    await questions.updateOne({ _id: question._id }, { $set: { message_id: sentMessage.message_id } })
    
    const me = await mainBot.getMe()
    const reply_markup = { reply_markup: questionKeyboard(String(question._id), sentMessage.message_id, me.username) }
    await mainBot.editMessageReplyMarkup(reply_markup.reply_markup, { chat_id: channelTarget, message_id: sentMessage.message_id })
    console.log('Posted to group')
  } catch (e) {
    const detail = e && e.response && e.response.body ? ` body=${e.response.body}` : ''
    console.error('Post to group failed:', e.message, detail)
  }
}

export function setupMainBotHandlers(mainBot, adminBot) {
  mainBot.on('message', async (msg) => {
    const chatId = msg.chat.id
    try {
      if (String(chatId) === String(channelTarget) && msg.reply_to_message) {
        const repliedToId = msg.reply_to_message.message_id
        let question = await questions.findOne({ message_id: repliedToId })
        let parentComment = null
        if (!question) {
          parentComment = await comments.findOne({ message_id: repliedToId })
          if (parentComment) {
            question = await questions.findOne({ _id: parentComment.question_id })
          }
        }
        if (question) {
          const commentText = msg.text || msg.caption || ''
          if (commentText.trim()) {
            const commentDoc = {
              question_id: question._id,
              comment_text: commentText,
              parent_comment_id: parentComment ? parentComment._id : null,
              created_at: new Date(),
              user_id: null,
              username: null,
            }
            await comments.insertOne(commentDoc)
            console.log('Comment added')
          }
        }
        return
      }
      const userState = userStates.get(chatId)
      if (userState) {
        if (userState.action === 'awaiting_question') {
          const photo = Array.isArray(msg.photo) && msg.photo.length ? msg.photo[msg.photo.length - 1] : null
          const photo_file_id = photo ? photo.file_id : null
          const question_text = msg.caption || msg.text || ''

          if (!question_text.trim()) {
            await mainBot.sendMessage(chatId, 'Please send a valid question text.')
            return
          }
          const dup = await questions.findOne({
            question_text: question_text.trim(),
            status: 'pending',
            created_at: { $gt: new Date(Date.now() - 2 * 60 * 1000) },
          })
          if (dup) {
            userStates.delete(chatId)
            return
          }

          const doc = {
            question_text,
            hashtags: [userState.context],
            status: 'pending',
            created_at: new Date(),
          }
          if (photo_file_id) doc.photo_file_id = photo_file_id

          const res = await questions.insertOne(doc)
          const inserted = { ...doc, _id: res.insertedId }

          await mainBot.sendMessage(chatId, 'Your question has been submitted for approval. Thank you!')
          await notifyAdmin(adminBot, inserted)
          userStates.delete(chatId)
          return

      }
        if (userState.action === 'awaiting_comment') {
          const commentText = msg.text || msg.caption || ''
          if (!commentText.trim()) {
            await mainBot.sendMessage(chatId, 'Please send a valid comment text.')
            return
          }
          await comments.insertOne({
            question_id: new ObjectId(userState.questionId),
            comment_text: commentText,
            parent_comment_id: null,
            created_at: new Date(),
            user_id: null,
            username: null,
          })
          userStates.delete(chatId)
          await mainBot.sendMessage(chatId, 'Your comment has been added. Thank you!')
          return
        }
      }

      if (msg.text && msg.text.startsWith('/start')) {
        const parts = msg.text.split(' ')
        const payload = parts[1]
        if (payload && payload.startsWith('comment_')) {
          const qid = payload.slice('comment_'.length)
          const add = await questions.updateOne({ _id: new ObjectId(qid) }, { $addToSet: { comment_session_users: chatId } })
          if (add.modifiedCount === 1) {
            userStates.set(chatId, { action: 'awaiting_comment', questionId: qid })
            await mainBot.sendMessage(chatId, 'Write your comment for the selected post.')
          }
          return
        }
        if (payload && payload.startsWith('show_comments_')) {
          const qid = payload.slice('show_comments_'.length)
          const dbComments = await comments.find({ question_id: new ObjectId(qid) })
            .sort({ created_at: -1 })
            .toArray()

          if (dbComments.length === 0) {
            await mainBot.sendMessage(chatId, 'No comments yet.')
            return
          }

          let commentsText = ` Comments:\n\n`
          dbComments.forEach((comment, index) => {
            commentsText += `${index + 1}. ${comment.comment_text}\n\n`
          })

          await mainBot.sendMessage(chatId, commentsText)
          return
        }
        const reply_markup = { reply_markup: mainMenuKeyboard() }
        await mainBot.sendMessage(chatId, 'Welcome to Ask Anything Bot! Choose an option:', reply_markup)
        return
      }

      // If no state and not /start, perhaps remind to use buttons
      await mainBot.sendMessage(chatId, 'Please use the buttons or type /start to begin.')
    } catch (e) {
      console.error('Error handling user message:', e.message)
    }
  })

  mainBot.on('callback_query', async (cq) => {
    try {
      const chatId = cq.message.chat.id
      const data = cq.data

      if (data === 'ask_question') {
        const reply_markup = { reply_markup: contextKeyboard() }
        await mainBot.sendMessage(chatId, 'Choose a context for your question:', reply_markup)
        await mainBot.answerCallbackQuery(cq.id)
      } else if (data.startsWith('context_')) {
        const context = data.split('_')[1]
        userStates.set(chatId, { action: 'awaiting_question', context })
        await mainBot.sendMessage(chatId, `Please send your question for the "${context}" context.`)
        await mainBot.answerCallbackQuery(cq.id)
      } else if (data === 'help') {
        await mainBot.sendMessage(chatId, 'Send /start to begin. Use the buttons to ask questions with contexts. Reply to questions in the group to comment anonymously.')
        await mainBot.answerCallbackQuery(cq.id)
      } else if (data === 'cancel') {
        userStates.delete(chatId)
        await mainBot.sendMessage(chatId, 'Cancelled. Type /start to try again.')
        await mainBot.answerCallbackQuery(cq.id)
      }
    } catch (e) {
      console.error('Main callback error:', e.message)
    }
  })
}

export function setupAdminBotHandlers(adminBot, mainBot) {
  adminBot.on('message', async (msg) => {
    if (String(msg.chat.id) !== String(ADMIN_CHAT_ID)) return
    const text = msg.text || ''
    if (text === '/start') {
      await adminBot.sendMessage(msg.chat.id, 'Admin bot started. You will receive question notifications here.')
    } else if (text === '/help') {
      await adminBot.sendMessage(msg.chat.id, 'Use Approve/Reject buttons on incoming questions.')
    }
  })

  adminBot.on('callback_query', async (cq) => {
    try {
      const fromChat = cq.message.chat.id
      if (String(fromChat) !== String(ADMIN_CHAT_ID)) {
        await adminBot.answerCallbackQuery(cq.id, { text: 'Not authorized.' })
        return
      }

      const [action, id] = String(cq.data || '').split('_')
      const question = await questions.findOne({ _id: new ObjectId(id) })
      if (!question) {
        await adminBot.answerCallbackQuery(cq.id, { text: 'Question not found' })
        return
      }

      if (action === 'approve') {
        await questions.updateOne({ _id: question._id }, { $set: { status: 'approved', approved_at: new Date() } })
        await sendToGroup(mainBot, question)
        await adminBot.editMessageText(`${cq.message.text}\n\n✅ Approved`, {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
        })
        await adminBot.answerCallbackQuery(cq.id, { text: 'Question approved' })
      } else if (action === 'reject') {
        await questions.updateOne({ _id: question._id }, { $set: { status: 'rejected' } })
        await adminBot.editMessageText(`${cq.message.text}\n\n❌ Rejected`, {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
        })
        await adminBot.answerCallbackQuery(cq.id, { text: 'Question rejected' })
      }
    } catch (e) {
      console.error('Admin callback error:', e.message)
    }
  })
}
