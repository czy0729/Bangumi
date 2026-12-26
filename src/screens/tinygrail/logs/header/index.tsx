/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 资金日志页头
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { Popover } from '@_'
import { _, useStore } from '@stores'
import TinygrailHeader from '@tinygrail/_/header'
import { HM } from '../ds'
import { GO_DATA, ICON_GO_SIZE } from './ds'
import { styles } from './styles'

import type { Ctx } from '../types'

function Header() {
  const { $ } = useStore<Ctx>()
  const { go } = $.state
  const handleHeaderRight = useCallback(
    () => (
      <Popover style={styles.touch} data={GO_DATA} value={go} onSelect={$.onSelectGo}>
        <Flex align='center'>
          <Iconfont name='md-read-more' size={ICON_GO_SIZE} color={_.colorTinygrailPlain} />
          <Text style={styles.label} type='tinygrailPlain' size={13} bold>
            {go}
          </Text>
        </Flex>
      </Popover>
    ),
    [$, go]
  )

  return <TinygrailHeader title='资金日志' hm={HM} headerRight={handleHeaderRight} />
}

export default observer(Header)
