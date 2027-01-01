/*
 * @Author: czy0729
 * @Date: 2023-02-12 05:42:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import { useMemo, useState } from 'react'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated from 'react-native-reanimated'
import { WebView } from 'react-native-webview'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import { useActive, useStableFn } from '@utils/hooks'
import { TEXT_ONLY, WEB } from '@constants'
import { getHtml, getLive2DModel } from '../../html'
import { useDrag } from './hooks'
import { styles } from './styles'

import type { Props } from './types'

function Mesume({ dragging }: Props) {
  const active = useActive()
  const [loaded, setLoaded] = useState(false)
  const handleMessage = useStableFn(() => setLoaded(true))
  const { live2DV2, live2dScale } = systemStore.setting
  const enabled = !TEXT_ONLY && !WEB && live2DV2 && !dragging && active
  const model = getLive2DModel()
  const voice = model === 'musume_classic' && systemStore.setting.live2DVoice
  const { gesture, style, mirrorStyle, width, height, scale } = useDrag(
    live2dScale === '大' ? 1 : live2dScale === '中' ? 0.76 : 0.5,
    model,
    enabled
  )
  const source = useMemo(
    () => {
      if (!enabled || !width || !height) return null
      return { html: getHtml(width, height, scale, model, voice) }
    },
    [enabled, width, height, scale, model, voice]
  )
  if (!source) return null

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.stage, { width, height }, style]}
        pointerEvents={loaded ? 'auto' : 'none'}
      >
        <Animated.View style={[{ width, height }, mirrorStyle]}>
          <WebView
            key={`${model}|${scale}|${voice}`}
            style={styles.webview}
            source={source}
            automaticallyAdjustContentInsets={false}
            contentInsetAdjustmentBehavior='never'
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            onMessage={handleMessage}
          />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  )
}

export default observer(Mesume)
