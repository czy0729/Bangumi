/*
 * @Author: czy0729
 * @Date: 2026-12-29 06:11:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 06:11:14
 *
 * 横向列表更多入口
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text, Touchable } from '@components'
import styles from './styles'

import type { MoreProps } from './types'

function IconMore({ onMore }: MoreProps) {
  return (
    <Touchable style={styles.touch} onPress={onMore}>
      <Flex>
        <Text type='sub'>更多</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Touchable>
  )
}

export default observer(IconMore)
