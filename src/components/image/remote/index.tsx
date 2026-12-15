/*
 * @Author: czy0729
 * @Date: 2023-04-12 08:32:46
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { useMemo, useRef } from 'react'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _, systemStore } from '@stores'
import { stl } from '@utils'
import { ensureCacheLimit } from '@utils/cache'
import { useStableFn } from '@utils/hooks'
import { DOGE_CDN_IMG_DEFAULT, IOS } from '@constants'
import { IMAGE_FADE_DURATION } from '../ds'
import Image from '../image'

import type { ImageProps, ImageURISource } from 'react-native'
import type { Props } from './types'
import type { ViewStyle } from '@types'

/** 播放记录上限, 超出后最早的图片会重新播放一次过渡, 不影响正确性 */
const MEMO_MAX = 500

/** 已播放过渐出的图片地址, 同一地址仅首次显示过渡 */
const memo = new Map<string, boolean>()
memo.set(DOGE_CDN_IMG_DEFAULT, true)

function Remote({
  style,
  containerStyle,
  headers,
  uri,
  autoSize,
  autoHeight,
  fadeDuration,
  priority,
  onLoadEnd,
  ...other
}: Props) {
  const opacity = useSharedValue(fadeDuration === 0 ? 1 : 0)
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value
  })) as ViewStyle

  const source = useMemo(
    () => ({
      headers: {
        ...headers,
        'Cache-Control': 'max-age=31536000'
      },
      uri,
      cache: (IOS ? 'force-cache' : 'immutable') as ImageURISource['cache'],
      ...(!IOS && priority ? { priority } : {})
    }),
    [headers, priority, uri]
  )
  const passProps = {
    ...other,
    style: style as ImageProps['style'],
    source,
    fadeDuration: 0,
    onLoadEnd
  }

  const handleLoadEnd = useStableFn(() => {
    if (typeof onLoadEnd === 'function') onLoadEnd()

    opacity.value = withTiming(1, {
      duration: IMAGE_FADE_DURATION,
      easing: Easing.linear
    })

    setTimeout(() => {
      memo.set(uri, true)
      ensureCacheLimit(memo, MEMO_MAX)
    }, IMAGE_FADE_DURATION + 100)
  })

  const skipRef = useRef<{ uri: string; skip: boolean } | null>(null)
  if (skipRef.current?.uri !== uri) {
    skipRef.current = {
      uri,
      skip: !systemStore.setting.imageFadeIn || memo.has(uri) || fadeDuration === 0
    }
  }
  const skipAnimation = skipRef.current.skip
  if (skipAnimation) return <Image {...passProps} />

  return (
    <Animated.View
      style={stl(_.flatten(containerStyle)?.width === 'auto' && containerStyle, animatedStyle)}
    >
      <Image {...passProps} onLoadEnd={handleLoadEnd} />
    </Animated.View>
  )
}

export default observer(Remote)
