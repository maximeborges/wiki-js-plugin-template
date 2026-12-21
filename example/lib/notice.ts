/**
 * The example's one rule, kept apart from the plugin API so that it can be tested alone — and so that
 * a change of the API never touches it. Put a plugin's logic here, as pure functions.
 */

/** The longest notice shown; a longer setting is cut, with an ellipsis. */
export const MAX_NOTICE_LENGTH = 280

/**
 * The notice to show, from the `message` setting: trimmed, whitespace collapsed, cut to
 * `MAX_NOTICE_LENGTH` — or null where there is nothing to show.
 */
export function noticeText(message: unknown): string | null {
  if (typeof message !== 'string') {
    return null
  }
  const text = message.replace(/\s+/g, ' ').trim()
  if (!text) {
    return null
  }
  return text.length > MAX_NOTICE_LENGTH ? `${text.slice(0, MAX_NOTICE_LENGTH - 1)}…` : text
}
