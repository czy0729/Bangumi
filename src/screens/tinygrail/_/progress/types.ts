/*
 * @Author: czy0729
 * @Date: 2025-06-19 14:59:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿资产进度参数
 */
import type { ReactNode } from 'react'
import type { WithViewStyles } from '@types'

/** 圣殿资产状态 */
export type ProgressState = 'healthy' | 'bonus' | 'inactive' | 'danger' | 'warning'

export type Props = WithViewStyles<{
  /** 展示尺寸 */
  size?: 'md' | 'sm' | 'xs'

  /** 当前固定资产 */
  assets: number

  /** 已献祭总量 */
  sacrifices: number

  /** 精炼等级 */
  refine?: number

  /** 是否显示星芒标记 */
  star?: boolean

  /** 是否使用深底主卡配色 */
  onHero?: boolean

  /** 标题右侧操作区 */
  action?: ReactNode
}>
