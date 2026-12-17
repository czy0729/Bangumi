/*
 * @Author: czy0729
 * @Date: 2026-12-18 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 07:30:00
 *
 * 游戏截图来源标签
 */
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { IconTouchable, Segment } from '@_'
import { _ } from '@stores'
import { memoStyles } from './styles'

import type { Props } from './types'

function SourceSegment({ data, selectedIndex, onSelect, onInfo }: Props) {
  const styles = memoStyles()

  return (
    <Flex style={styles.segment}>
      <Segment
        textStyle={data.length >= 2 && styles.segmentText}
        data={data}
        selectedIndex={selectedIndex}
        onSelect={onSelect}
      />
      <IconTouchable style={_.ml.xs} name='md-info-outline' size={16} onPress={onInfo} />
    </Flex>
  )
}

export default observer(SourceSegment)
