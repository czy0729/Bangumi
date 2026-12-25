/*
 * @Author: czy0729
 * @Date: 2026-12-22 07:46:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 排名宝石配色
 */
import { BADGE } from '../theme'

/** 排名标签与宝石文字行高 */
export const RANK_LINE_HEIGHT = BADGE.lineHeight

/** 宝石内名次数字视觉上移量 */
export const RANK_GEM_TEXT_SHIFT = 1

export const GEMS = [
  { face: '#ffe39a', edge: '#efad38', shade: '#bf741c', light: '#fff5cc', ink: '#643606' },
  { face: '#e3edff', edge: '#a2b9db', shade: '#7089af', light: '#f7fbff', ink: '#304665' },
  { face: '#ffd0ad', edge: '#df9264', shade: '#ae5e3e', light: '#ffe8d5', ink: '#663222' }
] as const
