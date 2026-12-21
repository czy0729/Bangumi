/*
 * @Author: czy0729
 * @Date: 2021-03-06 04:57:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-03-08 03:05:30
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { Props } from './types'

const MEDALS = ['#ffcf74', '#d5e2ff', '#f4b59c'] as const

function Rank({ style, size = 9, value }: Props) {
  if (!value) return null

  const styles = memoStyles()
  const rank = Number(value)
  const medal = MEDALS[rank - 1]
  if (medal && size >= 9 && !style) {
    return (
      <View style={stl(styles.crest, { minWidth: size * 3 })}>
        <View style={styles.wings} pointerEvents='none'>
          <Svg width={size * 3} height={size * 2} viewBox='0 0 30 20'>
            <Path d='M0 3 10 6V16L4 12H7L2 8H5Z M30 3 20 6V16L26 12H23L28 8H25Z' fill={medal} />
            <Path
              d='M15 1 23 5 22 14 15 19 8 14 7 5Z'
              fill={medal}
              stroke='#885937'
              strokeWidth={0.8}
            />
            <Path d='M8 5 15 2 22 5 15 4Z M9 14 15 16 21 14 15 18Z' fill='#fff' opacity={0.7} />
          </Svg>
        </View>
        <Text style={styles.place} size={size} lineHeight={size * 2} bold align='center'>
          {value}
        </Text>
      </View>
    )
  }

  return (
    <Text
      style={stl(styles.rank, rank <= 500 && styles.gold, style)}
      size={size}
      lineHeight={size + 5}
      bold
      align='center'
    >
      {value}
    </Text>
  )
}

export default observer(Rank)
