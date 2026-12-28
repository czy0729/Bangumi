/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 图片请求与平台引擎接口
 */
import type { ImageErrorEvent, ImageLoadEvent } from 'react-native'
import type { ImageSource, ImageStyle, ViewStyle } from '@types'
import type { Props } from '../image/types'

export type { Props, ImageRetryInfo } from '../image/types'

/** 图片请求状态 */
export type Request = {
  /** 请求地址 */
  uri: Props['src']

  /** 请求阶段: primary 原地址, refresh 刷新地址, fallback 回退地址, repair 修复缓存 */
  stage: 'primary' | 'refresh' | 'fallback' | 'repair'

  /** 重试次数 */
  attempt: number

  /** 是否已确定失败 */
  error?: boolean
}

/** 平台图片引擎参数 */
export type EngineProps = {
  /** 原始组件参数 */
  props: Props

  /** 已解析的图片源 */
  source: ImageSource

  /** 图片样式 */
  style: ImageStyle

  /** 容器样式 */
  containerStyle: ViewStyle

  /** 是否远程地址 */
  remote: boolean

  /** 是否播放渐显过渡 */
  fade: boolean

  /** 加载成功回调 */
  onLoad: (event: ImageLoadEvent) => void

  /** 加载失败回调 */
  onError: (event?: ImageErrorEvent) => void

  /** 下载进度回调 */
  onProgress?: Props['onProgress']
}

/** 远程图片原始尺寸 */
export type OriginalSize = Pick<Props, 'headers'> & {
  /** 图片地址 */
  uri: string

  /** 原始宽度 */
  width: number

  /** 原始高度 */
  height: number
}

/** useImageSize 参数 */
export type UseImageSizeOptions = Pick<Props, 'autoSize' | 'autoHeight' | 'headers'> & {
  /** 需要测量的图片地址 */
  uri?: string

  /** 测量失败回调 */
  onError: EngineProps['onError']
}
