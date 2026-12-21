/**
 * The example's rule. `npm test` from the repository root.
 */

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { MAX_NOTICE_LENGTH, noticeText } from './notice.ts'

describe('noticeText', () => {
  test('nothing to show for an empty or missing setting', () => {
    assert.equal(noticeText(''), null)
    assert.equal(noticeText('   \n '), null)
    assert.equal(noticeText(undefined), null)
  })

  test('whitespace collapsed and trimmed', () => {
    assert.equal(noticeText('  Hello\n  world  '), 'Hello world')
  })

  test('a long setting is cut with an ellipsis', () => {
    const text = noticeText('x'.repeat(MAX_NOTICE_LENGTH + 10))
    assert.equal(text?.length, MAX_NOTICE_LENGTH)
    assert.ok(text?.endsWith('…'))
  })
})
