/*
 * @Author: czy0729
 * @Date: 2023-02-12 05:42:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:34:59
 */
import { View } from 'react-native'
import { WebView } from 'react-native-webview'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import { stl } from '@utils'
import { useActive } from '@utils/hooks'
import { TEXT_ONLY, WEB } from '@constants'
import { STAGE_HEIGHT, STAGE_WIDTH } from '../../ds'
import { getHtml } from '../../html'
import { styles } from './styles'

import type { Props } from './types'

function Mesume({ dragging, forwardRef, loaded, onMessage }: Props) {
  const active = useActive()

  const { live2DV2, live2DModel, live2dScale } = systemStore.setting
  if (TEXT_ONLY || WEB || !live2DV2 || dragging || !active) return null

  const scale = live2dScale === '大' ? 1 : live2dScale === '中' ? 0.76 : 0.5
  const width = Math.floor(STAGE_WIDTH * scale)
  const height = Math.floor(STAGE_HEIGHT * scale)

  return (
    <View
      style={stl(styles.stage, {
        width,
        height
      })}
      pointerEvents={loaded ? 'auto' : 'none'}
    >
      <WebView
        key={`${live2DModel}|${live2dScale}`}
        ref={forwardRef}
        style={styles.webview}
        source={{
          html: getHtml(width, height, scale)
        }}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        onMessage={onMessage}
      />
    </View>
  )
}

export default observer(Mesume)
