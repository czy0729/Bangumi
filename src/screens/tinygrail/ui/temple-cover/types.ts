/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23
 *
 * 圣殿封面类型
 */
import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { EventType } from '@types'
import type { TempleTone } from '../temple-frame/types'

export type Props = {
  /** 原始封面图地址 (内部统一走 tinygrailOSS) */
  cover?: string

  /** 展示图 OSS 档位 */
  size?: 120 | 150 | 480

  /** 外框宽度 */
  width: number

  /** 外框高度 */
  height: number

  /** 是否套 TempleFrame 圣殿外框 */
  framed?: boolean

  /** 圣殿等级 (外框配色) */
  level?: number

  /** 精炼等级 (外框配色与铭牌) */
  refine?: number

  /** 强制指定外框金属色 (优先于 level / refine 判定) */
  tone?: TempleTone

  /** 无框时图片圆角 */
  radius?: number

  /** 无图时回退节点 */
  fallback?: ReactNode

  style?: StyleProp<ViewStyle>

  imageViewer?: boolean
  imageViewerSrc?: string
  event?: EventType
  onPress?: () => void
  onLongPress?: () => void

  /** 叠加在封面上的子节点 (如底部渐变与持有人信息) */
  children?: ReactNode
}
