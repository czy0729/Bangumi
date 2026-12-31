/*
 * @Author: czy0729
 * @Date: 2024-10-07 07:18:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 */
import { useId } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { colorPlain } from '@styles/colors'
import { styles } from './styles'

import type { Props } from './types'

function FloorNew({ isMini }: Props) {
  const id = `floorNew${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const size = isMini ? 64 : 80

  return (
    <View style={stl(styles.image, isMini && styles.mini)}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx='0%' cy='0%' r='103%'>
            <Stop offset='0' stopColor='#f09199' />
            <Stop offset='0.5' stopColor='#f8c8cc' stopOpacity={0.5} />
            <Stop offset='1' stopColor={colorPlain} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${id})`} />
      </Svg>
    </View>
  )
}

export default observer(FloorNew)
