/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 排序下拉入口
 */
import { observer } from 'mobx-react'
import { Popover } from '@_'
import GrailChip from '../chip'
import { ICON, SPACE } from '../theme'

import type { SortProps } from './types'

function GrailSort<Data extends readonly string[]>({
  data,
  value,
  onSelect,
  style
}: SortProps<Data>) {
  return (
    <Popover data={data} value={value} onSelect={onSelect}>
      <GrailChip
        style={style}
        title={value && value !== '默认' ? value : '默认排序'}
        suffixIcon='md-keyboard-arrow-down'
        suffixIconSize={ICON.md}
        suffixIconGap={SPACE.micro}
      />
    </Popover>
  )
}

export default observer(GrailSort) as typeof GrailSort
