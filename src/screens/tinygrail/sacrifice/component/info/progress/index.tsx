/*
 * @Author: czy0729
 * @Date: 2025-05-31 21:48:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-01-14 07:00:15
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { useStore } from '@stores'
import { calculateFutureLevel, formatNumber, stl } from '@utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Progress() {
  const { $ } = useStore<Ctx>()

  const styles = memoStyles()

  const level = Number($.level || 1)
  const prev = calculateFutureLevel(level - 1)
  const next = calculateFutureLevel(level)

  const total = ($.chara.total || 0) + ($.valhallChara?.amount || 0)
  const currentDistance = next - total
  const percent = (total - prev) / (next - prev)

  return (
    <View style={styles.row}>
      <View style={styles.progress}>
        <View
          style={stl(styles.progressBar, { width: `${Math.max(0.02, percent) * 100}%` as const })}
        />
      </View>
      <Text style={styles.caption} size={11}>
        升级还需 {formatNumber(currentDistance, 0)}
      </Text>
    </View>
  )
}

export default observer(Progress)
