/*
 * @Author: czy0729
 * @Date: 2026-05-09 18:30:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 00:00:00
 */
import type { ImageSource, ViewStyle } from '@types'
import type { SkeletonProps as ParentSkeletonProps } from '../../skeleton'
import type { ImageLoadStore, Props as ParentProps } from '../types'

export type Props = Pick<ParentProps, 'textOnly' | 'placeholder'> & {
  style?: ViewStyle
  uri?: ImageSource | string
  type?: ParentSkeletonProps['type']
  loadStore: ImageLoadStore
}

/** 骨架前置条件判断参数 */
export type SkeletonEnabledOptions = {
  /** 当前 uri 标识, 空串表示无 uri */
  uriKey: string

  /** 是否量出数值宽高 */
  hasLayout: boolean

  /** InView 是否可见 */
  inViewVisible: boolean

  /** 图片是否已加载完成 */
  loaded: boolean

  /** 是否纯文字模式 */
  textOnly?: boolean

  /** 是否有占位底色 */
  placeholder?: boolean

  /** 是否 Web 环境 */
  web: boolean

  /** 全局骨架屏开关 */
  imageSkeleton: boolean

  /** uri 是否已展示超时记入缓存 */
  cached: boolean
}
