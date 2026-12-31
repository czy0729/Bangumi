/*
 * @Author: czy0729
 * @Date: 2026-12-30 19:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 设置行分段选择器
 */
import { observer } from 'mobx-react'
import { SegmentedControl } from '@components'
import { _ } from '@stores'
import { SETTING_TEXT } from './ds'
import { memoStyles } from './styles'

import type { DataSource } from '@types'
import type { SegmentedProps } from './types'

function ItemSettingSegmented<T extends DataSource>(props: SegmentedProps<T>) {
  return (
    <SegmentedControl
      {...props}
      style={memoStyles().segmented}
      backgroundColor={_.select(
        _.colorBg,
        _.deep(`rgba(${_.colorPlainRaw.join()}, 0.4)`, _.colorPlain)
      )}
      size={SETTING_TEXT.segment.size}
    />
  )
}

export default observer(ItemSettingSegmented)
