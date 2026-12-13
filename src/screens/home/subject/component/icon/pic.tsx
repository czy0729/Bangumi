/*
 * @Author: czy0729
 * @Date: 2025-06-27 23:52:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 02:10:31
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Link, Text } from '@components'
import { useStore } from '@stores'
import styles from './styles'

import type { Ctx } from '../../types'

function IconPic() {
  const { $ } = useStore<Ctx>()

  if (!$.picKeyword) return null

  const max = $.picMax

  return (
    <Link style={styles.touch} path='Pic' params={$.picParams}>
      <Flex>
        <Text type='sub' size={12}>{`图集${max ? ` (${max > 99 ? '99+' : max})` : ''}`}</Text>
        <Iconfont name='md-navigate-next' />
      </Flex>
    </Link>
  )
}

export default observer(IconPic)
