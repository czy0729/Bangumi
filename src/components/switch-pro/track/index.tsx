/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { styles } from '../styles'
import { useTrack } from './hooks'

import type { Props } from './types'

function Track(props: Props) {
  const { checked, busy, disabled, width, height, panHandlers, thumbStyle, trackStyle, activate } =
    useTrack({
      ...props,
      backgroundActive: props.backgroundActive ?? _.colorSuccess,
      backgroundInactive: props.backgroundInactive ?? _.select(_.colorBg, _._colorDarkModeLevel2)
    })
  return (
    <Animated.View
      {...panHandlers}
      style={stl(
        styles.container,
        { width, height, borderRadius: height / 2 },
        trackStyle,
        props.style,
        disabled && styles.disabled
      )}
      testID={props.testID}
      accessible
      accessibilityRole='switch'
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      accessibilityState={{ checked, disabled, busy }}
      onAccessibilityTap={activate}
    >
      <Animated.View style={stl(thumbStyle, props.circleStyle)} />
    </Animated.View>
  )
}

export default observer(Track)
