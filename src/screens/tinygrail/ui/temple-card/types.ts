/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 圣殿网格卡片参数
 */
import type { ReactNode } from 'react'
import type { EventType, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 卡片宽度 (封面高度按 3:4 计算) */
  width: number

  /** 圣殿封面原图地址 */
  cover?: string

  /** 圣殿等级 */
  level?: number

  /** 精炼等级 */
  refine?: number

  /** 当前固定资产 */
  assets: number

  /** 已献祭总量 */
  sacrifices: number

  /** 进度条右侧星芒 */
  star?: boolean

  /** 持有人头像与展示名 */
  avatar?: string
  ownerName?: string
  /** 持有人用户名 (头像跳转到用户页使用) */
  ownerUserId?: string
  lastActive?: string

  event?: EventType

  /** 进度条下方主信息槽 (如角色名) */
  title?: ReactNode

  /** 排序补充指标 */
  extra?: string
}>
