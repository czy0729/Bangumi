/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-21 00:00:00
 *
 * 排序下拉入口
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text } from '@components'
import { Popover } from '@_'
import { stl } from '@utils'
import { memoStyles } from './styles'

import type { SortProps } from './types'

function GrailSort<Data extends readonly string[]>({ data, value, onSelect, style }: SortProps<Data>) {
  const styles = memoStyles()
  return (
    <Popover data={data} value={value} onSelect={onSelect}>
      <View style={stl(styles.link, style)}>
        <Text type='tinygrailPlain' size={13}>
          {value === '默认' ? '默认排序' : value}
        </Text>
        <Iconfont
          style={styles.sortArrow}
          name='md-keyboard-arrow-down'
          size={16}
          color={styles.secondary.color}
        />
      </View>
    </Popover>
  )
}

export default observer(GrailSort) as typeof GrailSort
