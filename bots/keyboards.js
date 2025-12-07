import { contexts } from './config.js'

export function mainMenuKeyboard() {
  return {
    inline_keyboard: [
      [{ text: 'Ask a Question', callback_data: 'ask_question' }],
      [{ text: 'Help', callback_data: 'help' }],
    ],
  }
}
export function contextKeyboard() {
  const keyboard = contexts.map(ctx => [{ text: ctx, callback_data: `context_${ctx.toLowerCase()}` }])
  keyboard.push([{ text: 'Cancel', callback_data: 'cancel' }])
  return { inline_keyboard: keyboard }
}export function approveRejectKeyboard(id) {
  return {
    inline_keyboard: [
      [
        { text: 'Approve', callback_data: `approve_${id}` },
        { text: 'Reject', callback_data: `reject_${id}` },
      ],
    ],
  }
}

export function questionKeyboard(questionId, messageId, target) {
  const s = String(target)
  let commentLink, showCommentsLink
  const username = s.replace('@', '')
  commentLink = `https://t.me/${username}?start=comment_${questionId}`
  showCommentsLink = `https://t.me/${username}?start=show_comments_${questionId}`
  return {
    inline_keyboard: [
      [
        { text: '➕ Add a Comment', url: commentLink },
        { text: '👀 Show Comments', url: showCommentsLink },
      ],
    ],
  }
}
