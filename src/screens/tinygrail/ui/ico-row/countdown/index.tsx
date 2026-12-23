/*
 * @Author: czy0729
 * @Date: 2026-12-23 23:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:40:00
 *
 * ICO 结束倒计时
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { useNow } from '../../hooks'
import { COLOR_SECONDARY } from '../../theme'
import { ELLIPSIS, LABEL } from '../ds'
import { formatCountdown } from '../utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Countdown({ end }: Props) {
  const styles = memoStyles()
  const now = useNow()
  return (
    <Flex style={styles.clock} align='center'>
      <Iconfont
        style={styles.clockIcon}
        name='md-access-time'
        color={_.select(...COLOR_SECONDARY)}
        size={12}
      />
      <Text style={styles.secondary} {...LABEL} {...ELLIPSIS}>
        {formatCountdown(end, now)}
      </Text>
    </Flex>
  )
}

export default observer(Countdown)
