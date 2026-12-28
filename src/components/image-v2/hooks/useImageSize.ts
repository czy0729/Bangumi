/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 远程图片原始尺寸与目标布局
 */
import { useLayoutEffect, useState } from 'react'
import { Image } from 'react-native'
import { getAutoSize } from '../../image/utils'

import type { OriginalSize, UseImageSizeOptions } from '../types'

export default function useImageSize({
  uri,
  headers,
  autoSize,
  autoHeight,
  onError
}: UseImageSizeOptions) {
  const [original, setOriginal] = useState<OriginalSize>()
  const needed = !!uri && !!(autoSize || autoHeight)
  const measured = original && original.uri === uri && original.headers === headers
  const pending = needed && !measured

  useLayoutEffect(() => {
    if (!pending) return
    let active = true
    const fail = () => {
      if (active) onError()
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
  }, [pending, uri, headers, onError])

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

    /** 目标宽度 */
    width,

    /** 目标高度 */
    height
  }
}
