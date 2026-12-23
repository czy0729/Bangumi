/*
 * @Author: czy0729
 * @Date: 2026-12-23 18:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * 批量选择勾选记号
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { COLOR_CHECK } from '../theme'
import { CHECK } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function Check(props: Props) {
  const styles = memoStyles()
  const { selected, style } = props
  return (
    <View style={stl(styles.check, selected && styles.checked, style)} pointerEvents='none'>
      {!!selected && (
        <Svg width={CHECK.icon} height={CHECK.icon} viewBox='0 0 12 12'>
          <Path
            d='M2.5 6.2L5 8.7L9.5 3.6'
            fill='none'
            stroke={_.select(...COLOR_CHECK)}
            strokeWidth={1.8}
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </Svg>
      )}
    </View>
  )
}

export default observer(Check)
