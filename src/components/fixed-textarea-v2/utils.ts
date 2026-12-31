/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { IOS } from '@constants'
import { BBCODE_CONFIG } from '../fixed-textarea/bbcode'
import { MAX_HISTORY_COUNT, SOURCE_FLAG } from '../fixed-textarea/ds'
import { insertTextAt } from '../fixed-textarea/utils'
import {
  COMPACT_DISTANCE,
  DISMISS_DISTANCE,
  EDITOR_GAP,
  FIELD_PADDING,
  LINE_HEIGHT,
  TARGET_HEIGHT
} from './ds'

import type { Edit, Selection } from './types'

export function formatText(
  value: string,
  selection: Selection,
  tag: string,
  address: string = ''
): Edit {
  const selected = value.slice(selection.start, selection.end)
  const [before, after] = BBCODE_CONFIG[tag].insert.split('$TEXT$')
  const prefix = tag === 'url' && address ? `[url=${address}]` : before
  const body = tag === 'img' ? address || selected : selected || address
  const result = insertTextAt(value, selection, prefix + body + after)
  if (!body) result.cursor -= after.length
  if (tag === 'url' && !address) result.cursor = selection.start + '[url='.length
  return result
}

export function backspace(value: string, selection: Selection): Edit {
  let { start } = selection
  if (start === selection.end && start > 0) {
    const token = value
      .slice(0, start)
      .match(/\((?:bgm\d+|(?:musume|blake)_\d+)\)$|[\ud800-\udbff][\udc00-\udfff]$/)
    start -= token?.[0].length || 1
  }
  return insertTextAt(value, { start, end: selection.end }, '')
}

export function getKeyboardInset(
  keyboard: number,
  bottom: number,
  top: number,
  ios: boolean
): number {
  if (!keyboard) return bottom
  return ios ? keyboard : keyboard + bottom + top
}

export const sourceText = `${SOURCE_FLAG} ${IOS ? 'iOS' : 'android'}`

export function getEditorLayout(
  available: number,
  inset: number,
  target: boolean,
  expanded: boolean,
  contentHeight: number = 0,
  fontSizeAdjust: number = 0,
  resting: boolean = false
) {
  const rows = 88 - (resting ? 44 : 0) + (target ? TARGET_HEIGHT : 0) + EDITOR_GAP * 2
  const line = LINE_HEIGHT + fontSizeAdjust
  const padding = FIELD_PADDING * 2
  const minimum = Math.max(44, line + padding)
  const maximum = line * 4 + padding
  const room = Math.max(minimum, available - rows - inset)
  const compact = resting
    ? Math.min(maximum, Math.max(minimum, contentHeight))
    : Math.min(maximum, room)
  const editorHeight = expanded ? room : Math.min(room, compact)
  return { editorHeight, editingHeight: rows + editorHeight + inset }
}

export function getScrollStep(previous: number, delta: number) {
  const distance = previous * delta < 0 ? delta : previous + delta
  const before = previous * delta < 0 ? 0 : Math.abs(previous)
  const after = Math.abs(distance)
  return {
    distance,
    compact: before < COMPACT_DISTANCE && after >= COMPACT_DISTANCE,
    dismiss: before < DISMISS_DISTANCE && after >= DISMISS_DISTANCE
  }
}

export function libraryKey(account: string, simple: boolean, source: boolean) {
  const scope = simple ? 'say' : source ? 'public' : 'private'
  return `c-fixed-textarea-v2|${account}|${scope}`
}

export function recordDraft(drafts: string[], text: string, previous: string): string[] {
  if (!text.trim()) return drafts
  const rest = drafts.filter(item => item !== previous && item !== text)
  return [text, ...rest].slice(0, MAX_HISTORY_COUNT)
}
