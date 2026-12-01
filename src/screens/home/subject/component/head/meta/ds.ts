/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

export const COMPONENT = rc(PARENT, 'Meta')

/** 游戏时长类型文案 */
export const GAME_DURATION_LABELS = {
  vndb: 'VNDB',
  mainStory: '主线故事 / 剧情',
  mainExtra: '主线 + 支线任务',
  completionist: '全收集 / 完美通关 / 全成就'
} as const
