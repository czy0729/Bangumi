/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 目录设置入口
 */
import Svg, { Circle, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Touchable } from '@components'
import { _, useStore } from '@stores'
import { FILTER_KEY_DS } from '../../ds'
import { styles } from './styles'

import type { Ctx } from '../../types'

function More() {
  const { $ } = useStore<Ctx>()
  const active = $.state.type === 'advance' && $.state.filterKey !== FILTER_KEY_DS[0][0]
  const size = 22 + _.fontSizeAdjust + _.device(0, _.padIncrease)

  return (
    <Touchable
      style={styles.action}
      hitSlop={7}
      accessibilityRole='button'
      accessibilityLabel='目录设置'
      onPress={$.onOpenOptions}
    >
      <Svg
        width={size}
        height={size}
        viewBox='0 0 24 24'
        fill='none'
        stroke={active ? _.colorMain : _.colorDesc}
        strokeWidth={1.6}
        strokeLinecap='round'
      >
        <Path d='M4.8 8h8M17.2 8h2M4.8 16h2M11.2 16h8' />
        <Circle cx={15} cy={8} r={2.2} />
        <Circle cx={9} cy={16} r={2.2} />
      </Svg>
    </Touchable>
  )
}

export default observer(More)
