/*
 * @Author: czy0729
 * @Date: 2019-09-14 20:37:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 18:00:00
 */
import { Flex } from '@components'
import { observer } from 'mobx-react'
import MenuItem from '../menu-item'
import { DISCOVER } from './ds'
import { memoStyles } from './styles'

function Menus() {
  const styles = memoStyles()

  return (
    <Flex style={styles.grid} wrap='wrap'>
      {DISCOVER.map(item => (
        <MenuItem key={item.pathname} kind='discover' {...item} />
      ))}
    </Flex>
  )
}

export default observer(Menus)
