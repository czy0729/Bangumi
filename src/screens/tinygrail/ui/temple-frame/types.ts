/*
 * @Author: czy0729
 * @Date: 2025-08-21 15:19:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 13:48:32
 *
 * 圣殿外框参数
 */
import type { PropsWithChildren } from 'react'

/** 圣殿外框金属色: rainbow 彩框 / violet 紫框 / gold 金框 / silver 银框 */
export type TempleTone = 'rainbow' | 'violet' | 'gold' | 'silver'

export type FrameProps = PropsWithChildren<{
  /** 外框圆角 */
  radius?: number

  /** 圣殿等级 (外框配色) */
  level?: number

  /** 精炼等级 (外框配色与铭牌) */
  refine?: number

  /** 强制指定外框金属色 (优先于 level / refine 判定, 不改变精炼铭牌显隐) */
  tone?: TempleTone

  /** 小尺寸封面使用紧凑铭牌 */
  compact?: boolean
}>
