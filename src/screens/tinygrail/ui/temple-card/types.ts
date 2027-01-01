/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 08:02:00
 *
 * 圣殿网格卡片参数
 */
import type { ReactNode } from 'react'
import type { TouchableProps } from '@components'
import type { EventType, WithViewStyles } from '@types'

export type Props = WithViewStyles<{
  /** 卡片宽度 (默认封面高度按 3:4 计算) */
  width: number

  /** 封面使用 1:1 正方形 */
  square?: boolean

  /** 网格选中底板方向 */
  selection?: 'bid' | 'ask'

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

  /** 排序补充指标字号 */
  extraSize?: number

  /** 是否开启封面大图查看 (传入 onPress 时强制关闭) */
  imageViewer?: boolean

  /** 点击整张卡片回调 */
  onPress?: () => void

  /** 无障碍角色 (onPress 时透传内部 Touchable) */
  accessibilityRole?: TouchableProps['accessibilityRole']

  /** 无障碍选中状态 */
  accessibilityState?: TouchableProps['accessibilityState']

  /** 无障碍描述 */
  accessibilityLabel?: TouchableProps['accessibilityLabel']
}>
