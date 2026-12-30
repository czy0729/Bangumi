/*
 * @Author: czy0729
 * @Date: 2026-12-30 19:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 设置面板文字层级
 */
export const SETTING_TEXT = {
  heading: { size: 14, lineHeight: 15, type: 'title', bold: true },
  subheading: { size: 13, lineHeight: 14, type: 'title', bold: true },
  option: { size: 14, type: 'title' },
  chip: { size: 13, type: 'desc' },
  segment: { size: 12, type: 'title' },
  description: { size: 12, lineHeight: 13, type: 'sub' },
  action: { size: 12, type: 'sub' },
  status: { size: 13, type: 'desc' },
  error: { size: 13, type: 'danger' },
  success: { size: 12, lineHeight: 13, type: 'success' }
} as const
