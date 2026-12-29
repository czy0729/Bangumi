/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页动画开关
 */
import { View } from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Touchable } from '@components'
import { stl } from '@utils'
import { heroAccent } from '../styles'
import { memoStyles } from './styles'

import type { Props } from './types'

function Controls({ animationsOn, railway, onToggle }: Props) {
  const styles = memoStyles()
  const color = heroAccent()
  return (
    <View style={stl(styles.controls, railway && styles.railway)}>
      <Touchable
        style={styles.toggle}
        onPress={onToggle}
        accessibilityRole='switch'
        accessibilityLabel='首页动画'
        accessibilityState={{ checked: animationsOn }}
      >
        <Svg width={18} height={18} viewBox='0 0 18 18'>
          {animationsOn ? (
            <G fill={color}>
              <Rect x={4} y={3} width={3.2} height={12} rx={1.4} />
              <Rect x={10.8} y={3} width={3.2} height={12} rx={1.4} />
            </G>
          ) : (
            <Path
              d='M5.4 4.2L13.2 8.8 5.4 13.4Z'
              fill={color}
              stroke={color}
              strokeWidth={2}
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          )}
        </Svg>
      </Touchable>
    </View>
  )
}

export default observer(Controls)
