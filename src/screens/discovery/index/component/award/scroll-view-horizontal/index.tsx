/*
 * @Author: czy0729
 * @Date: 2023-11-08 00:47:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-07 20:53:20
 */
import { observer } from 'mobx-react'
import { ScrollView } from '@components'
import { memoStyles } from './styles'

import type { ScrollViewProps } from '@components'

function ScrollViewHorizontal({ children, ...other }: ScrollViewProps) {
  const styles = memoStyles()

  return (
    <ScrollView contentContainerStyle={styles.contentContainerStyle} {...other} horizontal>
      {children}
    </ScrollView>
  )
}

export default observer(ScrollViewHorizontal)
