/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { BTN_ICONS } from '../fixed-textarea/tool-bar/btn/ds'

import type { Library, Preference } from './types'

export const EMPTY_LIBRARY: Library = { drafts: [], recent: [], pinned: '' }
export const DEFAULT_PREFERENCES: Preference = {
  showSource: false,
  showSourceText: true,
  emojisGroupSelectedIndex: 0,
  history: [38]
}

export const FORMATS = [
  ['mask', '剧透', BTN_ICONS.剧透],
  ['b', '加粗', BTN_ICONS.加粗],
  ['i', '斜体', BTN_ICONS.斜体],
  ['u', '下划线', BTN_ICONS.下划],
  ['s', '删除线', BTN_ICONS.删除],
  ['quote', '引用', 'icon-quotes']
] as const

export const TOOL_INSET = (44 - 16) / 2

/** 工具栏图形，20 × 20 画布。 */
export const TOOL_ICONS = {
  backspace:
    'M8.1 3.7H16A2 2 0 0 1 18 5.7V14.3A2 2 0 0 1 16 16.3H8.1L1.8 10ZM9.3 7.7L13.9 12.3M13.9 7.7L9.3 12.3',
  'icon-more-grid':
    'M3 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3 14.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12 14.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  'icon-hide':
    'M3 3L17 17M6.1 6.1C4.3 7 2.9 8.5 1.6 10C4 13.2 6.8 15.1 10 15.1C11.4 15.1 12.7 14.8 13.9 14M9.5 4.9C13.4 4.6 16.1 7 18.4 10L16.7 12M8.2 8.2C7.7 10.9 9.1 12.3 11.8 11.8',
  'icon-bold':
    'M5.5 3.2L10.7 3.2C15.7 3.2 15.7 9.7 10.7 9.7L5.5 9.7M5.5 3.2L5.5 16.8L11.2 16.8C16.6 16.8 16.6 9.7 11.2 9.7L10.7 9.7',
  expand: 'M11.8 8.2L17 3M11.8 3L17 3L17 8.2M8.2 11.8L3 17M3 11.8L3 17L8.2 17',
  shrink: 'M17 3L11.8 8.2M11.8 3L11.8 8.2L17 8.2M3 17L8.2 11.8M3 11.8L8.2 11.8L8.2 17',
  'icon-history':
    'M3.4 11.5C2.4 7 5.8 2.8 10.4 2.8C14.4 2.8 17.6 6 17.6 10C17.6 14 14.4 17.2 10.4 17.2C8.4 17.2 6.8 16.5 5.5 15.3M1.3 9.6L3.5 12L5.9 9.7M10.5 6L10.5 10L13.4 12',
  'md-access-time':
    'M10 2.6C14.1 2.6 17.4 5.9 17.4 10C17.4 14.1 14.1 17.4 10 17.4C5.9 17.4 2.6 14.1 2.6 10C2.6 5.9 5.9 2.6 10 2.6ZM10 5.8L10 10L13.2 12.2',
  'icon-italic': 'M8.7 3L15.3 3M12 3L8 17M4.7 17L11.3 17',
  'icon-underline': 'M5 3L5 8.8C5 15.2 15 15.2 15 8.8L15 3M3.5 17L16.5 17',
  'icon-strikethrough':
    'M14.8 5.3C13.9 3.6 12.2 2.9 10 2.9C7.1 2.9 5.1 4.4 5.1 6.5M2.9 10L17.1 10M9.5 10C13 10.4 15 11.2 15 13.6C15 15.8 12.8 17.1 10 17.1C7.6 17.1 5.8 16.3 4.9 14.5',
  'icon-quotes':
    'M7.6 4C4.5 4.4 3 6.4 3 9.5L3 14.6C3 15.4 3.5 16 4.4 16L7 16C7.9 16 8.4 15.4 8.4 14.6L8.4 11C8.4 10.1 7.9 9.6 7 9.6L3 9.6' +
    'M16.2 4C13.1 4.4 11.6 6.4 11.6 9.5L11.6 14.6C11.6 15.4 12.1 16 13 16L15.6 16C16.5 16 17 15.4 17 14.6L17 11C17 10.1 16.5 9.6 15.6 9.6L11.6 9.6',
  'icon-link':
    'M8.8 5.8L10.7 3.9C14.3 0.3 19.7 5.7 16.1 9.3L14.2 11.2M11.2 14.2L9.3 16.1C5.7 19.7 0.3 14.3 3.9 10.7L5.8 8.8M7.2 12.8L12.8 7.2',
  'icon-image':
    'M5 3.3L15 3.3C16.5 3.3 17.5 4.3 17.5 5.8L17.5 14.2C17.5 15.7 16.5 16.7 15 16.7L5 16.7C3.5 16.7 2.5 15.7 2.5 14.2L2.5 5.8C2.5 4.3 3.5 3.3 5 3.3Z' +
    'M2.6 12.8L7.1 8.3L11.5 12.7L14 10.4L17.4 13.8M12.5 7a.5 .5 0 1 0 1 0a.5 .5 0 1 0-1 0',
  'icon-layer': 'M10 2.4L18.1 7.5L10 12.6L1.9 7.5ZM1.9 12.3L10 17.4L18.1 12.3'
} as const

/** 按墨迹边界校准各图标的视觉尺寸和中心。 */
export const TOOL_ICON_ADJUST: Partial<
  Record<keyof typeof TOOL_ICONS, { scale: number; x?: number; y?: number }>
> = {
  backspace: { scale: 0.84, x: 10.9, y: 11 },
  'icon-more-grid': { scale: 1.12 },
  'icon-hide': { scale: 0.9 },
  expand: { scale: 0.9 },
  shrink: { scale: 0.9 },
  'icon-history': { scale: 0.91, x: 9.4 },
  'icon-bold': { scale: 0.9 },
  'icon-italic': { scale: 0.9 },
  'icon-quotes': { scale: 1.06 },
  'icon-image': { scale: 0.98 },
  'icon-layer': { scale: 0.91, y: 9.9 }
}

export const TARGET_HEIGHT = 64
export const EDITOR_GAP = 4
export const LINE_HEIGHT = 22
export const FIELD_PADDING = 10
export const COMPACT_DISTANCE = 60
export const DISMISS_DISTANCE = 120
