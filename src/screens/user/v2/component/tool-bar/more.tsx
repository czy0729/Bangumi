/*
 * @Author: czy0729
 * @Date: 2022-06-06 10:10:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 12:00:00
 *
 * 时光机设置入口
 */
import Svg, { Circle, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Touchable } from '@components'
import { _, useStore } from '@stores'
import { syncS2T } from '@utils/async'
import useStableFn from '@utils/hooks/useStableFn'
import { styles } from './styles'

import type { Ctx } from '../../types'
import type { MoreProps } from './types'

function More({ onRefreshOffset }: MoreProps) {
  const { $ } = useStore<Ctx>()
  const size = 22 + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const handleOpen = useStableFn(() => $.onOpenOptions(onRefreshOffset))

  return (
    <Touchable
      style={styles.action}
      hitSlop={7}
      accessibilityRole='button'
      accessibilityLabel={syncS2T('时光机设置')}
      onPress={handleOpen}
    >
      <Svg
        width={size}
        height={size}
        viewBox='0 0 24 24'
        fill='none'
        stroke={_.colorDesc}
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
