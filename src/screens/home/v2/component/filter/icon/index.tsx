/*
 * @Author: czy0729
 * @Date: 2026-12-09 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 07:40:00
 *
 * 搜索框状态图标: 进度环拆出独立订阅, 避免进度更新带动整个图标重渲染
 */
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _ } from '@stores'
import { memoStyles } from '../styles'
import FilterProgress from '../progress'

import type { Props } from './types'

function FilterIcon({ show, length }: Props) {
  if (!show) return null

  const styles = memoStyles()

  return (
    <Flex style={styles.icon} justify='center' pointerEvents='none'>
      <FilterProgress />
      {length ? (
        <Text type={_.select('sub', 'icon')} bold size={15}>
          {length}
        </Text>
      ) : (
        <Iconfont name='md-search' size={18} />
      )}
    </Flex>
  )
}

export default observer(FilterIcon)
