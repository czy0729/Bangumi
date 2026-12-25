/*
 * @Author: czy0729
 * @Date: 2024-03-01 23:27:12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 04:50:00
 */
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import TinygrailScrollView from '@tinygrail/_/scroll-view'
import FundForm from '../fund-form'
import Hero from '../hero'
import Participants from '../participants'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Scroll() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()

  return (
    <TinygrailScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      onRefresh={$.refresh}
    >
      <Hero />
      <FundForm />
      <Participants expanded={$.state.showParticipants} onToggle={$.toggleParticipants} />
    </TinygrailScrollView>
  )
}

export default observer(Scroll)
