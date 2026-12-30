/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 03:30:00
 *
 * 远程图片原始尺寸与目标布局
 */
import { useLayoutEffect, useState } from 'react'
import { Image } from 'react-native'
import useStableFn from '@utils/hooks/useStableFn'
import { getAutoSize } from '../../image/utils'

import type { ImageLoadEvent } from 'react-native'
import type { OriginalSize, UseImageSizeOptions } from '../types'

type SizeKey = Pick<OriginalSize, 'uri' | 'headers'>

/** 读取引擎加载事件里的原图尺寸, 兼容 FastImage (nativeEvent.width) 与 expo-image (nativeEvent.source) */
export function getLoadSize(event: ImageLoadEvent) {
  const payload = event as unknown as {
    nativeEvent?: {
      width?: number
      height?: number
      source?: { width?: number; height?: number }
    }
  }
  const native = payload?.nativeEvent
  const width = native?.width || native?.source?.width || 0
  const height = native?.height || native?.source?.height || 0
  return width > 0 && height > 0 ? { width, height } : undefined
}

export default function useImageSize({ uri, headers, autoSize, autoHeight }: UseImageSizeOptions) {
  const [original, setOriginal] = useState<OriginalSize>()
  const [failed, setFailed] = useState<SizeKey>()
  const needed = !!uri && !!(autoSize || autoHeight)
  const measured = original && original.uri === uri && original.headers === headers
  const failedMeasure = failed?.uri === uri && failed?.headers === headers
  const pending = !!needed && !measured && !failedMeasure

  useLayoutEffect(() => {
    if (!pending) return
    let active = true
    const fail = () => {
      if (active) setFailed({ uri, headers })
    }
    try {
      Image.getSizeWithHeaders(
        uri,
        headers,
        (width, height) => {
          if (!active) return
          if (!width || !height) return fail()
          setOriginal({ uri, headers, width, height })
        },
        fail
      )
    } catch {
      fail()
    }
    return () => {
      active = false
    }
  }, [pending, uri, headers])

  const setLoadedSize = useStableFn((width: number, height: number) => {
    if (!needed || !uri || !(width > 0 && height > 0) || measured) return
    setOriginal({ uri, headers, width, height })
  })

  let width = 0
  let height = 0
  if (measured && needed) {
    const target = typeof autoSize === 'number' ? autoSize : autoHeight ? 0 : original.width
    const size = getAutoSize(original.width, original.height, target, autoHeight)
    width = size.width
    height = size.height
  }

  return {
    /** 是否等待尺寸测量 */
    pending,

    /** 是否需要自动尺寸 */
    needed,

    /** 是否已取得尺寸 */
    measured: !!measured,

    /** 目标宽度 */
    width,

    /** 目标高度 */
    height,

    /** 引擎加载完成后补齐测量失败的尺寸 */
    setLoadedSize
  }
}
