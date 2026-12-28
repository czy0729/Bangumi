/*
 * @Author: czy0729
 * @Date: 2021-07-15 23:27:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { useEffect } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { systemStore, useStore } from '@stores'
import { loadSavedLateNight, savedLateNight } from '../../../calendar/store/state'
import Today from './today'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function TodayWrap() {
  const { $ } = useStore<Ctx>()
  const enabled = systemStore.setting.discoveryTodayOnair
  const lateNight = savedLateNight.get()

  useEffect(() => {
    if (enabled) loadSavedLateNight()
  }, [enabled])

  if (!enabled) return null

  const styles = memoStyles()
  if (lateNight === undefined) return <View style={styles.container} />

  return <Today styles={styles} calendar={$.calendar} lateNight={lateNight} />
}

export default observer(TodayWrap)
