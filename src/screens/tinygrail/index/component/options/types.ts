/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 小圣杯首页设置参数
 */
import type { PropsWithChildren } from 'react'
import type { ActionSheetProps } from '@components'
import type { Setting } from '@stores/system/types'
import type { Scene } from '../scroll/types'

export type Props = Required<Pick<ActionSheetProps, 'show' | 'onClose'>>

export type SceneryProps = {
  /** 首页场景 */
  scene: Scene
}

export type PreviewProps = {
  /** 骨架图类型 */
  kind: 'green' | 'red' | 'round' | 'square' | Setting['tinygrailFireworksMode']
}

export type Illustration = Scene | PreviewProps['kind']

export type GalleryProps<T extends Illustration> = {
  /** 分组标题 */
  title: string
  /** 图示与名称，可只包含当前开放项 */
  choices: Partial<Record<T, string>>
  /** 已选图示 */
  value: T
  /** 选择图示 */
  onSelect: (kind: T) => void
}

export type ChoiceProps<T extends Illustration> = Pick<GalleryProps<T>, 'title' | 'onSelect'> & {
  /** 图示类型 */
  kind: T
  /** 当前选中 */
  active: boolean
}

export type ToggleProps = {
  /** 开关设置项 */
  setting: 'tinygrailRingAnimation' | 'avatarAlertTinygrailAssets'
  /** 设置名称 */
  title: string
  /** 作用范围 */
  detail: string
}

export type RowProps = PropsWithChildren<Pick<ToggleProps, 'title'>>
