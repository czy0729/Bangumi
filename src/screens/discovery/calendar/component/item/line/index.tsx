/*
 * @Author: czy0729
 * @Date: 2024-01-09 15:42:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:50:00
 *
 * 当前时间分隔线
 */
import { observer } from 'mobx-react'
import { Flex, Heatmap, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { memoStyles } from './styles'

import type { Props } from './types'

function Line({ time }: Props) {
  const styles = memoStyles()

  return (
    <Flex>
      <Flex.Item style={styles.line} />
      <Iconfont name='md-access-time' color={_.colorMain} size={16} />
      <Text style={_.ml.xs} type='main' bold>
        {time.slice(0, 2)}:{time.slice(2)}
      </Text>
      <Flex.Item style={styles.line} />
      <Heatmap id='每日放送.跳转' />
    </Flex>
  )
}

export default observer(Line)
