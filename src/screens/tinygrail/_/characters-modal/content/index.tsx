/*
 * @Author: czy0729
 * @Date: 2025-05-03 16:14:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 22:50:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import LeftList from '../left-list'
import RightList from '../right-list'
import { memoStyles } from './styles'

import type { Props } from './types'

function Content({ leftProps, rightProps, hasRight, header }: Props) {
  const styles = memoStyles()

  return (
    <View style={styles.wrap}>
      {!!header && <View style={styles.header}>{header}</View>}
      <View style={styles.columns}>
        <View style={styles.column}>
          <LeftList {...leftProps} />
        </View>
        {hasRight && (
          <View style={styles.column}>
            <RightList {...rightProps} />
          </View>
        )}
      </View>
    </View>
  )
}

export default observer(Content)
