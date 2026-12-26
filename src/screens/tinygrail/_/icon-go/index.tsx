/*
 * @Author: czy0729
 * @Date: 2020-02-14 03:17:37
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-09 09:24:24
 */
import { observer } from 'mobx-react'
import { Flex, Text } from '@components'
import { Popover } from '@_'
import { _ } from '@stores'
import { GrailGlyph } from '@tinygrail/ui'
import { DATA, HIT_SLOP } from './ds'
import { styles } from './styles'

function IconGo({ $ }) {
  const { go } = $.state

  return (
    <Popover style={styles.touch} data={DATA} hitSlop={HIT_SLOP} onSelect={$.onSelectGo}>
      <Flex>
        <GrailGlyph name='listGo' size={24} />
        <Text style={_.ml.xs} type='tinygrailPlain' size={13} bold>
          {go}
        </Text>
      </Flex>
    </Popover>
  )
}

export default observer(IconGo)
