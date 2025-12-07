export function parseHashtags(text) {
  const hashtagRegex = /#(\w+)/g
  const hashtags = []
  let match
  while ((match = hashtagRegex.exec(text)) !== null) {
    hashtags.push(match[1])
  }
  const cleanText = text.replace(hashtagRegex, '').trim()
  return { text: cleanText, hashtags }
}