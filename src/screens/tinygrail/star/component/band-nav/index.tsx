/*
 * @Author: czy0729
 * @Date: 2026-12-26 04:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 04:50:00
 *
 * 通天塔名次分区导航
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { useStore } from '@stores'
import { stl } from '@utils'
import { useInsets, useStableFn } from '@utils/hooks'
import { GrailSectionNav } from '@tinygrail/ui'
import { BANDS, BAND_KEYS } from '../../ds'
import { getBandKey } from '../../utils'
import { BAND_LABEL_SIZE, BAND_LABELS } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function BandNav() {
  const { $ } = useStore<Ctx>()
  const { headerStyle } = useInsets()
  const styles = memoStyles()
  const current = getBandKey($.state.page, $.state.limit)

  const handleSelect = useStableFn((key: string) => {
    const band = BANDS.find(item => item.key === key)
    if (band) $.setPage(band.page, band.limit)
  })

  return (
    <View style={stl(headerStyle, styles.wrap)}>
      <GrailSectionNav
        mode='equal'
        sections={BAND_KEYS}
        current={current}
        labels={BAND_LABELS}
        tabStyle={styles.tab}
        labelSize={BAND_LABEL_SIZE}
        onSelect={handleSelect}
      />
    </View>
  )
}

export default observer(BandNav)
