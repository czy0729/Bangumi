/*
 * @Author: czy0729
 * @Date: 2021-07-15 23:27:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 */
import { useEffect } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { calendarStore, systemStore, useStore } from '@stores'
import { t } from '@utils/fetch'
import { useNavigation, useStableFn } from '@utils/hooks'
import { loadSavedLateNight, savedLateNight } from '../../../calendar/store/state'
import Today from './today'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function TodayWrap() {
  const { $ } = useStore<Ctx>()
  const navigation = useNavigation()
  const enabled = systemStore.setting.discoveryTodayOnair
  const lateNight = savedLateNight.get()

  useEffect(() => {
    if (enabled) loadSavedLateNight()
  }, [enabled])

  const onMore = useStableFn(() => {
    navigation.push('Calendar')
    t('发现.跳转', {
      to: 'Calendar',
      from: 'Today'
    })
  })

  if (!enabled) return null

  const styles = memoStyles()
  const calendar = $.calendar
  if (lateNight === undefined || !calendarStore.state.calendar._loaded) {
    return <View style={styles.container} />
  }

  return <Today styles={styles} calendar={calendar} lateNight={lateNight} onMore={onMore} />
}

export default observer(TodayWrap)
