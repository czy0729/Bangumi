/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 *
 * 整周平铺与单日横滑缩略图
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { stl } from '@utils'
import { WEEKDAYS } from '../../ds'
import { memoStyles } from './styles'

import type { CalendarOptions } from '../../types'

function DatePreview({ singleDay }: Pick<CalendarOptions, 'singleDay'>) {
  const styles = memoStyles()
  return (
    <Flex style={styles.preview} direction='column' justify='between' align='stretch'>
      {singleDay && (
        <Flex justify='between'>
          {WEEKDAYS.map((day, index) => (
            <View key={day} style={stl(styles.tab, index === 2 && styles.current)} />
          ))}
        </Flex>
      )}
      {[0, 1].map(index => (
        <View key={index}>
          {!singleDay && <View style={styles.date} />}
          <View style={styles.slot} />
        </View>
      ))}
    </Flex>
  )
}

export default observer(DatePreview)
