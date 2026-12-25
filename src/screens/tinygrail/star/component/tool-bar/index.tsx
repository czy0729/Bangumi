/*
 * @Author: czy0729
 * @Date: 2021-03-02 17:57:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:20:00
 *
 * 通天塔筛选与排序工具栏
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { GrailDivider, GrailSortStrip } from '@tinygrail/ui'
import Label from '../label'
import { SORT_DS } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function ToolBar() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { sort, direction } = $.state

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <View style={styles.labelBox}>
          <Label />
        </View>
        <GrailDivider style={styles.divider} />
        <View style={styles.strip}>
          <GrailSortStrip
            data={SORT_DS}
            sort={sort}
            direction={direction}
            onSortPress={$.onSortPress}
            onSortLongPress={$.onSortLongPress}
          />
        </View>
      </View>
    </View>
  )
}

export default observer(ToolBar)
